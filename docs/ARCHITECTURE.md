# Dekavion: architecture, stack and process

## 1. Recommended stack

| Layer | Choice | Why it suits a web studio startup |
| --- | --- | --- |
| Framework | **Next.js 16 (App Router) + React 19 + TypeScript** | One framework covers personal, business and custom builds. Static pages, server actions, APIs, auth and e-commerce all live in one codebase. It is also the easiest stack to hire for. |
| Rendering | **Cache Components / Partial Prerendering** (enabled) | Marketing pages are prerendered to static HTML, so they are fast and cheap to serve. Dynamic parts stream in only where needed. |
| Styling | **Tailwind CSS v4** with design tokens in `globals.css` (`@theme`) | You can re-skin the site for each client by editing tokens. There is no CSS sprawl. |
| Motion | **Motion** (`motion/react`, formerly Framer Motion) | Declarative animations: scroll reveals, layout animations and exit transitions. `MotionConfig reducedMotion="user"` respects the OS accessibility setting. |
| 3D | **three.js + React Three Fiber + drei** | Interactive 3D in React. The hero scene is built in code. Load it with `next/dynamic` (`ssr: false`) so the ~600 KB of three.js never blocks the first paint. |
| Accessibility | Semantic HTML/ARIA | Built in rather than bolted on: skip link, focus rings, labels, `aria-*` attributes, AA contrast and reduced-motion support. |
| Forms | **Server Actions + Zod** → **Resend** email | No separate backend is needed. Validation runs on the server and the form still works before JavaScript loads. |
| Hosting | **Vercel** (or Netlify or Cloudflare) | Every git branch gets a preview URL, which you send to clients for review. Pushing to `main` deploys to production. |
| CMS (for client sites) | **Sanity** or **Payload CMS** | Clients edit their own content. Use Sanity when you want a hosted service. Use Payload for self-hosted builds that need full control. |
| Analytics | **Vercel Analytics** or **Plausible** | Both respect privacy, so a cookie banner is usually not needed. |
| Monitoring | **Sentry** (errors) + uptime checks (Better Stack or UptimeRobot) | Monitoring is part of what clients pay for under a care plan. |
| Payments (custom builds) | **Stripe** | Covers checkout, subscriptions and invoices. |
| Database and auth (custom builds) | **Postgres (Neon or Supabase) + Drizzle ORM**, **Better Auth / Auth.js** | Use these only when a project needs them. Keep marketing sites static. |

## 2. System architecture

```
                ┌──────────────────────────── Vercel ────────────────────────────┐
 Visitor ──▶ CDN edge ──▶ prerendered HTML shell (/, /services, /process, /about, /contact)
                │                    │
                │                    └─ client JS: Motion animations, nav, form UI
                │
                └─▶ Server Action (submitContact) ──▶ Zod validation ──▶ Resend API ──▶ your inbox
                                                                       (later: CRM, Slack, DB)
```

## 3. Project structure

```
src/
  app/
    layout.tsx            # fonts, metadata, header/footer, MotionProvider
    page.tsx              # Home
    services/page.tsx     # 3D service brochures, FAQ
    process/page.tsx      # Pinned, scroll-driven process flowchart
    about/page.tsx        # Story, mission magnifier
    contact/
      page.tsx            # Static shell + Suspense (reads ?service=)
      contact-form.tsx    # Client form (useActionState)
      actions.ts          # "use server": validation + email delivery
    sitemap.ts, robots.ts, not-found.tsx
  components/
    site-header.tsx       # Sticky nav, active pill (layoutId), mobile menu
    site-footer.tsx
    motion/               # MotionProvider, Reveal / RevealGroup / RevealItem
    home/                 # Hero (text + 3D scene, scroll parallax), Marquee
    three/hero-scene.tsx  # React Three Fiber scene: a single folded paper plane in flight
    services/brochures.tsx # 3D brochure carousel (Services)
    about/mission-lens.tsx # Magnifying-glass mission card (About)
    process-flow.tsx      # SVG flowchart: scroll-driven (Process page) + autoplay preview (Home)
    ui.tsx                # ButtonLink, SectionHeading, PageHero, CtaBand
  lib/site.ts             # ALL copy, navigation, offers and process steps
  lib/utils.ts            # cn() class merge helper
docs/ARCHITECTURE.md
```

**Rules of thumb**

- Components are Server Components by default. Add `"use client"` only to components that animate or hold state.
- Content lives in `lib/site.ts` until a CMS replaces it. Pages never hard-code copy that is repeated across pages.
- Never branch markup on `useReducedMotion()`. The server can't know the visitor's setting, so that causes hydration errors. Keep the markup the same and reduce motion through values or `motion-reduce:` CSS instead (see `home/hero.tsx`).
- With Cache Components on, Next.js keeps recently visited pages mounted but hidden. Use `useId()` for form and ARIA ids, and close menus on navigation (see `site-header.tsx`).

## 4. Client delivery process

```
Lead ─▶ Discovery call ─▶ Proposal & fixed quote ─▶ Deposit (50%)
   ─▶ Design (sitemap → wireframes → Figma prototype) ─▶ client sign-off
   ─▶ Build on preview URL (weekly check-ins) ─▶ Content & CMS training
   ─▶ QA (devices, Lighthouse ≥ 90, axe accessibility, SEO, forms) ─▶ client sign-off
   ─▶ Launch (domain/DNS, analytics, Search Console) ─▶ Final payment (50%)
   ─▶ 30-day support ─▶ Care plan (monthly recurring revenue)
```

**Tooling for running the business:** Cal.com for discovery calls, Notion or Linear for project tracking, Figma for design, Stripe or Wave for invoices, and HubSpot Free or a Notion CRM for leads.

## 5. Engineering workflow

1. **Git:** `main` is production. Each feature or client change gets its own branch and a pull request, and every PR gets a Vercel preview URL.
2. **CI:** add a GitHub Action that runs `npm run lint`, `tsc --noEmit` and `next build`. Later, add Playwright smoke tests and Lighthouse CI.
3. **Starter template:** turn this repo into your internal template. Each client project starts from it and changes only `lib/site.ts`, the `@theme` tokens and the pages it needs. This is how a small studio ships quickly.
4. **Quality bar for every launch:** Lighthouse ≥ 90 in all categories, zero axe violations, valid metadata and Open Graph images, `sitemap.xml` and `robots.txt`, and the contact form tested end to end.

## 6. Roadmap for this site

- [ ] Review the copy in `src/lib/site.ts`, then set the env vars from `.env.example`.
- [ ] Add a `/work` portfolio page once you have 2–3 real projects. Use real testimonials only.
- [x] Open Graph image (`app/opengraph-image.tsx`), favicon (`app/icon.png`) and Apple icon from the brand logo.
- [ ] Add Vercel Analytics, and Cal.com booking embedded on `/contact`.
- [ ] Move the contact rate limit to a shared store (Upstash Ratelimit) if spam appears.
- [x] Security headers, CSP, rate limit and secret scanning (see `SECURITY.md`).
- [ ] Add a blog or MDX insights section for SEO.
