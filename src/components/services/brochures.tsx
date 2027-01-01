"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import type { Offer } from "@/lib/site";
import { cn } from "@/lib/utils";

/*
 * 3D service brochures
 * ────────────────────
 * Three brochures stand in a 3D carousel. The chosen one faces the visitor, and
 * the others turn away to either side. "Open brochure" swings the cover open on
 * its spine (desktop) or flips the card (mobile) to show what's included.
 *
 *   carousel slot (x / z / rotateY) → pointer tilt → open shift → cover (rotateY on spine)
 *                                                               ├─ front face: cover design
 *                                                               └─ back face: what's included
 *                                                  inner page (desktop): details + Choose CTA
 *
 * Every 3D ancestor uses `transform-3d` (preserve-3d) and none of them clip
 * overflow, because overflow:hidden would flatten the 3D.
 */

const ease = [0.22, 1, 0.36, 1] as const;

const covers = {
  personal: {
    face: "bg-paper-deep text-ink",
    soft: "text-ink-soft",
    button: "bg-ink text-paper",
    mock: "bg-paper",
    shape: "bg-ink/10",
    accent: "bg-accent-ink",
  },
  business: {
    face: "bg-ink text-paper",
    soft: "text-night-soft",
    button: "bg-accent text-paper",
    mock: "bg-white/[0.07]",
    shape: "bg-white/15",
    accent: "bg-accent-bright",
  },
  custom: {
    face: "bg-accent text-paper",
    soft: "text-paper/75",
    button: "bg-paper text-ink",
    mock: "bg-white/15",
    shape: "bg-white/25",
    accent: "bg-paper",
  },
} satisfies Record<Offer["slug"], Record<string, string>>;

/* ───────────── URL hash (#personal / #business / #custom) ───────────── */

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}
const readHash = () => window.location.hash.slice(1);
const readServerHash = () => "";

/** Carousel slot relative to the chosen brochure: -1 left, 0 centre, 1 right. */
function slotOf(index: number, active: number, count: number) {
  return ((((index - active + 1) % count) + count) % count) - 1;
}

function poseFor(slot: number, spreadOpen: boolean) {
  if (slot === 0) return { x: "0%", z: 0, rotateY: 0, scale: 1, opacity: 1 };
  return spreadOpen
    ? { x: `${slot * 155}%`, z: -340, rotateY: -slot * 28, scale: 0.78, opacity: 0.22 }
    : { x: `${slot * 66}%`, z: -260, rotateY: -slot * 38, scale: 0.88, opacity: 0.85 };
}

const shortName = (offer: Offer) => offer.name.replace(" Website", "");

/* ─────────────────────────── Carousel ─────────────────────────── */

export function ServiceBrochures({ offers }: { offers: Offer[] }) {
  const count = offers.length;
  const hash = useSyncExternalStore(subscribeHash, readHash, readServerHash);
  const hashIndex = offers.findIndex((o) => o.slug === hash);
  // A pick made on this page wins until the URL hash changes (e.g. a footer link).
  const [pick, setPick] = useState<{ index: number; hash: string } | null>(null);
  const active = pick && pick.hash === hash ? pick.index : hashIndex >= 0 ? hashIndex : 1;

  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const open = openSlug === offers[active].slug;
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // Next.js keeps a visited page mounted but hidden; close the brochure when it is hidden.
  useLayoutEffect(() => () => setOpenSlug(null), []);

  // After opening, move focus to the visible "Close" control so keyboard users land inside.
  useEffect(() => {
    if (!open) return;
    const buttons = stageRef.current?.querySelectorAll<HTMLElement>("[data-brochure-close]");
    [...(buttons ?? [])]
      .find((b) => b.offsetParent !== null && !b.closest("[inert]"))
      ?.focus({ preventScroll: true });
  }, [open]);

  const select = (index: number) => {
    setPick({ index: (index + count) % count, hash });
    setOpenSlug(null);
  };

  /** Clicking a side brochure removes its overlay button, so keep focus in the carousel for arrow keys. */
  const selectFromCard = (index: number) => {
    select(index);
    sectionRef.current?.focus({ preventScroll: true });
  };

  const openBrochure = () => setOpenSlug(offers[active].slug);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && open) setOpenSlug(null);
    if (open) return;
    if (e.key === "ArrowRight") select(active + 1);
    if (e.key === "ArrowLeft") select(active - 1);
  };

  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      aria-roledescription="carousel"
      aria-label="Services"
      onKeyDown={onKeyDown}
      className="relative outline-none"
    >
      {/* Anchors for /services#personal etc. (footer and home page links) */}
      {offers.map((o) => (
        <span key={o.slug} id={o.slug} className="absolute top-0 scroll-mt-28" />
      ))}

      {/* Full-bleed so the side brochures clip at the screen edge, not the content column */}
      <motion.div
        className="overflow-x-clip py-10 md:py-16"
        style={{ touchAction: "pan-y" }}
        onPanEnd={(_, info) => {
          if (open || Math.abs(info.offset.x) < 60) return;
          select(active + (info.offset.x < 0 ? 1 : -1));
        }}
      >
        <div
          ref={stageRef}
          className="relative mx-auto h-[min(105vw,26rem)] w-[min(76vw,18.75rem)] perspective-[1800px] md:h-[28rem] md:w-[20rem] lg:h-[31.25rem] lg:w-[22.5rem]"
        >
          {offers.map((offer, i) => {
            const slot = slotOf(i, active, count);
            const isActive = slot === 0;
            return (
              <motion.div
                key={offer.slug}
                className="absolute inset-0 transform-3d"
                style={{ zIndex: isActive ? 30 : 10 }}
                initial={false}
                animate={poseFor(slot, open)}
                transition={{ duration: 0.75, ease }}
              >
                <Brochure
                  offer={offer}
                  active={isActive}
                  open={isActive && open}
                  onOpen={openBrochure}
                  onClose={() => setOpenSlug(null)}
                />
                {!isActive && (
                  <button
                    type="button"
                    onClick={() => selectFromCard(i)}
                    className="absolute inset-0 z-10 cursor-pointer rounded-[1.5rem]"
                    aria-label={`Show ${offer.name}`}
                  />
                )}
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Controls */}
      <div className="container-page flex flex-col items-center gap-4">
        <div className="flex items-center gap-2">
          <ArrowButton label="Previous service" onClick={() => select(active - 1)} disabled={open}>
            ←
          </ArrowButton>
          <div className="flex gap-1 rounded-full border border-line bg-paper p-1" role="group" aria-label="Choose a service">
            {offers.map((o, i) => (
              <button
                key={o.slug}
                type="button"
                onClick={() => select(i)}
                aria-pressed={i === active}
                className={cn(
                  "relative rounded-full px-4 py-2 text-sm font-semibold transition-colors sm:px-5",
                  i === active ? "text-paper" : "text-ink-soft hover:text-ink",
                )}
              >
                {i === active && (
                  <motion.span layoutId="brochure-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} />
                )}
                <span className="relative">{shortName(o)}</span>
              </button>
            ))}
          </div>
          <ArrowButton label="Next service" onClick={() => select(active + 1)} disabled={open}>
            →
          </ArrowButton>
        </div>
        <p className="text-center text-sm text-ink-soft">
          {open ? "Press Esc or Close to fold it back up." : "Tap a service to bring it forward, then open it to see what’s included."}
        </p>
      </div>
    </section>
  );
}

function ArrowButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="grid size-11 place-items-center rounded-full border border-line bg-paper text-lg transition-colors hover:border-ink disabled:opacity-40"
    >
      <span aria-hidden>{children}</span>
    </button>
  );
}

/* ─────────────────────────── Brochure ─────────────────────────── */

function Brochure({
  offer,
  active,
  open,
  onOpen,
  onClose,
}: {
  offer: Offer;
  active: boolean;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const c = covers[offer.slug];

  // Gentle pointer tilt on the chosen, closed brochure.
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 140, damping: 18 });
  const rotateY = useSpring(tiltY, { stiffness: 140, damping: 18 });
  // While a button is held down the card must not move, or the release lands
  // beside the button and the browser drops the click.
  const pressed = useRef(false);
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!active || open || pressed.current || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    tiltY.set(((e.clientX - r.left) / r.width - 0.5) * 16);
    tiltX.set(-((e.clientY - r.top) / r.height - 0.5) * 10);
  };
  const resetTilt = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <motion.div
      inert={!active}
      className="relative h-full w-full transform-3d"
      style={{ rotateX, rotateY }}
      onPointerMove={onPointerMove}
      onPointerLeave={resetTilt}
      onPointerDown={() => {
        pressed.current = true;
        // Hold the current angle: point the springs at where they are now.
        tiltX.set(rotateX.get());
        tiltY.set(rotateY.get());
      }}
      onPointerUp={() => (pressed.current = false)}
      onPointerCancel={() => (pressed.current = false)}
    >
      {/* Desktop: slide right by half a page so the open spread is centred */}
      <div
        className={cn(
          "relative h-full w-full transform-3d transition-[translate] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
          open && "md:translate-x-1/2",
        )}
      >
        {/* Inner right page (desktop only) */}
        <div
          inert={!open}
          className="absolute inset-0 hidden flex-col overflow-hidden rounded-[1.5rem] border border-line bg-paper p-7 shadow-[0_40px_80px_-30px_rgba(35,37,41,0.45)] md:flex lg:p-8"
        >
          <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-10 rounded-l-[1.5rem] bg-linear-to-r from-ink/10 to-transparent" />
          <div className="flex justify-end">
            <CloseButton onClick={onClose} />
          </div>
          <h3 className="mt-2 text-2xl leading-tight font-semibold tracking-tight lg:text-3xl">{offer.name}</h3>
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-soft">{offer.summary}</p>
          <dl className="mt-5 grid gap-3 border-t border-line pt-4 text-sm">
            <div>
              <dt className="eyebrow text-ink-soft">Typical timeline</dt>
              <dd className="mt-1 text-lg font-semibold">{offer.timeline}</dd>
            </div>
            <div>
              <dt className="eyebrow text-ink-soft">Ideal for</dt>
              <dd className="mt-1 line-clamp-2">{offer.idealFor}</dd>
            </div>
          </dl>
          <div className="mt-auto pt-4">
            <ChooseLink offer={offer} />
            <p className="mt-3 text-xs text-ink-soft">Free discovery call · fixed quote before we start</p>
          </div>
        </div>

        {/* Cover: swings on its spine (desktop) or flips in place (mobile) */}
        <motion.div
          className="absolute inset-0 origin-center transform-3d md:origin-left"
          style={{ z: 1 }}
          initial={false}
          animate={{ rotateY: open ? -180 : 0 }}
          transition={{ duration: 0.95, ease }}
        >
          {/* Front */}
          <div
            inert={open}
            className={cn(
              "absolute inset-0 flex flex-col overflow-hidden rounded-[1.5rem] p-6 shadow-[0_40px_80px_-30px_rgba(35,37,41,0.5)] backface-hidden md:p-7 lg:p-8",
              c.face,
            )}
          >
            <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-linear-to-r from-black/20 to-transparent" />
            <h3 className="relative text-4xl leading-[0.95] font-semibold tracking-tight lg:text-5xl">
              {shortName(offer)}
              <span className={cn("block text-2xl lg:text-3xl", c.soft)}>Website</span>
            </h3>
            <p className={cn("relative mt-3 line-clamp-3 text-sm leading-relaxed", c.soft)}>{offer.summary}</p>
            <Mockup kind={offer.slug} cover={c} />
            <div className="relative mt-4 flex items-center justify-between gap-3">
              <span className={cn("text-xs", c.soft)}>{offer.timeline}</span>
              <button
                type="button"
                onClick={onOpen}
                // Keep the release on this button even if the card shifts under the pointer.
                onPointerDown={(e) => e.currentTarget.setPointerCapture?.(e.pointerId)}
                aria-expanded={open}
                className={cn("shrink-0 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition-[filter] hover:brightness-110", c.button)}
              >
                See what’s included
              </button>
            </div>
          </div>

          {/* Back: inside of the cover */}
          <div
            inert={!open}
            className="absolute inset-0 flex rotate-y-180 flex-col overflow-hidden rounded-[1.5rem] border border-line bg-paper p-6 shadow-[0_40px_80px_-30px_rgba(35,37,41,0.35)] backface-hidden md:p-8 lg:p-10"
          >
            <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden w-10 bg-linear-to-l from-ink/10 to-transparent md:block" />
            <div className="flex items-start justify-between gap-4">
              <p className="eyebrow text-accent-ink">What’s included</p>
              <span className="md:hidden">
                <CloseButton onClick={onClose} />
              </span>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm md:mt-6 md:space-y-3.5 md:text-base">
              {offer.features.map((f) => (
                <li key={f} className="flex gap-3">
                  <svg viewBox="0 0 20 20" className="mt-0.5 size-5 shrink-0 text-accent-ink" aria-hidden>
                    <path d="M5 10.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {f}
                </li>
              ))}
            </ul>
            {/* Mobile has no second page, so the essentials live here */}
            <div className="mt-auto pt-4 md:hidden">
              <p className="text-xs text-ink-soft">
                {offer.timeline} · {offer.idealFor}
              </p>
              <div className="mt-3">
                <ChooseLink offer={offer} />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      data-brochure-close
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:border-ink hover:text-ink"
    >
      Close <span aria-hidden>×</span>
    </button>
  );
}

function ChooseLink({ offer }: { offer: Offer }) {
  return (
    <Link
      href={`/contact?service=${offer.slug}`}
      className="inline-flex items-center rounded-full bg-accent px-6 py-3.5 text-sm font-semibold text-paper transition-colors hover:bg-accent-hover"
    >
      Ask about the {offer.name}
    </Link>
  );
}

/* ─────────────── Cover illustrations (built from divs, no images) ─────────────── */

function Mockup({ kind, cover }: { kind: Offer["slug"]; cover: (typeof covers)[Offer["slug"]] }) {
  return (
    <div aria-hidden className={cn("relative mt-auto overflow-hidden rounded-xl p-3", cover.mock)}>
      <div className="mb-2.5 flex gap-1">
        <span className={cn("size-1.5 rounded-full", cover.shape)} />
        <span className={cn("size-1.5 rounded-full", cover.shape)} />
        <span className={cn("size-1.5 rounded-full", cover.shape)} />
      </div>
      {kind === "personal" && (
        <div className="flex items-center gap-3">
          <span className={cn("size-10 shrink-0 rounded-full", cover.accent)} />
          <div className="flex-1 space-y-1.5">
            <span className={cn("block h-2 w-3/4 rounded", cover.shape)} />
            <span className={cn("block h-2 w-1/2 rounded", cover.shape)} />
          </div>
          <div className="grid grid-cols-2 gap-1">
            {[0, 1, 2, 3].map((n) => (
              <span key={n} className={cn("size-4 rounded", cover.shape)} />
            ))}
          </div>
        </div>
      )}
      {kind === "business" && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className={cn("h-2 w-10 rounded", cover.accent)} />
            <span className="flex gap-1">
              {[0, 1, 2].map((n) => (
                <span key={n} className={cn("h-1.5 w-5 rounded", cover.shape)} />
              ))}
            </span>
          </div>
          <span className={cn("block h-6 w-full rounded-md", cover.shape)} />
          <div className="grid grid-cols-3 gap-1.5">
            {[0, 1, 2].map((n) => (
              <span key={n} className={cn("h-5 rounded", cover.shape)} />
            ))}
          </div>
        </div>
      )}
      {kind === "custom" && (
        <div className="flex gap-2">
          <div className="w-1/4 space-y-1.5">
            {[0, 1, 2, 3].map((n) => (
              <span key={n} className={cn("block h-1.5 rounded", n === 1 ? cover.accent : cover.shape)} />
            ))}
          </div>
          <div className="flex flex-1 items-end gap-1">
            {[40, 65, 50, 85, 70, 95].map((h) => (
              <span key={h} className={cn("flex-1 rounded-t", h === 95 ? cover.accent : cover.shape)} style={{ height: `${h * 0.4}px` }} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
