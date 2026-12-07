// src/components/layout/MouseGlow.jsx
// One soft light that follows the mouse, behind the page content.
// Compared with the old version: one layer instead of three, no blur filters (a gradient is cheaper),
// it works on light backgrounds (the old screen blend vanished on white), it only runs while the
// mouse is moving, and it is off for touch screens and for reduced motion.
import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

const SIZE = 720;
const LOOKS = {
  dark: {
    blend: 'screen',
    bg: 'radial-gradient(circle closest-side at 50% 50%, rgba(15,138,133,.22) 0%, rgba(15,138,133,.08) 38%, transparent 68%), radial-gradient(circle closest-side at 70% 66%, rgba(211,84,0,.11) 0%, transparent 42%)',
  },
  light: {
    blend: 'normal',
    bg: 'radial-gradient(circle closest-side at 50% 50%, rgba(15,138,133,.17) 0%, rgba(15,138,133,.06) 38%, transparent 68%), radial-gradient(circle closest-side at 70% 66%, rgba(211,84,0,.09) 0%, transparent 42%)',
  },
};

export function MouseGlow() {
  const ref = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || window.matchMedia('(hover: none)').matches) return;
    const el = ref.current;
    let x = -SIZE, y = -SIZE, tx = x, ty = y, raf = 0, shown = false;

    // is the page dark? read the real background colour, so it works with a class, a data attribute or plain CSS
    const probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;width:0;height:0;visibility:hidden;color:var(--acit-bg,#fff)';
    document.body.appendChild(probe);
    const applyTheme = () => {
      const m = getComputedStyle(probe).color.match(/[\d.]+/g) || [255, 255, 255];
      const dark = (+m[0] + +m[1] + +m[2]) / 3 < 128;
      const look = dark ? LOOKS.dark : LOOKS.light;
      el.style.background = look.bg;
      el.style.mixBlendMode = look.blend;
    };
    applyTheme();
    const mo = new MutationObserver(() => requestAnimationFrame(applyTheme));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] });

    // the loop runs only until the light has caught up with the mouse
    const tick = () => {
      x += (tx - x) * 0.14;
      y += (ty - y) * 0.14;
      el.style.transform = `translate3d(${x - SIZE / 2}px, ${y - SIZE / 2}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) { x = tx; y = ty; shown = true; el.style.opacity = '1'; }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => { shown = false; el.style.opacity = '0'; };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      probe.remove();
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
    };
  }, [reduce]);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-0 rounded-full opacity-0 transition-opacity duration-500 will-change-transform"
      style={{ width: SIZE, height: SIZE }}
    />
  );
}