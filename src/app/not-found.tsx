import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="container-page grid min-h-[60vh] place-content-center py-24 text-center">
      <p className="eyebrow text-accent-ink">Error 404: page not found</p>
      <h1 className="mt-4 text-5xl font-semibold tracking-tight md:text-7xl">
        This page flew away.
      </h1>
      <p className="mx-auto mt-5 max-w-md text-lg text-ink-soft">
        The page you’re looking for doesn’t exist or has moved.
      </p>
      <div className="mt-9 flex justify-center">
        <ButtonLink href="/">Back to home</ButtonLink>
      </div>
    </section>
  );
}
