import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";

type ButtonProps = {
  href: string;
  /** Say exactly what happens when it is clicked, e.g. "Tell us about your project". */
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "light";
  className?: string;
};

const variants = {
  primary: "bg-accent text-paper hover:bg-accent-hover",
  secondary: "border border-ink/20 text-ink hover:border-ink",
  light: "bg-paper text-ink hover:bg-paper-deep",
};

export function ButtonLink({ href, children, variant = "primary", className = "" }: ButtonProps) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center rounded-full px-6 py-3.5 text-sm font-semibold transition-colors ${variants[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}

export function SectionHeading({
  title,
  intro,
  align = "left",
}: {
  title: React.ReactNode;
  intro?: string;
  align?: "left" | "center";
}) {
  return (
    <Reveal className={`max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      <h2 className="text-4xl font-semibold tracking-tight text-balance md:text-5xl">{title}</h2>
      {intro && <p className="mt-5 text-lg leading-relaxed text-ink-soft text-pretty">{intro}</p>}
    </Reveal>
  );
}

export function PageHero({ title, intro }: { title: string; intro: string }) {
  return (
    <section className="container-page pt-16 pb-12 md:pt-24 md:pb-16">
      <Reveal>
        <h1 className="max-w-4xl text-5xl font-semibold tracking-tight text-balance md:text-7xl">{title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft text-pretty md:text-xl">{intro}</p>
      </Reveal>
    </section>
  );
}

export function CtaBand() {
  return (
    <section className="container-page py-20 md:py-28">
      <Reveal className="rounded-[2rem] bg-night px-8 py-14 text-paper md:px-16 md:py-20">
        <h2 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance md:text-6xl">
          Let’s build the website your work deserves.
        </h2>
        <p className="mt-5 max-w-xl text-lg text-night-soft">
          Tell us about your project and we’ll reply by email with next steps.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <ButtonLink href="/contact">Tell us about your project</ButtonLink>
          <ButtonLink href="/services" variant="light">
            See our services
          </ButtonLink>
        </div>
      </Reveal>
    </section>
  );
}
