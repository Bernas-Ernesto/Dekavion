"use client";

import { useActionState, useId } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { offers } from "@/lib/site";
import { submitContact, type ContactFields, type ContactState } from "./actions";

const initialState: ContactState = { status: "idle" };

const fieldClass =
  "mt-2 w-full rounded-2xl border border-line bg-paper px-4 py-3.5 text-base outline-none transition-colors placeholder:text-ink-soft/60 focus:border-ink aria-[invalid=true]:border-danger";

/** Reads ?service=… so "Get a quote" buttons pre-select the right package. */
export function ContactFormFromParams() {
  const service = useSearchParams().get("service") ?? "";
  return <ContactForm defaultService={service} />;
}

export function ContactForm({ defaultService = "" }: { defaultService?: string }) {
  const [state, formAction, pending] = useActionState(submitContact, initialState);
  // useId keeps ids unique even when Next keeps a previous page mounted (hidden) in the DOM.
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;

  const errorFor = (field: ContactFields) => state.errors?.[field]?.[0];
  const describedBy = (field: ContactFields) => (errorFor(field) ? id(`${field}-error`) : undefined);
  const value = (field: ContactFields) => state.values?.[field];

  if (state.status === "success") {
    return (
      <motion.div
        role="status"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-[2rem] bg-night p-10 text-paper"
      >
        <div className="grid size-14 place-items-center rounded-full bg-accent text-paper">
          <svg viewBox="0 0 24 24" className="size-7" aria-hidden>
            <motion.path
              d="M5 12.5l4.5 4.5L19 7.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            />
          </svg>
        </div>
        <h2 className="mt-6 text-3xl font-semibold">Message received.</h2>
        <p className="mt-3 text-night-soft">{state.message}</p>
      </motion.div>
    );
  }

  return (
    <form action={formAction} noValidate className="space-y-6 rounded-[2rem] border border-line bg-paper p-7 md:p-10">
      <AnimatePresence>
        {state.status === "error" && state.message && (
          <motion.p
            role="alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden rounded-2xl bg-danger/10 px-4 py-3 text-sm font-normal text-danger"
          >
            {state.message}
          </motion.p>
        )}
      </AnimatePresence>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Your name" htmlFor={id("name")} error={errorFor("name")} errorId={id("name-error")}>
          <input
            id={id("name")}
            name="name"
            autoComplete="name"
            required
            defaultValue={value("name")}
            aria-invalid={!!errorFor("name")}
            aria-describedby={describedBy("name")}
            className={fieldClass}
          />
        </Field>
        <Field label="Email" htmlFor={id("email")} error={errorFor("email")} errorId={id("email-error")}>
          <input
            id={id("email")}
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={value("email")}
            aria-invalid={!!errorFor("email")}
            aria-describedby={describedBy("email")}
            className={fieldClass}
          />
        </Field>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="What do you need?" htmlFor={id("service")} error={errorFor("service")} errorId={id("service-error")}>
          {/* React reads a select's defaultValue only when it mounts, so after the form
              resets it would drop the visitor's choice. The key remounts it with the
              value the server sent back. Same for budget below. */}
          <select
            key={`service-${value("service") ?? defaultService}`}
            id={id("service")}
            name="service"
            required
            defaultValue={value("service") ?? defaultService}
            aria-invalid={!!errorFor("service")}
            aria-describedby={describedBy("service")}
            className={fieldClass}
          >
            <option value="" disabled>
              Choose a service
            </option>
            {offers.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.name}
              </option>
            ))}
            <option value="not-sure">Not sure yet</option>
          </select>
        </Field>
        <Field label="Budget (optional)" htmlFor={id("budget")}>
          <select
            key={`budget-${value("budget") ?? ""}`}
            id={id("budget")}
            name="budget"
            defaultValue={value("budget") ?? ""}
            className={fieldClass}
          >
            <option value="">Prefer not to say</option>
            <option>Under $1,000</option>
            <option>$1,000 – $3,000</option>
            <option>$3,000 – $10,000</option>
            <option>$10,000+</option>
          </select>
        </Field>
      </div>

      <Field label="Tell us about your project" htmlFor={id("message")} error={errorFor("message")} errorId={id("message-error")}>
        <textarea
          id={id("message")}
          name="message"
          rows={6}
          required
          defaultValue={value("message")}
          placeholder="What’s the website for, who is it for, and is there a deadline?"
          aria-invalid={!!errorFor("message")}
          aria-describedby={describedBy("message")}
          className={`${fieldClass} resize-y`}
        />
      </Field>

      {/* Honeypot — hidden from people and assistive tech, catches naive bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={id("company_website")}>Leave this field empty</label>
        <input id={id("company_website")} name="company_website" tabIndex={-1} autoComplete="off" />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-4 font-semibold text-paper transition-colors hover:bg-accent-hover disabled:cursor-wait disabled:opacity-70 sm:w-auto"
      >
        {pending ? "Sending…" : "Send my project details"}
      </button>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  error,
  errorId,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  errorId?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {error && (
        <p id={errorId} className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
