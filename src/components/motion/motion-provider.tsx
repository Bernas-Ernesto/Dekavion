"use client";

import { MotionConfig } from "motion/react";

/**
 * Global Motion settings.
 * reducedMotion="user" honours the OS "reduce motion" setting: transform and
 * layout animations are disabled, opacity/colour fades still run.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", bounce: 0.15, duration: 0.6 }}>
      {children}
    </MotionConfig>
  );
}
