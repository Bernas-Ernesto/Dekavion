import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import type { CSSProperties, ReactNode } from "react";
import { offers, site } from "@/lib/site";

/**
 * Email sent to the Dekavion inbox when someone submits the contact form.
 * Sent by deliver() in src/app/contact/actions.ts.
 *
 * Email apps ignore CSS variables and stylesheets, so the brand colours are
 * copied from the @theme block in src/app/globals.css. Keep the two in step.
 */
const color = {
  paper: "#f7f3ec",
  paperDeep: "#ede6da",
  line: "#ddd5c7",
  accent: "#0043cb",
  accentBright: "#0892fd",
  accentSoft: "#dbe6fb",
  ink: "#2a2c31",
  inkSoft: "#5b5e66",
  night: "#232529",
  nightSoft: "#a4a8b1",
} as const;

// Geist is not installed on readers' devices, so the system stack takes over.
const font = "Geist, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export type ContactEnquiryProps = {
  name: string;
  email: string;
  service: "personal" | "business" | "custom" | "not-sure";
  budget?: string;
  message: string;
};

export function serviceLabel(service: ContactEnquiryProps["service"]) {
  return offers.find((o) => o.slug === service)?.name ?? "Not sure yet";
}

/**
 * The logo travels inside the email as an inline attachment with this id (see
 * deliver() in actions.ts), so it shows even before the website is live.
 */
export const LOGO_CID = "dekavion-logo";

export function ContactEnquiryEmail({
  name,
  email,
  service,
  budget,
  message,
  logoSrc = `cid:${LOGO_CID}`,
}: ContactEnquiryProps & { logoSrc?: string }) {
  const siteHost = site.url.replace(/^https?:\/\//, "");
  const heading = `New enquiry from ${name}`;

  return (
    <Html lang="en">
      <Head>
        <meta name="color-scheme" content="light only" />
        <meta name="supported-color-schemes" content="light only" />
      </Head>
      <Preview>{`${name} sent a ${serviceLabel(service).toLowerCase()} enquiry through ${siteHost}`}</Preview>

      <Body style={{ backgroundColor: color.paperDeep, margin: 0, padding: "32px 12px", fontFamily: font }}>
        <Container style={card}>
          {/* Header */}
          <Section style={{ backgroundColor: color.accent, height: "6px", lineHeight: "6px", fontSize: 0 }}>
            &nbsp;
          </Section>
          <Section style={{ padding: "32px 32px 8px", textAlign: "center" }}>
            <Link href={site.url}>
              <Img
                src={logoSrc}
                alt={site.name}
                width={80}
                height={48}
                style={{ display: "block", margin: "0 auto", border: 0 }}
              />
            </Link>
            <Text style={{ ...centered, margin: "12px 0 0", fontSize: "20px", fontWeight: 600, color: color.ink }}>
              {site.name}
            </Text>
            <Text style={{ ...centered, margin: "2px 0 0", fontSize: "13px", color: color.inkSoft }}>
              {site.tagline}
            </Text>
          </Section>

          <Section style={{ padding: "24px 32px" }}>
            <Hr style={{ borderColor: color.line, margin: 0 }} />
          </Section>

          {/* Title */}
          <Section style={{ padding: "0 32px", textAlign: "center" }}>
            <Text style={pill}>{serviceLabel(service)}</Text>
            <Heading as="h1" style={{ ...centered, margin: "16px 0 8px", fontSize: "26px", lineHeight: "32px", fontWeight: 600, color: color.ink }}>
              {heading}
            </Heading>
            <Text style={{ ...centered, margin: 0, fontSize: "15px", lineHeight: "22px", color: color.inkSoft }}>
              Someone filled in the contact form on {siteHost}. Their details are below.
            </Text>
          </Section>

          {/* Contact details */}
          <Section style={{ padding: "28px 32px 0", textAlign: "center" }}>
            <Detail label="Name">{name}</Detail>
            <Detail label="Email">
              <Link href={`mailto:${email}`} style={{ color: color.accent, textDecoration: "underline" }}>
                {email}
              </Link>
            </Detail>
            <Detail label="Service">{serviceLabel(service)}</Detail>
            <Detail label="Budget">{budget || "Not given"}</Detail>
          </Section>

          {/* Message */}
          <Section style={{ padding: "12px 32px 0" }}>
            <Text style={label}>Message</Text>
            <Section style={messageBox}>
              <Text style={{ margin: 0, fontSize: "15px", lineHeight: "24px", color: color.ink, textAlign: "left" }}>
                {message.split(/\r?\n/).map((line, i, lines) => (
                  <span key={i}>
                    {line}
                    {i < lines.length - 1 && <br />}
                  </span>
                ))}
              </Text>
            </Section>
          </Section>

          {/* Reply */}
          <Section style={{ padding: "28px 32px 36px", textAlign: "center" }}>
            <Button href={`mailto:${email}?subject=${encodeURIComponent(`Re: your ${site.name} enquiry`)}`} style={button}>
              Reply to {name}
            </Button>
            <Text style={{ ...centered, margin: "14px 0 0", fontSize: "13px", color: color.inkSoft }}>
              Or just hit reply: this email is set to reply to {email}.
            </Text>
          </Section>

          {/* Footer */}
          <Section style={{ backgroundColor: color.night, padding: "28px 32px", textAlign: "center" }}>
            <Text style={{ ...centered, margin: 0, fontSize: "15px", fontWeight: 600, color: color.paper }}>
              {site.name}
            </Text>
            <Text style={{ ...centered, margin: "6px 0 0", fontSize: "13px", lineHeight: "20px", color: color.nightSoft }}>
              <Link href={`mailto:${site.email}`} style={footerLink}>
                {site.email}
              </Link>
              {"  ·  "}
              <Link href={site.url} style={footerLink}>
                {siteHost}
              </Link>
            </Text>
            <Text style={{ ...centered, margin: "14px 0 0", fontSize: "12px", lineHeight: "18px", color: color.nightSoft }}>
              Sent automatically from the contact form on {siteHost}.
              <br />© {new Date().getFullYear()} {site.name}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

function Detail({ label: text, children }: { label: string; children: ReactNode }) {
  return (
    <Section style={{ marginBottom: "16px" }}>
      <Text style={label}>{text}</Text>
      <Text style={{ ...centered, margin: "4px 0 0", fontSize: "16px", lineHeight: "24px", color: color.ink }}>{children}</Text>
    </Section>
  );
}

const centered: CSSProperties = { textAlign: "center" };

const card: CSSProperties = {
  maxWidth: "560px",
  margin: "0 auto",
  backgroundColor: color.paper,
  border: `1px solid ${color.line}`,
  borderRadius: "20px",
  overflow: "hidden",
};

const label: CSSProperties = {
  ...centered,
  margin: 0,
  fontSize: "11px",
  lineHeight: "16px",
  fontWeight: 600,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: color.inkSoft,
};

const pill: CSSProperties = {
  display: "inline-block",
  margin: 0,
  padding: "4px 14px",
  borderRadius: "999px",
  backgroundColor: color.accentSoft,
  color: color.accent,
  fontSize: "12px",
  lineHeight: "20px",
  fontWeight: 600,
};

const messageBox: CSSProperties = {
  marginTop: "8px",
  padding: "18px 20px",
  backgroundColor: "#ffffff",
  border: `1px solid ${color.line}`,
  borderRadius: "14px",
};

const button: CSSProperties = {
  display: "inline-block",
  backgroundColor: color.accent,
  color: "#ffffff",
  fontSize: "15px",
  fontWeight: 600,
  padding: "14px 28px",
  borderRadius: "999px",
  textDecoration: "none",
};

const footerLink: CSSProperties = { color: color.accentBright, textDecoration: "none" };

/** Sample data for previews. */
ContactEnquiryEmail.PreviewProps = {
  name: "Maria Santos",
  email: "maria@example.com",
  service: "business",
  budget: "$3,000 – $10,000",
  message:
    "Hi! We run a small dental clinic and need a new website with online booking.\n\nOur current site is slow and hard to update. Could we book a call next week?",
} satisfies ContactEnquiryProps;

export default ContactEnquiryEmail;
