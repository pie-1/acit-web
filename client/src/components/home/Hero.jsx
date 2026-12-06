import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { FiArrowRight, FiArrowDown } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { SITE_CONFIG } from "@/config/constants";
import { CodeRain } from "./CodeRain";
import { Terminal } from "./Terminal";

const EASE = [0.22, 1, 0.36, 1];

function Magnetic({ children, strength = 0.3 }) {
  const ref = useRef(null);
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 });
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => { x.set(0); y.set(0); };
  return (
    <motion.div ref={ref} style={{ x, y }} onPointerMove={(e) => e.pointerType !== "touch" && onMove(e)} onPointerLeave={reset} className="inline-block">
      {children}
    </motion.div>
  );
}

const TOPICS = [
  { text: "React", color: "text-[#61DAFB]" },
  { text: "Node.js", color: "text-[#339933]" },
  { text: "Python", color: "text-[#3776AB]" },
  { text: "AI / ML", color: "text-[#FF6F00]" },
  { text: "IoT", color: "text-[#00A8E8]" },
  { text: "Cybersecurity", color: "text-[#D35400]" },
  { text: "Open Source", color: "text-[#F05032]" },
  { text: "Cloud", color: "text-[#0078D7]" },
  { text: "Research", color: "text-[#9C27B0]" },
  { text: "Hackathons", color: "text-[#E91E63]" },
];

function Ticker() {
  return (
    <div className="relative overflow-hidden border-y border-[var(--acit-border)] bg-[var(--acit-bg)]/60 py-3 backdrop-blur-sm z-20">
      <motion.div
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        className="flex w-max items-center gap-10 whitespace-nowrap"
      >
        {[...TOPICS, ...TOPICS].map((t, i) => (
          <div key={i} className="flex items-center gap-10 font-mono text-xs uppercase tracking-[0.25em]">
            <span className={`${t.color} font-medium`}>{t.text}</span>
            <span className="text-[var(--acit-border)] text-lg">✦</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export function Hero({ joinHref = "/register", eventsHref = "/events" }) {
  const reduce = useReducedMotion();
  const words = SITE_CONFIG.fullName.split(" ");

  return (
    <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[var(--acit-bg)]">
      
      <div
        aria-hidden
        className="absolute inset-0 z-0"
        style={{
          maskImage: "linear-gradient(to bottom, transparent 0%, #000 16%, #000 72%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, #000 16%, #000 72%, transparent 100%)",
        }}
      >
        <CodeRain className="h-full w-full" />
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0"
        style={{ background: "radial-gradient(ellipse 52% 58% at 27% 50%, var(--acit-bg) 18%, transparent 72%)", opacity: 0.88 }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-14 px-6 pb-16 pt-28 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="max-w-2xl">
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="mb-6 font-mono text-sm tracking-widest text-acit-teal">
            {"// build · break · learn · repeat"}
          </motion.p>

          <h1 className="mb-6 font-heading text-5xl font-bold leading-[1.05] tracking-tight md:text-7xl">
            <span className="sr-only">{SITE_CONFIG.fullName}</span>
            <span aria-hidden>
              {words.map((w, i) => (
                <span key={i} className="mr-[0.25em] inline-block overflow-hidden align-bottom">
                  <motion.span
                    className={`inline-block ${i === 0 ? "bg-gradient-to-r from-acit-teal via-[#2bb3ac] to-[#D35400] bg-clip-text text-transparent" : ""}`}
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.9, ease: EASE, delay: 0.15 + i * 0.09 }}
                  >
                    {w}
                  </motion.span>
                </span>
              ))}
            </span>
          </h1>

          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.55, ease: EASE }} className="mb-2 text-xl font-medium md:text-2xl text-[var(--acit-text)]">
            "{SITE_CONFIG.tagline}"
          </motion.p>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.65, ease: EASE }} className="mb-9 max-w-xl text-base text-[var(--acit-muted)] md:text-lg">
            A community of builders, dreamers, and problem solvers. We turn curiosity into code and ideas into real-world projects.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.8, ease: EASE }} className="flex flex-col gap-4 sm:flex-row">
            <Magnetic>
              <Link to={eventsHref}>
                <Button variant="primary" size="lg" className="group gap-2 shadow-[0_12px_34px_-12px_rgba(15,138,133,.8)]">
                  Explore Events <FiArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
                </Button>
              </Link>
            </Magnetic>
            <Magnetic>
              <Link to={joinHref}>
                <Button variant="outline" size="lg" className="backdrop-blur-md">
                  Join the Club
                </Button>
              </Link>
            </Magnetic>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1, delay: 0.45, ease: EASE }} className="relative mx-auto w-full max-w-xl">
          <Terminal reduce={reduce} />
        </motion.div>
      </div>

      <motion.a href="#story" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }} className="absolute bottom-24 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[11px] uppercase tracking-[0.3em] text-[var(--acit-muted)] transition-colors hover:text-acit-teal md:flex z-20">
        the story starts here
        <motion.span animate={reduce ? undefined : { y: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}><FiArrowDown /></motion.span>
      </motion.a>

      <p aria-hidden className="pointer-events-none absolute bottom-24 left-6 z-20 hidden rounded bg-[var(--acit-bg)]/80 px-2 py-1 font-mono text-[11px] tracking-widest text-[var(--acit-muted)] md:block [@media(hover:none)]:hidden">
        {"// move your cursor to read the source"}
      </p>

      <Ticker />
    </section>
  );
}