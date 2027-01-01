# Security

How the Dekavion site is protected, and what to do before and after pushing the repo.

## What "no one can alter the site" means

- **The live site can only change through a deploy.** The pages are static files built from this repo. Visitors cannot write to them, and the only thing a visitor can send to the server is the contact form. So protecting the site means protecting the accounts that can deploy it: GitHub, the hosting provider (such as Vercel) and the domain registrar. See the checklist below.
- **Injected code cannot run on the pages.** The Content Security Policy only lets the browser load scripts, styles, fonts and images from this site. A malicious script added by a browser extension, a compromised third-party file or an injection bug is refused.
- **What a browser downloads, its user can copy.** Anyone can save the HTML, images and CSS their browser receives, or edit their own copy in the developer tools. That changes nothing for anyone else. No website can prevent it, and tricks such as disabling right-click only annoy real visitors. To protect artwork, publish web-sized or watermarked images and keep the originals out of `public/`.

## Protections in place

| Where | What | Why |
| --- | --- | --- |
| `next.config.ts` | `Content-Security-Policy` | Only this site's own scripts, styles, fonts and images run. `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` and `upgrade-insecure-requests` are set. |
| `next.config.ts` | `X-Frame-Options: DENY` | No other site can show these pages in a frame (clickjacking). |
| `next.config.ts` | `Cross-Origin-Resource-Policy: same-origin` | Other sites cannot embed the images, fonts or scripts (hotlinking). |
| `next.config.ts` | `Strict-Transport-Security` (2 years, subdomains) | Browsers only use HTTPS for the domain. |
| `next.config.ts` | `Cross-Origin-Opener-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` | Isolates the window from pop-ups, blocks MIME sniffing, limits referrer data, and turns off the camera, microphone, location, payment and USB features. |
| `next.config.ts` | `poweredByHeader: false`, `productionBrowserSourceMaps: false` | Does not advertise the framework and does not publish the original source. |
| `next.config.ts` | Server Action body limit of 64 KB | Oversized form posts are rejected before they are parsed. |
| Next.js | Server Action origin check | Form posts from other sites are rejected (CSRF). |
| `src/app/contact/actions.ts` | Zod validation, honeypot field, rate limit of 5 per 10 minutes per IP | Spam and abuse protection. Names and budgets must be one line without `<` or `>`. |
| `src/app/contact/actions.ts` | No enquiry details in production logs | In production, a missing email key fails loudly instead of logging visitors' details. |
| `.gitignore` | `.env*` (except `.env.example`), keys, certificates, credential files, local tool data | Secrets and local settings never get committed. |
| `scripts/check-secrets.mjs` + `.githooks/pre-push` | Local secret scan before every push | Blocks a push that contains an API key, token, private key or `.env` file. Run it any time with `npm run check:secrets`. |
| `.github/workflows/ci.yml` | gitleaks scan of the full history, `npm audit`, lint, type check, build | A second secret check on GitHub, plus known-vulnerable dependencies fail the build. |
| `.github/dependabot.yml` | Weekly dependency and Actions updates | Security fixes arrive as pull requests. |

## Secrets

- Put real keys in `.env.local` for local work and in the hosting provider's environment-variable settings for production. Never put them in code.
- Only variables starting with `NEXT_PUBLIC_` reach the browser. **Never give a secret that prefix.**
- `.env.example` lists the variable names with empty values. Keep it that way.
- In production, the contact form needs `RESEND_API_KEY` and `CONTACT_TO_EMAIL`. Without them it shows visitors the fallback email address.

## Before the first push

1. **Commit author email.** Git writes your email into every commit, and it becomes public when the repo is pushed. Use your GitHub no-reply address, found under GitHub → Settings → Emails, together with "Keep my email addresses private":
   ```sh
   git config user.email "<id>+<username>@users.noreply.github.com"
   ```
   Commits made before this keep their old address. Fix them before pushing; once pushed, the address is public.
2. **Choose public or private.** A private repo keeps the source code to your team. The live site stays public either way.
3. **Enable the hooks.** `npm install` runs the `prepare` script, which points git at `.githooks/`. Check with `git config core.hooksPath`; it should print `.githooks`.

## After pushing (GitHub and hosting settings)

- Turn on **Secret scanning** and **Push protection** under Settings → Code security. GitHub then refuses pushes that contain known key formats.
- Protect `main` under Settings → Branches: require pull requests and a passing CI check, and block force-pushes.
- Turn on **two-factor authentication** for GitHub, the hosting provider, Resend and the domain registrar. Anyone who gets into one of these can change the site.
- On the hosting provider, give production deploy access only to people who need it, and set the environment variables there.
- Once HTTPS is working on the real domain, you can add `preload` to the HSTS header and submit the domain at hstspreload.org. This is hard to undo, so only do it once every subdomain serves HTTPS.

## If a secret leaks

1. **Revoke or rotate the key straight away** in the service that issued it (for example the Resend dashboard). Deleting the commit is not enough: the key may already be copied.
2. Replace it in `.env.local` and the hosting settings.
3. Then remove it from the git history if you need to (for example with `git filter-repo`).

## Possible next steps

- A shared rate limit (for example Upstash Ratelimit) if the site runs on several serverless instances and spam gets through.
- A nonce-based CSP without `'unsafe-inline'`. This makes every page render per request, so only consider it if the site starts handling sensitive data.
- A CAPTCHA such as Cloudflare Turnstile on the contact form if the honeypot and rate limit are not enough. Add its domain to the CSP.
