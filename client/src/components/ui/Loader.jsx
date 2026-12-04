
import { motion, useMotionValue, animate } from "framer-motion";
import { useEffect, useState } from "react";

export function Loader({ onComplete }) {
  const [display, setDisplay] = useState(0);
  const count = useMotionValue(0);

  useEffect(() => {
    const controls = animate(count, 100, {
      duration: 3,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (value) => setDisplay(Math.round(value)),
      onComplete: () => {
        const timeout = setTimeout(() => onComplete?.(), 500);
        return () => clearTimeout(timeout);
      },
    });

    return () => controls.stop();
  }, [count, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        scale: 1.02,
        transition: { duration: 0.8, ease: "easeInOut" },
      }}
      className="fixed inset-0 z-[999] flex items-center justify-center overflow-hidden bg-[#F3F3F1] text-[#292925]"
    >
      <div className="absolute inset-0 opacity-[0.22] mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/crushed-paper.png')]" />

      <div className="absolute inset-6 border border-black/[0.08] pointer-events-none" />

      <div className="absolute top-10 left-10 text-[10px] tracking-[0.3em] uppercase font-medium">
        Portfolio / 2026
      </div>

      <div className="absolute top-10 right-10 text-[10px] tracking-[0.3em] uppercase">
        Creative Developer
      </div>

      <motion.div
        initial={{ x: 0, rotate: 0 }}
        animate={{ x: "-105%", rotate: -4 }}
        transition={{
          duration: 1.4,
          delay: 3,
          ease: [0.76, 0, 0.24, 1],
        }}
        className="absolute inset-y-0 left-0 z-20 w-1/2 bg-[#F3F3F1] border-r border-dashed border-black/30 shadow-[12px_0_30px_rgba(0,0,0,0.08)]"
      >
        <div className="absolute inset-0 opacity-30 bg-[url('https://www.transparenttextures.com/patterns/crushed-paper.png')]" />
      </motion.div>

      <motion.div
        initial={{ x: 0, rotate: 0 }}
        animate={{ x: "105%", rotate: 4 }}
        transition={{
          duration: 1.4,
          delay: 3,
          ease: [0.76, 0, 0.24, 1],
        }}
        className="absolute inset-y-0 right-0 z-20 w-1/2 bg-[#F3F3F1] border-l border-dashed border-black/30 shadow-[-12px_0_30px_rgba(0,0,0,0.08)]"
      >
        <div className="absolute inset-0 opacity-30 bg-[url('https://www.transparenttextures.com/patterns/crushed-paper.png')]" />
      </motion.div>
      <div className="relative z-30 flex flex-col items-center">

        <svg
          className="absolute -top-40 left-1/2 -translate-x-1/2 w-40 h-[500px] pointer-events-none"
          viewBox="0 0 100 500"
          fill="none"
        >
          <motion.path
            d="M50 0 L30 50 L70 100 L35 150 L65 200 L40 250 L70 300 L30 350 L65 400 L50 450 L50 500"
            stroke="#393933"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="4 5"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.55 }}
            transition={{ duration: 3, ease: "easeInOut" }}
          />
        </svg>

        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative flex h-32 w-32 items-center justify-center rounded-full border border-dashed border-[#77776E] bg-[#F3F3F1] shadow-[inset_0_2px_8px_rgba(0,0,0,0.06)]"
        >
          <span className="font-heading text-4xl font-semibold tracking-tighter tabular-nums">
            {display}
            <span className="text-lg ml-0.5">%</span>
          </span>

          <motion.div
            animate={{ rotate: 360 }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute -inset-2 rounded-full border border-transparent border-t-[#393933]/50 border-b-[#393933]/20"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="mt-12 text-center"
        >
          <p className="text-[10px] tracking-[0.45em] uppercase text-[#77776E] mb-3">
            Preparing the experience
          </p>

          <h1 className="font-heading text-xl sm:text-2xl font-medium tracking-tight">
            Something creative is unfolding.
          </h1>
        </motion.div>

        <div className="mt-9 w-48 sm:w-64 h-[2px] bg-black/10 overflow-hidden">
          <motion.div
            className="h-full bg-[#393933]"
            style={{ width: `${display}%` }}
          />
        </div>

        <div className="mt-3 flex w-48 sm:w-64 justify-between text-[9px] tracking-[0.2em] uppercase text-[#77776E]">
          <span>Loading</span>
          <span>100%</span>
        </div>
      </div>

      <div className="absolute bottom-10 left-10 text-[9px] tracking-[0.25em] uppercase text-[#77776E]">
        Designed with intention
      </div>

      <div className="absolute bottom-10 right-10 text-[9px] tracking-[0.25em] uppercase text-[#77776E]">
        Please wait...
      </div>
    </motion.div>
  );
}
