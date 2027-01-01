"use server";

import { createElement } from "react";
import { headers } from "next/headers";
import { z } from "zod";
import { render } from "@react-email/components";
import { site } from "@/lib/site";
import { ContactEnquiryEmail, LOGO_CID, serviceLabel } from "@/emails/contact-enquiry";
import { logoPngBase64 } from "@/emails/logo";
import { rateLimit } from "@/lib/rate-limit";

/** One line of plain text: no line breaks or angle brackets. */
const singleLine = /^[^\r\n<>]*$/;

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(100)
    .regex(singleLine, "Please enter your name on one line, without < or >."),
  email: z.email("Please enter a valid email address.").max(254),
  service: z.enum(["personal", "business", "custom", "not-sure"], {
    error: "Please choose a service.",
  }),
  budget: z.string().trim().max(50).regex(singleLine).optional(),
  message: z
    .string()
    .trim()
    .min(20, "Tell us a little more — at least 20 characters.")
    .max(5000),
});

export type ContactFields = keyof z.infer<typeof schema>;

export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<ContactFields, string[]>>;
  values?: Partial<Record<ContactFields, string>>;
};

export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot: real users never see or fill this field.
  if (formData.get("company_website")) {
    return { status: "success", message: "Thanks! We’ll be in touch shortly." };
  }

  // At most 5 enquiries per visitor every 10 minutes.
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`contact:${ip}`, { limit: 5, windowMs: 10 * 60_000 }).ok) {
    return {
      status: "error",
      message: `You’ve sent several messages in a short time. Please wait a few minutes, or email us at ${site.email}.`,
    };
  }

  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? "").trim(),
    service: String(formData.get("service") ?? ""),
    budget: String(formData.get("budget") ?? ""),
    message: String(formData.get("message") ?? ""),
  };

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      errors: z.flattenError(parsed.error).fieldErrors,
      values: raw,
    };
  }

  try {
    await deliver(parsed.data);
  } catch (err) {
    console.error("[contact] delivery failed", err);
    return {
      status: "error",
      message: `Something went wrong sending your message. Please email us at ${site.email}.`,
      values: raw,
    };
  }

  return { status: "success", message: "Thanks, we’ve received your message and will reply by email." };
}

/**
 * Sends the enquiry by email through Resend (https://resend.com) when
 * RESEND_API_KEY and CONTACT_TO_EMAIL are set. Without them (local dev), it logs.
 * Swap this for your CRM, Slack webhook or database as you grow.
 */
async function deliver(data: z.infer<typeof schema>) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;

  if (!apiKey || !to) {
    // In production a missing key is a setup error: fail loudly instead of dropping
    // the enquiry, and never write visitors' details into the hosting logs.
    if (process.env.NODE_ENV === "production") throw new Error("Contact email is not configured");
    console.info("[contact] new enquiry (email not configured):", data);
    return;
  }

  // Designed HTML version (src/emails/contact-enquiry.tsx). React escapes the
  // visitor's text, so it cannot inject markup into the email.
  const html = await render(createElement(ContactEnquiryEmail, data));

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL || "Dekavion <onboarding@resend.dev>",
      to,
      reply_to: data.email,
      subject: `New ${serviceLabel(data.service)} enquiry from ${data.name}`,
      html,
      // Plain-text version for email apps that don't show HTML; also helps with spam filters.
      text: [
        `New enquiry from ${data.name}`,
        "",
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        `Service: ${serviceLabel(data.service)}`,
        `Budget: ${data.budget || "Not given"}`,
        "",
        "Message:",
        data.message,
        "",
        `Reply to this email to answer ${data.name} directly.`,
      ].join("\n"),
      // The logo, embedded in the email and shown by <img src="cid:dekavion-logo">.
      attachments: [
        { filename: "dekavion-logo.png", content: logoPngBase64, content_type: "image/png", content_id: LOGO_CID },
      ],
    }),
  });

  // Status only: the response body can echo the enquiry back into the logs.
  if (!res.ok) throw new Error(`Resend responded ${res.status}`);
}
