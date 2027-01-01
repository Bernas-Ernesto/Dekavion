/**
 * Single source of truth for site-wide content.
 * Edit copy, navigation, offers and pricing here — pages read from this file.
 */

export const site = {
  name: "Dekavion",
  tagline: "Websites that take off.",
  description:
    "Dekavion designs and builds fast, accessible websites for people and businesses — personal sites, business sites, and fully custom builds.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  email: "dekavion2027@gmail.com",
  locale: "en_US",
  /** Bump when page content changes; search engines read it from sitemap.xml. */
  lastUpdated: "2027-01-02",
} as const;

/**
 * Placeholder for a number only you can supply (timelines, page limits, reply
 * times). Search the code for NEEDED and replace each one before launch.
 */
export const NEEDED = "[REAL NUMBER NEEDED]";

export type NavItem = { label: string; href: string };

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Process", href: "/process" },
  { label: "About", href: "/about" },
];

export const contactNav: NavItem = { label: "Contact us", href: "/contact" };

export type Offer = {
  slug: "personal" | "business" | "custom";
  name: string;
  summary: string;
  timeline: string;
  idealFor: string;
  features: string[];
};

export const offers: Offer[] = [
  {
    slug: "personal",
    name: "Personal Website",
    summary:
      "A sharp online home for creators, freelancers and professionals — portfolio, résumé, or personal brand.",
    timeline: `${NEEDED} weeks`,
    idealFor: "Freelancers, job seekers, artists, coaches",
    features: [
      `Up to ${NEEDED} pages`,
      "Mobile-first, responsive design",
      "Contact form & social links",
      "Basic SEO & analytics setup",
      "Accessibility widget included",
    ],
  },
  {
    slug: "business",
    name: "Business Website",
    summary:
      "A conversion-focused site that explains what you do, builds trust, and turns visitors into leads.",
    timeline: `${NEEDED} weeks`,
    idealFor: "Small businesses, clinics, agencies, local services",
    features: [
      `Up to ${NEEDED} pages`,
      "Copy & content structure guidance",
      "Lead capture, booking or quote forms",
      "Editable content (CMS)",
      "Technical SEO, analytics & speed tuning",
      `${NEEDED} days of post-launch support`,
    ],
  },
  {
    slug: "custom",
    name: "Custom Website",
    summary:
      "Bespoke builds with custom features — client portals, e-commerce, dashboards, integrations and more.",
    timeline: `${NEEDED} weeks`,
    idealFor: "Startups, growing companies, unique ideas",
    features: [
      "Discovery & technical scoping",
      "Custom UI design system",
      "Integrations (payments, CRM, APIs)",
      "Auth, databases & admin tools",
      "Performance, security & QA testing",
      "Ongoing care plan available",
    ],
  },
];

export type Step = {
  title: string;
  body: string;
  /** Short checklist shown in the Process page flowchart. */
  activities: string[];
  deliverable: string;
};

/**
 * The process flowchart (components/process-flow.tsx) expects exactly five steps,
 * with the "Approved?" decision between step 2 (Design) and step 3 (Build).
 */
export const processSteps: Step[] = [
  {
    title: "Discover",
    body: "A free call to understand your goals, audience and must-haves. We agree on scope, budget and timeline.",
    activities: [`Free ${NEEDED}-minute discovery call`, "Goals, audience & must-have features", "Scope, budget and timeline agreed"],
    deliverable: "Proposal & fixed quote",
  },
  {
    title: "Design",
    body: "Sitemap, wireframes, then a polished visual design you can click through before any code is written.",
    activities: ["Sitemap & wireframes", "Visual design in your brand", "Feedback rounds until you approve"],
    deliverable: "Interactive prototype",
  },
  {
    title: "Build",
    body: "We develop your site with modern, fast technology. You get a private preview link that updates as we work.",
    activities: ["Development on a private preview link", "Content, CMS & forms set up", "Weekly check-ins"],
    deliverable: "Live preview site",
  },
  {
    title: "Launch",
    body: "Testing across devices, accessibility and speed checks, domain setup, and a smooth go-live.",
    activities: ["Device, speed & accessibility testing", "Domain, SEO & analytics setup", "Go-live and handover"],
    deliverable: "Your site, live",
  },
  {
    title: "Grow",
    body: "Optional care plans for updates, backups, monitoring and improvements as your business evolves.",
    activities: ["Updates, backups & monitoring", "Content changes on request", "Monthly reports & improvements"],
    deliverable: "Monthly care & reports",
  },
];

export const values = [
  {
    title: "Fast by default",
    body: "Pages are pre-rendered, so your site loads quickly on any device.",
  },
  {
    title: "Accessible to everyone",
    body: "Built to WCAG guidelines: keyboard navigation, readable contrast and clear labels for screen readers.",
  },
  {
    title: "Yours to own",
    body: "No lock-in. You own your domain, your code and your content — we hand over everything.",
  },
  {
    title: "Clear pricing",
    body: "A fixed quote before we start. No surprise invoices, no hourly guessing games.",
  },
];

export type Faq = { q: string; a: string };

/** Services page FAQ. Also published as FAQPage structured data. */
export const faqs: Faq[] = [
  {
    q: "How long does a website take?",
    a: `Personal sites usually take ${NEEDED} weeks, business sites ${NEEDED} weeks, and custom builds ${NEEDED} weeks or more depending on scope. You’ll get a timeline in your proposal.`,
  },
  {
    q: "Can I edit the website myself?",
    a: "Yes. Business and custom sites include a content management system so you can update text, images and posts without touching code.",
  },
  {
    q: "Do you offer payment plans?",
    a: "We typically split payment into a deposit to start and the balance at launch. Larger projects can be split by milestone.",
  },
  {
    q: "What do I need to get started?",
    a: "Just an idea of what you want. We’ll guide you through content, images and everything else during discovery.",
  },
];
