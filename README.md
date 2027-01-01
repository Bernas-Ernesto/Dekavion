# Dekavion

Marketing website for Dekavion, a web studio offering personal, business and custom websites.

**Stack:** Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS v4, Motion, three.js with React Three Fiber, and Zod.

## Getting started

```bash
npm install
cp .env.example .env.local   # optional: set up contact form email
npm run dev                  # http://localhost:3000
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build (all pages prerender as static) |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Where to edit

- **Copy, navigation, offers, pricing, process steps:** `src/lib/site.ts`
- **Brand colours and fonts:** the `@theme` block in `src/app/globals.css`, and the fonts in `src/app/layout.tsx`
- **Logo:** master file in `assets/brand/`; the site uses `public/brand/dekavion-logo.png`, `src/app/icon.png` (favicon) and `src/app/apple-icon.png`. Regenerate all three if the logo changes.
- **Contact form delivery:** `src/app/contact/actions.ts`
- **Security headers and CSP:** `next.config.ts` (read `SECURITY.md` before pushing)

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the architecture, the client delivery process and the roadmap.
