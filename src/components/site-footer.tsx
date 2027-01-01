import Link from "next/link";
import { contactNav, mainNav, site } from "@/lib/site";
import { Logo } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-night text-paper">
      <div className="container-page flex flex-col gap-8 pt-14 md:flex-row md:items-start md:justify-between">
        <div>
          <Link href="/" className="flex w-fit items-center gap-2.5 text-xl font-semibold">
            <Logo className="h-8 w-auto" />
            {site.name}
          </Link>
          <p className="mt-3 text-night-soft">{site.tagline}</p>
        </div>

        <nav aria-label="Footer" className="md:pt-1.5">
          <ul className="flex flex-wrap gap-x-7 gap-y-3 text-night-soft">
            {[...mainNav, contactNav].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors hover:text-accent-bright">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <a href={`mailto:${site.email}`} className="transition-colors hover:text-accent-bright">
                {site.email}
              </a>
            </li>
          </ul>
        </nav>
      </div>

      {/* Oversized wordmark that fades into the footer */}
      <p
        aria-hidden
        className="mt-10 bg-linear-to-b from-accent-bright via-accent to-night bg-clip-text text-center text-[clamp(3.5rem,17vw,12rem)] leading-[0.8] font-semibold tracking-[-0.04em] whitespace-nowrap text-transparent uppercase select-none md:mt-14"
      >
        {site.name}
      </p>

      <p className="py-8 text-center text-xs text-night-soft">© {site.name}. All rights reserved.</p>
    </footer>
  );
}
