"use client";

import { motion } from "motion/react";

const items = [
  "Responsive design",
  "Accessibility",
  "SEO",
  "E-commerce",
  "CMS",
  "Booking & forms",
  "Analytics",
  "Performance",
  "Integrations",
  "Care plans",
];

/** Infinite capability ticker. Pauses for users who prefer reduced motion (via MotionConfig). */
export function Marquee() {
  return (
    <div className="relative overflow-hidden border-y border-line bg-paper-deep py-5">
      <p className="sr-only">What we do: {items.join(", ")}.</p>
      <motion.div
        aria-hidden
        className="flex w-max gap-10 whitespace-nowrap"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 40, ease: "linear", repeat: Infinity }}
      >
        {[...items, ...items].map((item, i) => (
          <span key={i} className="flex items-center gap-10 text-2xl font-normal text-ink-soft">
            {item}
            <span className="size-2 rounded-full bg-accent" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}
