// src/components/home/Story.jsx
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  animate,
} from "framer-motion";
import { FiTerminal, FiUsers, FiSearch, FiSend, FiArrowRight, FiCheck } from "react-icons/fi";
import { CHAPTERS, STATS } from "./storyContent";

const EASE = [0.22, 1, 0.36, 1];
const ICONS = {
  terminal: FiTerminal,
  users: FiUsers,
  search: FiSearch,
  send: FiSend,
};
const HASH = ["a1c9e02", "b7d41f8", "c3e85a1", "d92f07b"];

function Chapter({ c, i, active, onActive }) {
  const ref = useRef(null);
  const inMiddle = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => {
    if (inMiddle) onActive(i);
  }, [inMiddle, i, onActive]);

  const Icon = ICONS[c.icon] || FiTerminal;
  const isActive = active === i;
  const isPast = active > i;

  return (
    <div
      ref={ref}
      className="relative pb-16 pl-16 last:pb-0 lg:flex lg:min-h-[55vh] lg:items-center lg:pb-0"
    >
      <div className="absolute left-0 top-1 lg:top-1/2 lg:-translate-y-1/2">
        <motion.div
          animate={{ scale: isActive ? 1.15 : 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className={`relative grid h-12 w-12 place-items-center rounded-full border-2 transition-colors duration-500 ${
            isActive
              ? "border-acit-teal bg-acit-teal text-white shadow-[0_0_32px_rgba(15,138,133,.7)]"
              : isPast
              ? "border-acit-teal bg-[var(--acit-bg)] text-acit-teal"
              : "border-[var(--acit-border)] bg-[var(--acit-bg)] text-[var(--acit-muted)]"
          }`}
        >
          {isActive && (
            <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-acit-teal/40" />
          )}
          <Icon size={20} className="relative" />
        </motion.div>
      </div>

      <motion.div
        animate={{ opacity: isActive ? 1 : isPast ? 0.75 : 0.35, x: isActive ? 0 : -6 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="max-w-xl"
      >
        <div className="mb-3 flex items-center gap-3">
          <span className="font-mono text-3xl font-black text-[#D35400]">{c.when}</span>
          <span className="h-px flex-1 bg-[var(--acit-border)]" />
          <span className="font-mono text-xs uppercase tracking-[0.3em] text-acit-teal">{c.word}</span>
        </div>
        <h3 className="mb-4 font-heading text-2xl font-bold leading-tight md:text-4xl">
          {c.title}
        </h3>
        <p className="mb-5 text-base text-[var(--acit-muted)] md:text-lg">{c.text}</p>
        <div className="flex flex-wrap gap-2">
          {c.tags.map((t) => (
            <span
              key={t}
              className="rounded-full border border-[var(--acit-border)] bg-[var(--acit-surface)] px-3 py-1 font-mono text-[11px] text-[var(--acit-muted)]"
            >
              {t}
            </span>
          ))}
        </div>
        <p className="mt-5 inline-block rounded-md bg-[#0b1117] px-3 py-1.5 font-mono text-[11px] text-[#7dd3cf] lg:hidden">
          <span className="text-[#ff9a5c]">{HASH[i]}</span> {c.commit}
        </p>
      </motion.div>
    </div>
  );
}

function GitLog({ active }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b1117] shadow-[0_30px_80px_-30px_rgba(15,138,133,.45)]">
      <div className="flex items-center gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 font-mono text-[11px] text-white/40">git log --oneline</span>
        <span className="ml-auto font-mono text-[11px] text-white/30">
          {Math.max(active, 0) + 1}/{CHAPTERS.length}
        </span>
      </div>
      <div className="space-y-1 p-5 font-mono text-[12px] leading-relaxed text-[#E6EDF3] sm:text-[13px]" aria-hidden>
        {CHAPTERS.map((c, i) => {
          const shown = i <= active;
          const head = i === active;
          return (
            <motion.p
              key={c.commit}
              animate={{ opacity: shown ? 1 : 0.18, x: shown ? 0 : -8 }}
              transition={{ duration: 0.4, ease: EASE }}
              className={`rounded px-2 py-1.5 transition-colors duration-300 ${head ? "bg-acit-teal/15" : ""}`}
            >
              <span className={head ? "text-acit-teal" : "text-white/40"}>*</span>{" "}
              <span className="text-[#ff9a5c]">{HASH[i]}</span>
              {head && <span className="text-[#4ade80]"> (HEAD)</span>}
              <br />
              <span className="pl-4 text-white/80">{c.commit}</span>
            </motion.p>
          );
        })}
        <p className="px-2 pt-3 border-t border-white/10 mt-3">
          <span className="text-white/40">*</span> <span className="text-white/30">???????</span>
          <br />
          <span className="pl-4 text-acit-teal">your commit goes here</span>
          <motion.span
            className="ml-1 inline-block h-[1em] w-[0.5em] translate-y-[2px] bg-acit-teal"
            animate={{ opacity: [1, 1, 0, 0] }}
            transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
          />
        </p>
      </div>
      <Link
        to="/register"
        className="group flex items-center justify-between border-t border-white/10 px-5 py-3 font-mono text-xs text-[#7dd3cf] transition-colors hover:bg-white/[0.04]"
      >
        git commit -m "joined ACIT"
        <FiArrowRight className="transition-transform group-hover:translate-x-1" />
      </Link>
    </div>
  );
}

function Counter({ to, suffix = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const v = useMotionValue(0);
  const [n, setN] = useState(0);
  useEffect(() => v.on("change", (x) => setN(Math.round(x))), [v]);
  useEffect(() => {
    if (inView) animate(v, to, { duration: 1.6, ease: EASE });
  }, [inView, to, v]);
  return (
    <span ref={ref} className="tabular-nums">
      {n}
      {suffix}
    </span>
  );
}

export function Story() {
  const reduce = useReducedMotion();
  const listRef = useRef(null);
  const [active, setActive] = useState(-1);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 65%", "end 55%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });

  return (
    <section id="story" className="relative mx-auto max-w-7xl scroll-mt-16 px-6 py-24">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: EASE }}
        className="mb-16 max-w-3xl"
      >
        <p className="mb-3 font-mono text-sm tracking-widest text-acit-teal">// the story so far</p>
        <h2 className="mb-4 font-heading text-3xl font-bold md:text-5xl">
          From 12 students to a tech movement.
        </h2>
        <p className="text-lg text-[var(--acit-muted)]">
          Three years. Zero shortcuts. A community that ships.
        </p>
      </motion.div>

      <div className="grid gap-14 lg:grid-cols-[1fr_400px]">
        <div ref={listRef} className="relative">
          <div aria-hidden className="absolute bottom-5 left-[23px] top-5 w-px bg-[var(--acit-border)]" />
          <motion.div
            aria-hidden
            style={{ scaleY: reduce ? 1 : fill }}
            className="absolute bottom-5 left-[22px] top-5 w-[3px] origin-top rounded-full bg-gradient-to-b from-acit-teal via-[#2bb3ac] to-[#D35400]"
          />
          {CHAPTERS.map((c, i) => (
            <Chapter key={c.commit} c={c} i={i} active={active} onActive={setActive} />
          ))}
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-28">
            <GitLog active={active} />
          </div>
        </aside>
      </div>

      {STATS.length > 0 && (
        <div className="mt-24 grid grid-cols-2 gap-6 border-t border-[var(--acit-border)] pt-12 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label}>
              <div className="font-heading text-4xl font-bold text-acit-teal md:text-5xl">
                <Counter to={s.value} suffix={s.suffix} />
              </div>
              <div className="mt-1 font-mono text-xs uppercase tracking-widest text-[var(--acit-muted)]">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}