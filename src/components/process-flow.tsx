"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import type { Step } from "@/lib/site";

/*
 * Process flowchart
 * ─────────────────
 *   (Your idea) → [Discover] → [Design] → ◇ Approved? → [Build] → [Launch] → [Grow]
 *                                  ↑            │ no
 *                                  └── revise ──┘
 *
 * Everything is driven by one MotionValue `t` (0 → 5): step k is active while
 * k ≤ t < k + 1, and the arrow into step k + 1 draws during the second half of
 * step k. <ProcessFlow> maps page scroll to `t`, and <ProcessFlowPreview> plays
 * `t` once when it scrolls into view.
 */

const STEP_COUNT = 5;
const DECISION_AT = 1.8; // t at which the line reaches "Approved?"

type Tone = "light" | "dark";
type Axis = "x" | "y";

const tones = {
  light: {
    track: "#ddd5c7",
    line: "#0043cb",
    label: "#5b5e66",
    start: { fill: "#2a2c31", text: "#f7f3ec" },
    upcoming: { fill: "#f7f3ec", stroke: "#ddd5c7", text: "#5b5e66", num: "#5b5e66" },
    active: { fill: "#0043cb", stroke: "#0043cb", text: "#f7f3ec", num: "#dbe6fb" },
    done: { fill: "#ede6da", stroke: "#0043cb", text: "#2a2c31", num: "#0043cb" },
    decisionOn: { fill: "#dbe6fb", stroke: "#0043cb", text: "#2a2c31" },
    badge: { fill: "#0043cb", check: "#f7f3ec" },
  },
  dark: {
    track: "rgba(255,255,255,0.16)",
    line: "#0892fd",
    label: "#a4a8b1",
    start: { fill: "#f7f3ec", text: "#2a2c31" },
    upcoming: { fill: "#2a2c31", stroke: "rgba(255,255,255,0.16)", text: "#a4a8b1", num: "#a4a8b1" },
    active: { fill: "#0043cb", stroke: "#0892fd", text: "#f7f3ec", num: "#dbe6fb" },
    done: { fill: "#2e3137", stroke: "#0892fd", text: "#f7f3ec", num: "#0892fd" },
    decisionOn: { fill: "#0043cb", stroke: "#0892fd", text: "#f7f3ec" },
    badge: { fill: "#0892fd", check: "#232529" },
  },
} as const;

type Colors = (typeof tones)[Tone];

/* ─────────────────────────── Layout ─────────────────────────── */

type Kind = "start" | "step" | "decision";
type Item = { kind: Kind; step: number; cx: number; cy: number; w: number; h: number };

const SEQUENCE: { kind: Kind; step: number }[] = [
  { kind: "start", step: -1 },
  { kind: "step", step: 0 },
  { kind: "step", step: 1 },
  { kind: "decision", step: -1 },
  { kind: "step", step: 2 },
  { kind: "step", step: 3 },
  { kind: "step", step: 4 },
];

/** t-ranges over which each arrow (between SEQUENCE[j] and SEQUENCE[j+1]) draws. */
const ARROW_WINDOWS: [number, number][] = [
  [-1, -0.5], // idea → Discover: always drawn
  [0.55, 1],
  [1.55, DECISION_AT],
  [DECISION_AT, 2],
  [2.55, 3],
  [3.55, 4],
];

const ARROW = 8;

function buildLayout(axis: Axis) {
  const horizontal = axis === "x";
  const size = horizontal
    ? { start: [104, 44], step: [150, 76], decision: [100, 100] }
    : { start: [150, 40], step: [210, 58], decision: [86, 86] };
  const gap = horizontal ? 38 : 26;
  const cross = horizontal ? 110 : 170; // centre on the cross axis
  let cursor = horizontal ? 9 : 14;

  const items: Item[] = SEQUENCE.map(({ kind, step }) => {
    const [w, h] = size[kind];
    const along = horizontal ? w : h;
    const center = cursor + along / 2;
    cursor += along + gap;
    return horizontal ? { kind, step, cx: center, cy: cross, w, h } : { kind, step, cx: cross, cy: center, w, h };
  });

  const arrows = items.slice(0, -1).map((a, j) => {
    const b = items[j + 1];
    return horizontal
      ? { x1: a.cx + a.w / 2, y1: a.cy, x2: b.cx - b.w / 2 - ARROW, y2: b.cy }
      : { x1: a.cx, y1: a.cy + a.h / 2, x2: b.cx, y2: b.cy - b.h / 2 - ARROW };
  });

  const design = items[2];
  const decision = items[3];

  if (horizontal) {
    const bottom = design.cy + 92;
    return {
      viewBox: "0 0 1200 250",
      items,
      arrows,
      loop: {
        d: `M ${decision.cx} ${decision.cy + decision.h / 2} V ${bottom} H ${design.cx} V ${design.cy + design.h / 2 + ARROW}`,
        head: `${design.cx},${design.cy + design.h / 2} ${design.cx - 5},${design.cy + design.h / 2 + ARROW} ${design.cx + 5},${design.cy + design.h / 2 + ARROW}`,
        label: { x: (decision.cx + design.cx) / 2, y: bottom + 22, rotate: 0 },
        region: pad(design.cx, design.cy + design.h / 2, decision.cx - design.cx, bottom + 30 - design.cy - design.h / 2, 24),
      },
      // Tucked beside the diamond tip so the enlarged Build box never covers it.
      yes: { x: decision.cx + decision.w / 2 + 4, y: decision.cy - 20, anchor: "middle" as const },
    };
  }

  const right = 322;
  const designEdge = design.cx + design.w / 2;
  return {
    viewBox: "0 0 360 600",
    items,
    arrows,
    loop: {
      d: `M ${decision.cx + decision.w / 2} ${decision.cy} H ${right} V ${design.cy} H ${designEdge + ARROW}`,
      head: `${designEdge},${design.cy} ${designEdge + ARROW},${design.cy - 5} ${designEdge + ARROW},${design.cy + 5}`,
      label: { x: right + 14, y: (decision.cy + design.cy) / 2, rotate: 90 },
      region: pad(designEdge, design.cy, right + 24 - designEdge, decision.cy - design.cy, 24),
    },
    yes: { x: decision.cx + 10, y: decision.cy + decision.h / 2 + 12, anchor: "start" as const },
  };
}

const layouts = { x: buildLayout("x"), y: buildLayout("y") };

/* ─────────────────────────── Focus ─────────────────────────── */

/**
 * Depth-of-field effect: the active step is enlarged and sharp; everything else
 * shrinks, fades and blurs the further it is from the active step.
 * POSITIONS places each SEQUENCE item on the step axis (decision sits between 2 and 3).
 */
const POSITIONS = [-1, 0, 1, 1.5, 2, 3, 4];
const BLUR = [0, 1.6, 3.2];
const OPACITY = [1, 0.62, 0.36];
const STEP_SCALE = [1.14, 0.88, 0.8]; // [active, neighbour, far]
const OTHER_SCALE = [1, 0.94, 0.86]; // start pill & decision never enlarge
const ease = [0.22, 1, 0.36, 1] as const;

type Tier = 0 | 1 | 2;
function tierAt(pos: number, active: number): Tier {
  const d = Math.abs(pos - active);
  return d <= 0.5 ? 0 : d <= 1.5 ? 1 : 2;
}

type Region = { x: number; y: number; w: number; h: number };
// A function declaration (hoisted), because buildLayout() runs at module load above.
function pad(x: number, y: number, w: number, h: number, by: number): Region {
  return { x: x - by, y: y - by, w: w + by * 2, h: h + by * 2 };
}

/** Wraps chart parts in an animated blur (SVG filter, works in every browser) plus fade and scale. */
function Focus({
  tier,
  region,
  scale = 1,
  children,
}: {
  tier: Tier;
  region: Region;
  scale?: number;
  children: React.ReactNode;
}) {
  // SVG filter ids must be plain identifiers; React's useId can contain ":" or "«»".
  const id = `focus-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <motion.g
      filter={`url(#${id})`}
      initial={false}
      animate={{ opacity: OPACITY[tier], scale }}
      transition={{ duration: 0.55, ease }}
      style={{ transformBox: "fill-box", transformOrigin: "center" }}
    >
      <defs>
        <filter id={id} filterUnits="userSpaceOnUse" x={region.x} y={region.y} width={region.w} height={region.h}>
          <motion.feGaussianBlur initial={false} animate={{ stdDeviation: BLUR[tier] }} transition={{ duration: 0.55, ease }} />
        </filter>
      </defs>
      {children}
    </motion.g>
  );
}

/* ─────────────────────────── State ─────────────────────────── */

function stageAt(v: number) {
  return { active: Math.min(STEP_COUNT - 1, Math.max(0, Math.floor(v))), decision: v >= DECISION_AT };
}

/** Re-renders only when the active step (or the decision) actually changes. */
function useFlowStage(t: MotionValue<number>) {
  const [stage, setStage] = useState(() => stageAt(t.get()));
  useMotionValueEvent(t, "change", (v) => {
    const next = stageAt(v);
    setStage((s) => (s.active === next.active && s.decision === next.decision ? s : next));
  });
  return stage;
}

/* ─────────────────────────── Chart ─────────────────────────── */

type ChartProps = {
  steps: Step[];
  t: MotionValue<number>;
  axis: Axis;
  tone?: Tone;
  onSelect?: (step: number) => void;
  /** Depth-of-field focus on the active step (enlarge it, blur and shrink the rest). */
  focus?: boolean;
  className?: string;
};

export function FlowChart({ steps, t, axis, tone = "light", onSelect, focus = true, className }: ChartProps) {
  const colors = tones[tone];
  const layout = layouts[axis];
  const { active, decision } = useFlowStage(t);
  const tier = (pos: number): Tier => (focus ? tierAt(pos, active) : 0);
  const fontSize = axis === "x" ? 13 : 12;

  return (
    <svg
      viewBox={layout.viewBox}
      preserveAspectRatio="xMidYMid meet"
      className={className}
      overflow="visible"
      aria-hidden
      focusable="false"
      style={{ fontFamily: "var(--)" }}
    >
      {/* Revise loop: dashes march while the Design step is active */}
      <Focus tier={tier(1.25)} region={layout.loop.region}>
        <path
          d={layout.loop.d}
          fill="none"
          stroke={active === 1 ? colors.line : colors.track}
          strokeWidth={1.5}
          strokeDasharray="5 6"
          className={active === 1 ? "motion-safe:animate-[flow-dash_0.9s_linear_infinite]" : undefined}
          style={{ transition: "stroke 0.4s" }}
        />
        <polygon points={layout.loop.head} fill={active === 1 ? colors.line : colors.track} style={{ transition: "fill 0.4s" }} />
        <text
          x={layout.loop.label.x}
          y={layout.loop.label.y}
          textAnchor="middle"
          fontSize={fontSize}
          fill={colors.label}
          transform={layout.loop.label.rotate ? `rotate(90 ${layout.loop.label.x} ${layout.loop.label.y})` : undefined}
          style={{ fontFamily: "var(--tabular-nums)", letterSpacing: "0.08em" }}
        >
          NO · REVISE
        </text>
      </Focus>

      {layout.arrows.map((a, j) => {
        // An arrow is as sharp as the nearer of the two things it connects.
        const near = Math.min(Math.abs(POSITIONS[j] - active), Math.abs(POSITIONS[j + 1] - active));
        const region = pad(Math.min(a.x1, a.x2), Math.min(a.y1, a.y2), Math.abs(a.x2 - a.x1) + ARROW, Math.abs(a.y2 - a.y1) + ARROW, 16);
        return (
          <Focus key={j} tier={focus ? tierAt(active + near, active) : 0} region={region}>
            <Arrow {...a} axis={axis} t={t} window={ARROW_WINDOWS[j]} colors={colors} />
          </Focus>
        );
      })}

      <Focus tier={tier(1.75)} region={pad(layout.yes.x - 40, layout.yes.y - 20, 80, 30, 8)}>
        <text
          x={layout.yes.x}
          y={layout.yes.y}
          textAnchor={layout.yes.anchor}
          fontSize={fontSize}
          fill={decision ? colors.line : colors.label}
          style={{ fontFamily: "var(--tabular-nums)", letterSpacing: "0.08em", transition: "fill 0.4s" }}
        >
          YES
        </text>
      </Focus>

      {/* Inactive nodes first, so the enlarged active step always paints on top. */}
      {layout.items
        .map((item, i) => ({ item, i }))
        .sort((a, b) => Number(a.item.step === active && a.item.kind === "step") - Number(b.item.step === active && b.item.kind === "step"))
        .map(({ item, i }) => {
          const nodeTier = tier(POSITIONS[i]);
          const region = pad(item.cx - item.w / 2, item.cy - item.h / 2, item.w, item.h, 28);
          if (item.kind === "start" || item.kind === "decision") {
            return (
              <Focus key={i} tier={nodeTier} region={region} scale={focus ? OTHER_SCALE[nodeTier] : 1}>
                {item.kind === "start" ? (
                  <StartNode item={item} colors={colors} />
                ) : (
                  <DecisionNode item={item} on={decision} colors={colors} axis={axis} />
                )}
              </Focus>
            );
          }
          const state = item.step < active ? "done" : item.step === active ? "active" : "upcoming";
          return (
            <Focus key={i} tier={nodeTier} region={region} scale={focus ? STEP_SCALE[nodeTier] : 1}>
              <StepNode
                item={item}
                title={steps[item.step]?.title ?? ""}
                state={state}
                colors={colors}
                axis={axis}
                onSelect={onSelect}
              />
            </Focus>
          );
        })}
    </svg>
  );
}

function Arrow({
  x1,
  y1,
  x2,
  y2,
  axis,
  t,
  window: [from, to],
  colors,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  axis: Axis;
  t: MotionValue<number>;
  window: [number, number];
  colors: Colors;
}) {
  const progress = useTransform(t, [from, to], [0, 1]);
  const headOpacity = useTransform(t, [to - 0.04, to], [0, 1]);
  const d = `M ${x1} ${y1} L ${x2} ${y2}`;
  const head =
    axis === "x"
      ? `${x2 + ARROW},${y2} ${x2},${y2 - 5} ${x2},${y2 + 5}`
      : `${x2},${y2 + ARROW} ${x2 - 5},${y2} ${x2 + 5},${y2}`;

  return (
    <g>
      <path d={d} stroke={colors.track} strokeWidth={2} fill="none" />
      <polygon points={head} fill={colors.track} />
      <motion.path d={d} stroke={colors.line} strokeWidth={2.5} strokeLinecap="round" fill="none" style={{ pathLength: progress }} />
      <motion.polygon points={head} fill={colors.line} style={{ opacity: headOpacity }} />
    </g>
  );
}

function StartNode({ item, colors }: { item: Item; colors: Colors }) {
  return (
    <g>
      <rect x={item.cx - item.w / 2} y={item.cy - item.h / 2} width={item.w} height={item.h} rx={item.h / 2} fill={colors.start.fill} />
      <text x={item.cx} y={item.cy + 5} textAnchor="middle" fontSize={14} fontWeight={600} fill={colors.start.text}>
        Your idea
      </text>
    </g>
  );
}

function DecisionNode({ item, on, colors, axis }: { item: Item; on: boolean; colors: Colors; axis: Axis }) {
  const { cx, cy, w, h } = item;
  const off = colors.upcoming;
  return (
    <g>
      <motion.polygon
        points={`${cx},${cy - h / 2} ${cx + w / 2},${cy} ${cx},${cy + h / 2} ${cx - w / 2},${cy}`}
        strokeWidth={1.5}
        strokeLinejoin="round"
        initial={false}
        animate={{ fill: on ? colors.decisionOn.fill : off.fill, stroke: on ? colors.decisionOn.stroke : off.stroke }}
        transition={{ duration: 0.35 }}
      />
      <motion.text
        x={cx}
        y={cy + 4}
        textAnchor="middle"
        fontSize={axis === "x" ? 13 : 12}
        fontWeight={600}
        initial={false}
        animate={{ fill: on ? colors.decisionOn.text : off.text }}
      >
        Approved?
      </motion.text>
    </g>
  );
}

function StepNode({
  item,
  title,
  state,
  colors,
  axis,
  onSelect,
}: {
  item: Item;
  title: string;
  state: "upcoming" | "active" | "done";
  colors: Colors;
  axis: Axis;
  onSelect?: (step: number) => void;
}) {
  const { cx, cy, w, h } = item;
  const x = cx - w / 2;
  const y = cy - h / 2;
  const c = colors[state];
  const number = String(item.step + 1).padStart(2, "0");
  const horizontal = axis === "x";

  return (
    <g onClick={onSelect ? () => onSelect(item.step) : undefined} style={{ cursor: onSelect ? "pointer" : undefined }}>
      <motion.rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={16}
        strokeWidth={1.5}
        initial={false}
        animate={{ fill: c.fill, stroke: c.stroke }}
        transition={{ duration: 0.35 }}
      />
      <motion.text
        x={horizontal ? cx : x + 20}
        y={horizontal ? cy - 11 : cy + 5}
        textAnchor={horizontal ? "middle" : "start"}
        fontSize={12}
        initial={false}
        animate={{ fill: c.num }}
        style={{ fontFamily: "var(--tabular-nums)", letterSpacing: "0.1em" }}
      >
        {number}
      </motion.text>
      <motion.text
        x={horizontal ? cx : x + 54}
        y={horizontal ? cy + 17 : cy + 7}
        textAnchor={horizontal ? "middle" : "start"}
        fontSize={horizontal ? 21 : 19}
        fontWeight={600}
        initial={false}
        animate={{ fill: c.text }}
      >
        {title}
      </motion.text>

      {/* Completed badge */}
      <motion.g
        initial={false}
        animate={{ opacity: state === "done" ? 1 : 0, scale: state === "done" ? 1 : 0.4 }}
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
        transition={{ type: "spring", bounce: 0.4, duration: 0.45 }}
      >
        <circle cx={x + w - 4} cy={y + 4} r={10} fill={colors.badge.fill} />
        <path
          d={`M ${x + w - 9} ${y + 4} l 3.5 3.5 l 6.5 -7`}
          fill="none"
          stroke={colors.badge.check}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.g>
    </g>
  );
}

/* ─────────────────────── Scroll-driven version ─────────────────────── */

/**
 * Pinned flowchart for the Process page: the section is several screens tall,
 * the chart stays in view, and each stretch of scrolling advances one step.
 */
export function ProcessFlow({ steps }: { steps: Step[] }) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const t = useTransform(scrollYProgress, (v) => v * STEP_COUNT);
  const { active } = useFlowStage(t);
  const step = steps[active];

  /** Scroll the page to the point where `index` becomes the active step. */
  const goTo = (index: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const distance = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + distance * ((index + 0.05) / STEP_COUNT), behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <>
      {/* Full process for screen readers; the pinned visual below is decorative. */}
      <ol className="sr-only">
        {steps.map((s, i) => (
          <li key={s.title}>
            Step {i + 1}: {s.title}. {s.body} Includes: {s.activities.join(", ")}. You get: {s.deliverable}.
            {i === 1 && " If you request changes, we revise the design until you approve it."}
          </li>
        ))}
      </ol>

      <section ref={ref} className="relative" style={{ height: `${100 + STEP_COUNT * 70}svh` }}>
        <div aria-hidden className="sticky top-16 h-[calc(100svh-4rem)] md:top-20 md:h-[calc(100svh-5rem)]">
          <div className="container-page flex h-full flex-col gap-4 py-4 md:gap-8 md:py-8">
            {/* Progress */}
            <div className="flex items-center gap-4">
              <p className="eyebrow shrink-0 text-ink-soft">
                Step <span className="text-ink">{String(active + 1).padStart(2, "0")}</span> / {String(STEP_COUNT).padStart(2, "0")}
              </p>
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-line">
                <motion.div className="h-full origin-left rounded-full bg-accent-ink" style={{ scaleX: scrollYProgress }} />
              </div>
            </div>

            {/* Chart */}
            <div className="min-h-0 flex-1 md:flex-none">
              <FlowChart steps={steps} t={t} axis="x" onSelect={goTo} className="hidden w-full md:block" />
              <FlowChart steps={steps} t={t} axis="y" onSelect={goTo} className="h-full w-full md:hidden" />
            </div>

            {/* Detail for the active step */}
            <div className="relative md:flex-1">
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  key={active}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="grid gap-4 rounded-[1.75rem] border border-line bg-paper p-5 md:grid-cols-[auto_1.2fr_1fr] md:gap-10 md:p-10"
                >
                  <p className="text-4xl leading-none font-semibold text-accent-ink md:text-8xl">
                    {String(active + 1).padStart(2, "0")}
                  </p>
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight md:text-4xl">{step.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft md:mt-4 md:text-lg">{step.body}</p>
                    {active === 1 && (
                      <p className="mt-3 text-sm text-accent-ink">Not quite right? We revise until you approve.</p>
                    )}
                  </div>
                  <div className="flex flex-col gap-4">
                    <ul className="hidden space-y-3 sm:block">
                      {step.activities.map((a) => (
                        <li key={a} className="flex gap-3">
                          <svg viewBox="0 0 20 20" className="mt-0.5 size-5 shrink-0 text-accent-ink" aria-hidden>
                            <path d="M5 10.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          {a}
                        </li>
                      ))}
                    </ul>
                    <p className="inline-flex w-fit items-center gap-2 rounded-full bg-paper-deep px-4 py-2 text-sm font-normal">
                      <span className="size-1.5 rounded-full bg-accent-ink" />
                      You get: {step.deliverable}
                    </p>
                  </div>
                </motion.article>
              </AnimatePresence>
            </div>

            {/* Scroll hint */}
            <motion.p
              className="flex items-center justify-center gap-2 text-sm text-ink-soft"
              animate={{ opacity: active === STEP_COUNT - 1 ? 0 : 1 }}
            >
              Scroll to see the next step
              <motion.span
                className="inline-block"
                animate={{ y: [0, 4, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
              >
                ↓
              </motion.span>
            </motion.p>
          </div>
        </div>
      </section>
    </>
  );
}

/* ─────────────────────── Autoplay preview ─────────────────────── */

/** Home page version: draws itself once, step by step, when scrolled into view. */
export function ProcessFlowPreview({ steps, tone = "dark" }: { steps: Step[]; tone?: Tone }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -20% 0px" });
  const reduced = useReducedMotion();
  const t = useMotionValue(0);
  // Focus follows each step while it plays, then the chart settles into a sharp overview.
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(t, STEP_COUNT, {
      ...(reduced ? { duration: 0 } : { duration: 6, ease: "linear" }),
      onComplete: () => setPlaying(false),
    });
    return () => controls.stop();
  }, [inView, reduced, t]);

  return (
    <div ref={ref}>
      <FlowChart steps={steps} t={t} axis="x" tone={tone} focus={playing} className="hidden w-full md:block" />
      <FlowChart steps={steps} t={t} axis="y" tone={tone} focus={playing} className="mx-auto w-full max-w-sm md:hidden" />
    </div>
  );
}
