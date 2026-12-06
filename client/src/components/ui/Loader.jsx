import { useEffect, useRef, useState } from "react";
import {
  motion,
  animate,
  useMotionValue,
  useMotionTemplate,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { SITE_CONFIG } from "@/config/constants";

const PAPER = "#F3F3F1";
const INK = "#292925";
const MUTED = "#77776E";
const TEAL = "#0F8A85";
const ORANGE = "#D35400";

const TICKS = [
  { word: "build", at: 25 },
  { word: "break", at: 50 },
  { word: "learn", at: 75 },
  { word: "repeat", at: 100 },
];

const edge = (() => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
  let drift = 0;
  return Array.from({ length: 49 }, (_, i) => {
    drift += rnd() * 0.5;
    drift *= 0.85;
    const j = i === 0 || i === 48 ? 0 : drift + rnd() * 1.6;
    return [50 + j, i * (100 / 48)];
  });
})();

const LEFT_CLIP = `polygon(0% 0%, ${edge
  .map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`)
  .join(", ")}, 0% 100%)`;
const RIGHT_CLIP = `polygon(100% 0%, ${edge
  .map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`)
  .join(", ")}, 100% 100%)`;
const EDGE_PATH =
  "M" + edge.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(" L");

const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .35  0 0 0 0 .33  0 0 0 0 .28  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>"
)}")`;

function Flap({ side, tearing, reduce }) {
  const left = side === "left";
  return (
    <motion.div
      aria-hidden
      className="absolute inset-0 z-10"
      style={{
        transformOrigin: left ? "0% 100%" : "100% 100%",
        filter: tearing ? "drop-shadow(0 0 16px rgba(0,0,0,.28))" : "none",
      }}
      animate={
        tearing
          ? {
              x: left ? "-62%" : "62%",
              rotate: left ? -7 : 7,
              opacity: reduce ? 0 : 1,
            }
          : { x: 0, rotate: 0 }
      }
      transition={{
        duration: reduce ? 0.3 : 1.25,
        ease: [0.76, 0, 0.24, 1],
        delay: left ? 0 : 0.07,
      }}
    >
      <div
        className="absolute inset-0"
        style={{ clipPath: left ? LEFT_CLIP : RIGHT_CLIP, background: PAPER }}
      >
        <div
          className="absolute inset-0 opacity-[0.55] mix-blend-multiply"
          style={{ backgroundImage: GRAIN }}
        />
        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage: `radial-gradient(${INK} 1px, transparent 1px)`,
            backgroundSize: "34px 34px",
          }}
        />
        <div className="absolute inset-y-0 left-1/4 w-px bg-black/[0.05]" />
        <div className="absolute inset-y-0 left-3/4 w-px bg-black/[0.05]" />
        <div className="absolute inset-x-0 top-1/2 h-px bg-black/[0.05]" />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(${
              left ? "90deg" : "270deg"
            }, transparent 70%, rgba(0,0,0,.07))`,
          }}
        />
      </div>
    </motion.div>
  );
}

export function Loader({ onComplete }) {
  const reduce = useReducedMotion();
  const progress = useMotionValue(0);
  const revealValue = useTransform(progress, [0, 100], [100, 0]);
  const reveal = useMotionTemplate`inset(0 0 ${revealValue}% 0)`;
  const bar = useMotionTemplate`${progress}%`;

  const [p, setP] = useState(0);
  const [tearing, setTearing] = useState(false);
  const fired = useRef(false);
  const tore = useRef(false);

  const finish = () => {
    if (fired.current) return;
    fired.current = true;
    onComplete?.();
  };

  const tear = () => {
    if (tore.current) return;
    tore.current = true;
    setTearing(true);
    setTimeout(finish, reduce ? 350 : 1450);
  };

  useEffect(() => {
    console.log("[Loader] mounted — progress starting");
    const controls = animate(progress, 100, {
      duration: reduce ? 0.5 : 2.6,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => setP(Math.round(v)),
      onComplete: () => {
        console.log("[Loader] progress complete — tearing");
        setTimeout(tear, reduce ? 100 : 450);
      },
    });

    const skip = () => {
      if (tore.current) return;
      console.log("[Loader] skipped");
      controls.stop();
      progress.set(100);
      setP(100);
      setTimeout(tear, 250);
    };

    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);

    return () => {
      controls.stop();
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      role="status"
      aria-label="Loading ACIT"
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      className="fixed inset-0 z-[999] overflow-hidden"
      style={{ color: INK }}
    >
      <Flap side="left" tearing={tearing} reduce={reduce} />
      <Flap side="right" tearing={tearing} reduce={reduce} />

      <motion.div
        className="absolute inset-0 z-20"
        animate={{ opacity: tearing ? 0 : 1 }}
        transition={{ duration: 0.25 }}
      >
        <motion.svg
          aria-hidden
          className="absolute inset-0 h-full w-full"
          style={{ clipPath: reveal }}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d={EDGE_PATH}
            stroke="#393933"
            strokeOpacity="0.6"
            strokeWidth="1.4"
            strokeDasharray="3 6"
            vectorEffect="non-scaling-stroke"
          />
        </motion.svg>

        <div
          className="absolute inset-6 hidden border sm:block"
          style={{ borderColor: "rgba(0,0,0,.08)" }}
        />
        <p className="absolute left-8 top-8 text-[10px] font-medium uppercase tracking-[0.3em] sm:left-10 sm:top-10">
          ACIT / Together for IT
        </p>
        <p className="absolute right-8 top-8 hidden text-right text-[10px] uppercase tracking-[0.3em] sm:right-10 sm:top-10 sm:block">
          {SITE_CONFIG.fullName}
        </p>
        <p
          className="absolute bottom-8 left-8 text-[9px] uppercase tracking-[0.25em] sm:bottom-10 sm:left-10"
          style={{ color: MUTED }}
        >
          {SITE_CONFIG.tagline}
        </p>
        <p
          className="absolute bottom-8 right-8 hidden text-[9px] uppercase tracking-[0.25em] sm:bottom-10 sm:right-10 sm:block"
          style={{ color: MUTED }}
        >
          tear along the dotted line
        </p>

        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative flex flex-col items-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="relative flex h-28 w-28 items-center justify-center rounded-full border border-dashed sm:h-32 sm:w-32"
              style={{
                borderColor: MUTED,
                background: PAPER,
                boxShadow: "inset 0 2px 8px rgba(0,0,0,.06)",
              }}
            >
              <span className="font-heading text-3xl font-semibold tabular-nums tracking-tighter sm:text-4xl">
                {p}
                <span className="ml-0.5 text-lg">%</span>
              </span>
              <motion.div
                aria-hidden
                animate={reduce ? undefined : { rotate: 360 }}
                transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                className="absolute -inset-2 rounded-full border border-transparent"
                style={{
                  borderTopColor: "rgba(57,57,51,.5)",
                  borderBottomColor: "rgba(57,57,51,.2)",
                }}
              />
              <motion.div
                initial={{ opacity: 0, scale: 1.8, rotate: -4 }}
                animate={p >= 60 ? { opacity: 1, scale: 1, rotate: -12 } : {}}
                transition={{ type: "spring", stiffness: 420, damping: 16 }}
                className="absolute -right-28 -top-6 hidden whitespace-nowrap rounded-sm border-2 px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.18em] sm:block"
                style={{ color: ORANGE, borderColor: ORANGE, opacity: 0.85 }}
              >
                ACIT · est. 2022
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="mt-10 text-center"
            >
              <p
                className="mb-3 text-[10px] uppercase tracking-[0.45em]"
                style={{ color: MUTED }}
              >
                Preparing the club website for launch
              </p>
              <h1 className="font-heading text-xl font-medium tracking-tight sm:text-2xl">
                Tearing the fears and doubts.
              </h1>
            </motion.div>

            <ul className="mt-7 flex flex-wrap justify-center gap-x-5 gap-y-2 font-mono text-[12px]">
              {TICKS.map((t) => {
                const on = p >= t.at;
                return (
                  <li
                    key={t.word}
                    className="flex items-center gap-2"
                    style={{ color: on ? INK : MUTED, transition: "color .3s" }}
                  >
                    <span
                      className="relative inline-block h-3.5 w-3.5 rounded-[3px] border"
                      style={{ borderColor: on ? TEAL : MUTED }}
                    >
                      <svg
                        viewBox="0 0 18 16"
                        className="absolute -left-0.5 -top-1.5 h-4 w-4"
                        fill="none"
                        aria-hidden
                      >
                        <motion.path
                          d="M2 8 L7 13 L16 2"
                          stroke={TEAL}
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: on ? 1 : 0 }}
                          transition={{ duration: 0.35, ease: "easeOut" }}
                        />
                      </svg>
                    </span>
                    {t.word}
                  </li>
                );
              })}
            </ul>

            <div
              className="mt-8 h-[2px] w-48 overflow-hidden sm:w-64"
              style={{ background: "rgba(0,0,0,.1)" }}
            >
              <motion.div
                className="h-full"
                style={{ width: bar, background: "#393933" }}
              />
            </div>
            <div
              className="mt-3 flex w-48 justify-between text-[9px] uppercase tracking-[0.2em] sm:w-64"
              style={{ color: MUTED }}
            >
              <span>press any key to skip</span>
              <span className="tabular-nums">{p}%</span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}