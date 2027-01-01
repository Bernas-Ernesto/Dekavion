"use client";

import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Mission card as a magnifying glass
 *
 * The mission is printed small across the card, and a lens magnifies the words
 * under it (with a mouse, the lens follows the pointer). Clicking the lens zooms
 * in: the lens grows to fill the card and the mission is shown full size.
 * "Zoom out" or Escape returns to the lens.
 */

const MISSION = "Make a professional, accessible web presence achievable for every person and business.";
/** Lens radius: the button is 10rem across, so the clip follows the root font size. */
const LENS = "5rem";
const MAGNIFY = 2.4;
const HOME = { x: 50, y: 52 };
const ease = [0.22, 1, 0.36, 1] as const;

export function MissionLens() {
  const [open, setOpen] = useState(false);
  const zoomId = useId();
  const reduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLButtonElement>(null);
  const zoomOutRef = useRef<HTMLButtonElement>(null);
  const hasOpened = useRef(false);

  // Lens centre, as a percentage of the card.
  const lx = useSpring(HOME.x, { stiffness: 260, damping: 30 });
  const ly = useSpring(HOME.y, { stiffness: 260, damping: 30 });
  const radius = useMotionValue(0);

  const left = useMotionTemplate`${lx}%`;
  const top = useMotionTemplate`${ly}%`;
  const origin = useMotionTemplate`${lx}% ${ly}%`;
  const lensClip = useMotionTemplate`circle(calc(${LENS} - 7px) at ${lx}% ${ly}%)`;
  const zoomClip = useMotionTemplate`circle(${radius}px at ${lx}% ${ly}%)`;

  // Next.js keeps a visited page mounted but hidden; zoom back out when it is hidden.
  useLayoutEffect(
    () => () => {
      setOpen(false);
      radius.set(0);
    },
    [radius],
  );

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const { width, height } = card.getBoundingClientRect();
    const controls = animate(radius, open ? Math.hypot(width, height) : 0, {
      duration: reduced ? 0 : open ? 0.75 : 0.45,
      ease,
    });
    if (open) zoomOutRef.current?.focus({ preventScroll: true });
    else if (hasOpened.current) lensRef.current?.focus({ preventScroll: true });
    return () => controls.stop();
  }, [open, radius, reduced]);

  const zoomIn = () => {
    hasOpened.current = true;
    setOpen(true);
  };

  const followPointer = (e: React.PointerEvent) => {
    if (open || reduced || e.pointerType !== "mouse" || !cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    const lens = (lensRef.current?.offsetWidth ?? 160) / 2;
    const padX = (lens / r.width) * 100;
    const padY = (lens / r.height) * 100;
    lx.set(clamp(((e.clientX - r.left) / r.width) * 100, padX, 100 - padX));
    ly.set(clamp(((e.clientY - r.top) / r.height) * 100, padY + 8, 100 - padY));
  };

  const goHome = () => {
    if (open) return;
    lx.set(HOME.x);
    ly.set(HOME.y);
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={followPointer}
      onPointerLeave={goHome}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) setOpen(false);
      }}
      className="relative isolate min-h-[24rem] overflow-hidden rounded-[2rem] bg-night text-paper select-none"
    >
      <p className="eyebrow absolute top-10 left-10 text-accent-bright">Our mission</p>
      <p className="sr-only">{MISSION}</p>

      {/* The small print under the lens */}
      <FinePrint className="text-night-soft/60" />

      {/* What the lens sees: the same print, magnified around the lens centre */}
      <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ clipPath: lensClip }}>
        <motion.div className="absolute inset-0 bg-ink" style={{ scale: MAGNIFY, transformOrigin: origin }}>
          <FinePrint className="text-paper" />
        </motion.div>
      </motion.div>

      {/* The magnifying glass */}
      <motion.button
        ref={lensRef}
        type="button"
        onClick={zoomIn}
        aria-label="Zoom in on our mission"
        aria-expanded={open}
        aria-controls={zoomId}
        inert={open}
        style={{ left, top, x: "-50%", y: "-50%" }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        className="absolute z-10 size-40 cursor-zoom-in rounded-full"
      >
        <span className="absolute inset-0 rounded-full border-[7px] border-accent-bright shadow-[0_18px_40px_-12px_rgba(0,0,0,0.7)]" />
        {/* Glare */}
        <span className="absolute inset-[7px] rounded-full bg-linear-to-br from-white/25 via-transparent to-transparent" />
        {/* Handle */}
        <span className="absolute top-[86%] left-[86%] h-16 w-5 origin-top -translate-x-1/2 -rotate-45 rounded-full bg-accent shadow-[0_10px_24px_-8px_rgba(0,0,0,0.7)]">
          <span className="absolute inset-x-1 top-6 bottom-2 rounded-full bg-ink/40" />
        </span>
      </motion.button>

      <p aria-hidden className="absolute bottom-8 left-10 flex items-center gap-2 text-sm text-night-soft">
        <ZoomIcon plus /> Click the lens to zoom in
      </p>

      {/* Zoomed in: the lens grows to fill the card */}
      <motion.div
        id={zoomId}
        inert={!open}
        className="absolute inset-0 z-20 flex flex-col justify-between bg-ink p-10"
        style={{ clipPath: zoomClip }}
      >
        <p aria-hidden className="eyebrow text-accent-bright">
          Our mission
        </p>
        <motion.p
          aria-hidden
          initial={false}
          animate={{ scale: open ? 1 : 0.6, opacity: open ? 1 : 0 }}
          transition={{ duration: 0.6, ease, delay: open ? 0.1 : 0 }}
          style={{ transformOrigin: origin }}
          className="my-8 text-3xl leading-tight font-semibold text-balance sm:text-4xl"
        >
          {MISSION}
        </motion.p>
        <button
          ref={zoomOutRef}
          type="button"
          onClick={() => setOpen(false)}
          className="flex w-fit cursor-zoom-out items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-paper transition-colors hover:border-accent-bright hover:text-accent-bright"
        >
          <ZoomIcon /> Zoom out
        </button>
      </motion.div>
    </div>
  );
}

function FinePrint({ className }: { className: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute inset-x-10 top-1/2 block -translate-y-1/2 text-center text-[0.7rem] leading-snug font-semibold sm:text-xs",
        className,
      )}
    >
      {MISSION}
    </span>
  );
}

function ZoomIcon({ plus = false }: { plus?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <circle cx="8.5" cy="8.5" r="6" />
      <path d="M13 13l5 5M6 8.5h5" />
      {plus && <path d="M8.5 6v5" />}
    </svg>
  );
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}
