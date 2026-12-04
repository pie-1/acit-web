// src/components/layout/MouseGlow.jsx
import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

export function MouseGlow() {
  const mx = useMotionValue(-1000);
  const my = useMotionValue(-1000);
  const sx = useSpring(mx, { stiffness: 120, damping: 25 });
  const sy = useSpring(my, { stiffness: 120, damping: 25 });

  useEffect(() => {
    const move = (e) => { mx.set(e.clientX); my.set(e.clientY); };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [mx, my]);

  const x = useTransform(sx, (v) => v - 250);
  const y = useTransform(sy, (v) => v - 250);

  return (
    <>
      {/* Main big glow */}
      <motion.div
        aria-hidden
        style={{ x, y }}
        className="pointer-events-none fixed left-0 top-0 z-0 h-[500px] w-[500px] rounded-full"
        // gradient: soft teal core → fades to nothing
        initial={false}
        transition={{ duration: 0 }}
      >
        <div className="h-full w-full rounded-full" style={{ background: 'radial-gradient(circle at center, rgba(15,138,133,0.22) 0%, rgba(15,138,133,0.06) 45%, transparent 70%)', filter: 'blur(40px)' }} />
      </motion.div>

      {/* Small orange accent glow, offset, adds depth */}
      <motion.div
        aria-hidden
        style={{ x: useTransform(sx, (v) => v - 150), y: useTransform(sy, (v) => v - 150) }}
        className="pointer-events-none fixed left-0 top-0 z-0 h-[300px] w-[300px] rounded-full"
      >
        <div className="h-full w-full rounded-full" style={{ background: 'radial-gradient(circle at center, rgba(211,84,0,0.15) 0%, transparent 60%)', filter: 'blur(50px)' }} />
      </motion.div>
    </>
  );
}