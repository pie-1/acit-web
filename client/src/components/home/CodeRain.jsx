import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

const GLYPHS = [
  "{", "}", "<", ">", "/", "*", "=", "+", "-", ";", ":", "(", ")",
  "[]", "()", "=>", "&&", "||", "!=", "==", "fn", "let", "var", "if",
  "0x", "01", "#!", "git", "npm", "cd", "ls", "11", "00", "acit",
];

const SOURCE = [
  'import { learn, build, ship } from "@acit/club";',
  "",
  "const club = {",
  '  name: "ACIT",',
  '  motto: "Code. Create. Collaborate.",',
  "  since: 2022,",
  "};",
  "",
  "export async function join(you) {",
  '  await learn("git", "react", "python");',
  "  const team = await findTeam(you);",
  "  while (curious) {",
  "    build(idea);",
  "    fix(bugs);",
  "  }",
  "  return ship(project, team);",
  "}",
  "",
  '// every member leaves a commit',
  '$ git commit -m "joined ACIT"',
  "",
];

const COMMITS = ["feat: new idea", "fix: it worked", "ship it", "docs: wrote it", "refactor: ctrl+z", "feat: you were here"];
const FS = 15, COL = 18, TRAIL = 9, REACH = 210, LH = 21, CODE_FS = 13;

const DARK = { teal: [15, 138, 133], mint: [43, 179, 172], orange: [211, 84, 0], gain: 1, base: 0.62, weight: 400 };
const LIGHT = { teal: [6, 105, 101], mint: [8, 132, 127], orange: [190, 68, 0], gain: 1.55, base: 0.8, weight: 600 };

const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
const pick = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];
const hash = () => Math.random().toString(16).slice(2, 9);

export function CodeRain({ className = "" }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const touch = window.matchMedia("(hover: none)").matches;
    const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
    let W = 0, H = 0, dpr = 1, raf = 0, visible = true, last = performance.now(), acc = 0;
    let ink = [230, 237, 243];
    let pal = DARK;
    let dark = true;
    let cols = [];
    let period = 0;
    let scrollV = 0, lastScrollY = window.scrollY;
    const ripples = [];
    const labels = [];
    const p = { x: -999, y: -999, tx: -999, ty: -999, on: 0, want: 0, seen: false };

    const readInk = () => {
      const m = getComputedStyle(canvas).color.match(/[\d.]+/g);
      if (m) ink = [+m[0], +m[1], +m[2]];
      dark = (ink[0] + ink[1] + ink[2]) / 3 > 128;
      pal = dark ? DARK : LIGHT;
    };

    const makeCol = (i, spread) => ({
      x: i * COL + COL / 2,
      head: spread ? Math.random() * (H + TRAIL * FS) - TRAIL * FS * 0.5 : -Math.random() * H * 0.6,
      speed: 55 + Math.random() * 110,
      boost: 0,
      glyphs: Array.from({ length: TRAIL }, pick),
    });

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      cols = Array.from({ length: Math.ceil(W / COL) }, (_, i) => makeCol(i, true));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${CODE_FS}px ${MONO}`;
      period = Math.max(...SOURCE.map((l) => ctx.measureText(l).width)) + 80;
      readInk();
      if (reduce) frame(performance.now(), true);
    };

    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      const r = canvas.getBoundingClientRect();
      p.tx = e.clientX - r.left;
      p.ty = e.clientY - r.top;
      if (!p.seen || !p.want) { p.x = p.tx; p.y = p.ty; }
      p.seen = true;
      p.want = 1;
    };
    const onLeave = () => (p.want = 0);
    const onClick = (e) => {
      if (e.target.closest?.("a,button")) return;
      const r = canvas.getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom) return;
      const x = e.clientX - r.left, y = e.clientY - r.top;
      ripples.push({ x, y, t0: performance.now() / 1000 });
      if (ripples.length > 4) ripples.shift();
      labels.push({ x, y, t0: performance.now() / 1000, text: `${hash()} ${COMMITS[(Math.random() * COMMITS.length) | 0]}` });
      if (labels.length > 4) labels.shift();
    };
    const onScroll = () => {
      const y = window.scrollY;
      scrollV = Math.min(3, scrollV + Math.abs(y - lastScrollY) / 60);
      lastScrollY = y;
    };

    function frame(ts, once = false) {
      if (!once) raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      if (!visible && !once) return;
      acc += dt;
      if (!once && acc < 1 / 30) return;
      const step = once ? 0 : acc;
      acc = 0;
      const t = ts / 1000;
      const nowS = performance.now() / 1000;

      if (!reduce && (touch || (!p.seen && ts > 1500))) {
        p.tx = W * (0.5 + 0.3 * Math.sin(t * 0.33));
        p.ty = H * (0.5 + 0.24 * Math.sin(t * 0.5 + 1));
        if (!p.want) { p.x = p.tx; p.y = p.ty; }
        p.want = 1;
      }
      p.x += (p.tx - p.x) * 0.16;
      p.y += (p.ty - p.y) * 0.16;
      p.on += (p.want - p.on) * 0.09;
      scrollV *= 0.93;

      const live = ripples.filter((r) => nowS - r.t0 < 1.4);
      ripples.length = 0;
      ripples.push(...live);
      const liveLabels = labels.filter((l) => nowS - l.t0 < 1.7);
      labels.length = 0;
      labels.push(...liveLabels);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      let weightKey = "";
      const setFont = () => {
        const k = `${pal.weight}`;
        if (k !== weightKey) { ctx.font = `${pal.weight} ${FS}px ${MONO}`; weightKey = k; }
      };
      setFont();

      for (const col of cols) {
        const hd = Math.hypot(col.x - p.x, col.head - p.y);
        const hf = hd < REACH ? (1 - hd / REACH) * p.on : 0;
        col.boost *= 0.94;
        col.head += col.speed * (1 + scrollV * 1.6 + col.boost) * (1 - 0.5 * hf) * step;
        if (!once && col.head - TRAIL * FS > H) Object.assign(col, makeCol(Math.round(col.x / COL - 0.5), false));
        if (!once && Math.random() < 0.05) col.glyphs[1 + ((Math.random() * (TRAIL - 1)) | 0)] = pick();

        const rowY = Math.floor(col.head / FS) * FS;
        for (let g = 0; g < TRAIL; g++) {
          const y = rowY - g * FS;
          if (y < -FS || y > H + FS) continue;
          const d = Math.hypot(col.x - p.x, y - p.y);
          const lens = d < REACH ? Math.min(1, (1 - d / REACH) * 1.9) * p.on : 0;
          let ring = 0;
          for (const r of live) {
            const age = nowS - r.t0;
            const gg = (Math.hypot(col.x - r.x, y - r.y) - age * 520) / 40;
            if (gg > -3 && gg < 3) ring = Math.max(ring, Math.exp(-gg * gg) * (1 - age / 1.4));
          }
          if (ring > 0.3 && g === 0) col.boost = Math.max(col.boost, ring * 2.2);
          const trail = g === 0 ? 1 : 0.62 * Math.pow(1 - g / TRAIL, 1.5);
          const vis = pal.base + (1 - pal.base) * Math.min(1, ring * 1.4);
          const accent = mix(pal.teal, pal.orange, Math.min(1, ring * 1.3));
          const color = g === 0 ? mix(ink, accent, Math.min(1, 0.4 + ring)) : accent;
          const a = trail * vis * pal.gain * (g === 0 ? 0.95 : 0.8) * (1 - 0.92 * lens);
          if (a < 0.015) continue;
          ctx.fillStyle = rgba(color, a);
          ctx.fillText(col.glyphs[g], col.x, y);
        }
      }

      if (p.on > 0.03 && !reduce) {
        const n = SOURCE.length;
        const r0 = Math.floor((p.y - REACH) / LH);
        const r1 = Math.ceil((p.y + REACH) / LH);
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, REACH);
        const codeColor = dark ? mix(ink, pal.mint, 0.4) : mix(pal.teal, ink, 0.25);
        grad.addColorStop(0, rgba(codeColor, p.on));
        grad.addColorStop(0.6, rgba(codeColor, 0.85 * p.on));
        grad.addColorStop(1, rgba(codeColor, 0));
        const cur = Math.round((p.y - LH / 2) / LH);
        const hl = ctx.createLinearGradient(p.x - REACH, 0, p.x + REACH, 0);
        hl.addColorStop(0, rgba(pal.teal, 0));
        hl.addColorStop(0.5, rgba(pal.teal, (dark ? 0.16 : 0.12) * p.on));
        hl.addColorStop(1, rgba(pal.teal, 0));
        ctx.fillStyle = hl;
        ctx.fillRect(p.x - REACH, cur * LH, REACH * 2, LH);
        ctx.textAlign = "left";
        ctx.font = `${dark ? 500 : 600} ${CODE_FS}px ${MONO}`;
        weightKey = "";
        ctx.fillStyle = grad;
        const x0 = Math.floor((p.x - REACH) / period) * period;
        for (let r = r0; r <= r1; r++) {
          const line = SOURCE[((r % n) + n) % n];
          if (!line) continue;
          const y = r * LH + LH / 2;
          for (let x = x0; x < p.x + REACH; x += period) ctx.fillText(line, x, y);
        }
        if (!touch && Math.floor(t * 2) % 2 === 0) {
          ctx.fillStyle = rgba(pal.teal, 0.95 * p.on);
          ctx.fillRect(p.x - 1, p.y - 9, 2, 18);
        }
        ctx.strokeStyle = rgba(pal.teal, 0.22 * p.on);
        ctx.setLineDash([3, 7]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, REACH * 0.92, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (liveLabels.length) {
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
        ctx.font = `${dark ? 500 : 700} 12px ${MONO}`;
        for (const l of liveLabels) {
          const age = nowS - l.t0;
          const a = Math.min(1, age * 6) * (1 - age / 1.7);
          const hx = Math.min(W - 230, Math.max(8, l.x - 20));
          ctx.fillStyle = rgba(pal.orange, a);
          ctx.fillText(l.text, hx, l.y - age * 42);
          ctx.fillStyle = rgba(pal.teal, a);
          ctx.fillText("✓", hx - 14, l.y - age * 42);
        }
      }
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    const mo = new MutationObserver(() => requestAnimationFrame(() => { readInk(); if (reduce) frame(performance.now(), true); }));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("click", onClick);
    document.documentElement.addEventListener("mouseleave", onLeave);
    if (!reduce) raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect(); mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("click", onClick);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [reduce]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none text-[var(--acit-text)] ${className}`} />;
}