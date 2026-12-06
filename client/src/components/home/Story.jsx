import { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  animate,
} from "framer-motion";
import { FiTerminal, FiUsers, FiSearch, FiSend } from "react-icons/fi";
import { CHAPTERS, STATS } from "./storyContent";

const EASE = [0.22, 1, 0.36, 1];
const ICONS = { terminal: FiTerminal, users: FiUsers, search: FiSearch, send: FiSend };

function Chapter({ c, i, active, onActive }) {
  const ref = useRef(null);
  const inMiddle = useInView(ref, { margin: "-40% 0px -40% 0px" });
  useEffect(() => {
    if (inMiddle) onActive(i);
  }, [inMiddle, i, onActive]);

  const Icon = ICONS[c.icon] || FiTerminal;
  const isActive = active === i;
  const isPast = active > i;

  return (
    <div
      ref={ref}
      className="relative py-6 pl-16 lg:flex lg:min-h-[38vh] lg:items-center lg:py-0"
    >
      <div className="absolute left-0 top-1/2 -translate-y-1/2">
        <motion.div
          animate={{ scale: isActive ? 1.15 : 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className={`relative grid h-12 w-12 place-items-center rounded-full border-2 transition-colors duration-500 ${
            isActive
              ? "border-acit-teal bg-acit-teal text-white shadow-[0_0_28px_rgba(15,138,133,.6)]"
              : isPast
              ? "border-acit-teal bg-[var(--acit-bg)] text-acit-teal"
              : "border-[var(--acit-border)] bg-[var(--acit-bg)] text-[var(--acit-muted)]"
          }`}
        >
          {isActive && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-acit-teal/40" />}
          <Icon size={18} className="relative" />
        </motion.div>
      </div>

      <motion.div
        animate={{ opacity: isActive ? 1 : isPast ? 0.7 : 0.3, x: isActive ? 0 : -6 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="max-w-2xl"
      >
        <div className="mb-3 flex items-center gap-3">
          <span className="font-mono text-3xl font-black text-[#D35400]">{c.when}</span>
          <span className="h-px w-10 bg-[var(--acit-border)]" />
          <span className="font-mono text-xs uppercase tracking-[0.3em] text-acit-teal">{c.word}</span>
        </div>
        <h3 className="mb-2 font-heading text-xl font-bold leading-tight md:text-3xl">
          {c.title}
        </h3>
        <p className="mb-4 text-sm text-[var(--acit-muted)] md:text-base">{c.text}</p>
        <div className="flex flex-wrap gap-2">
          {c.tags.map((t) => (
            <span
              key={t}
              className="rounded-full border border-[var(--acit-border)] bg-[var(--acit-surface)] px-3 py-1 font-mono text-[10px] text-[var(--acit-muted)]"
            >
              {t}
            </span>
          ))}
        </div>
      </motion.div>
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
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 70%", "end 60%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });

  return (
    <section id="story" className="relative mx-auto max-w-4xl scroll-mt-16 px-6 py-20">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: EASE }}
        className="mb-12 max-w-3xl"
      >
        <p className="mb-3 font-mono text-sm tracking-widest text-acit-teal">// the story so far</p>
        <h2 className="mb-3 font-heading text-3xl font-bold md:text-5xl">From 12 students to a tech movement.</h2>
        <p className="text-lg text-[var(--acit-muted)]">Three years. Zero shortcuts. A community that ships.</p>
      </motion.div>

      <div ref={listRef} className="relative mx-auto">
        <div aria-hidden className="absolute bottom-3 left-[23px] top-3 w-px bg-[var(--acit-border)]" />
        <motion.div
          aria-hidden
          style={{ scaleY: reduce ? 1 : fill }}
          className="absolute bottom-3 left-[22px] top-3 w-[3px] origin-top rounded-full bg-gradient-to-b from-acit-teal via-[#2bb3ac] to-[#D35400]"
        />
        {CHAPTERS.map((c, i) => (
          <Chapter key={c.commit} c={c} i={i} active={active} onActive={setActive} />
        ))}
      </div>

      {STATS.length > 0 && (
        <div className="mt-16 grid grid-cols-2 gap-6 border-t border-[var(--acit-border)] pt-10 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label}>
              <div className="font-heading text-4xl font-bold text-acit-teal md:text-5xl">
                <Counter to={s.value} suffix={s.suffix} />
              </div>
              <div className="mt-1 font-mono text-xs uppercase tracking-widest text-[var(--acit-muted)]">{s.label}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}