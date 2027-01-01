"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ButtonLink } from "@/components/ui";

// three.js is ~600 KB: load it in its own chunk, in the browser only, after the text is on screen.
const HeroScene = dynamic(() => import("@/components/three/hero-scene"), { ssr: false });

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { margin: "0px 0px -10% 0px" });
  const reducedMotion = useReducedMotion() ?? false;
  const [sceneReady, setSceneReady] = useState(false);

  // Scroll-linked parallax: the 3D scene drifts up and fades as you scroll past the hero.
  // Always bind the styles (same markup on server and client); reduced motion just flattens the values.
  const reducedRef = useRef(reducedMotion);
  useEffect(() => {
    reducedRef.current = reducedMotion;
  }, [reducedMotion]);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const sceneY = useTransform(scrollYProgress, (v) => (reducedRef.current ? 0 : v * -120));
  const sceneOpacity = useTransform(scrollYProgress, (v) => (reducedRef.current ? 1 : Math.max(0, 1 - v / 0.8)));

  return (
    <section ref={sectionRef} className="relative overflow-hidden">
      <div className="container-page grid items-center gap-4 pt-14 pb-16 md:pt-24 lg:grid-cols-[1.1fr_1fr] lg:pb-28">
        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease }}
          >
            <h1 className="text-6xl leading-[0.95] font-semibold tracking-tight text-balance sm:text-7xl md:text-8xl">
              Websites that take <span className="text-accent-ink">off.</span>
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink-soft text-pretty md:text-xl">
              Dekavion designs and builds fast, accessible websites — from personal portfolios to
              business sites and fully custom web platforms.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <ButtonLink href="/contact">Tell us about your project</ButtonLink>
              <ButtonLink href="/services" variant="secondary">
                See our services
              </ButtonLink>
            </div>
          </motion.div>
        </div>

        <motion.div
          aria-hidden
          style={{ y: sceneY, opacity: sceneOpacity }}
          className="relative h-80 sm:h-96 lg:h-[34rem]"
        >
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={sceneReady ? { opacity: 1, scale: 1 } : undefined}
            transition={{ duration: 1.1, ease }}
          >
            <HeroScene active={inView} reducedMotion={reducedMotion} onReady={() => setSceneReady(true)} />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
