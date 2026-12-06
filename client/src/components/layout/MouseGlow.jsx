import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

export function MouseGlow() {
  const mx = useMotionValue(-2000);
  const my = useMotionValue(-2000);
  const sx = useSpring(mx, { stiffness: 60, damping: 20, mass: 0.5 });
  const sy = useSpring(my, { stiffness: 60, damping: 20, mass: 0.5 });

  useEffect(() => {
    const move = (e) => { mx.set(e.clientX); my.set(e.clientY); };
    const leave = () => { mx.set(-2000); my.set(-2000); };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('mouseleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('mouseleave', leave);
    };
  }, [mx, my]);

  // Big teal aura
  const x1 = useTransform(sx, (v) => v - 400);
  const y1 = useTransform(sy, (v) => v - 400);

  // Smaller orange offset (lags behind)
  const x2 = useTransform(sx, (v) => v - 200 + 100);
  const y2 = useTransform(sy, (v) => v - 200 + 80);

  // Tiny crisp teal core
  const x3 = useTransform(sx, (v) => v - 80);
  const y3 = useTransform(sy, (v) => v - 80);

  return (
    <>
      {/* Big teal aura */}
      <motion.div
        aria-hidden
        style={{ x: x1, y: y1 }}
        className="pointer-events-none fixed left-0 top-0 z-0 h-[800px] w-[800px] rounded-full mix-blend-screen dark:mix-blend-screen opacity-70 dark:opacity-80"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background: 'radial-gradient(circle at center, rgba(15,138,133,0.35) 0%, rgba(15,138,133,0.12) 40%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
      </motion.div>

      {/* Orange accent */}
      <motion.div
        aria-hidden
        style={{ x: x2, y: y2 }}
        className="pointer-events-none fixed left-0 top-0 z-0 h-[400px] w-[400px] rounded-full mix-blend-screen opacity-60 dark:opacity-75"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background: 'radial-gradient(circle at center, rgba(211,84,0,0.28) 0%, transparent 65%)',
            filter: 'blur(70px)',
          }}
        />
      </motion.div>

      {/* Crisp teal core — sharpens the center */}
      <motion.div
        aria-hidden
        style={{ x: x3, y: y3 }}
        className="pointer-events-none fixed left-0 top-0 z-0 h-[160px] w-[160px] rounded-full opacity-50 dark:opacity-70"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background: 'radial-gradient(circle at center, rgba(43,179,172,0.5) 0%, transparent 60%)',
            filter: 'blur(20px)',
          }}
        />
      </motion.div>
    </>
  );
}