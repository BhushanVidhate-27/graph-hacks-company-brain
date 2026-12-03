import { useEffect, useRef } from "react";

type Point = { x: number; y: number; z: number; size: number; tone: number };

function readVar(name: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

/**
 * Dense rotating dot sphere rendered on canvas.
 */
export function BrainCanvas({
  count = 3800,
  className,
  scale = 0.34,
}: {
  count?: number;
  className?: string;
  scale?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const solar = readVar("--solar", "oklch(0.83 0.14 72)");
    const soft = readVar("--solar-soft", "oklch(0.93 0.07 85)");
    const white = readVar("--foreground", "oklch(0.97 0 0)");

    // Fibonacci sphere distribution for even, dense dots
    const points: Point[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / Math.max(1, count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const jitter = 0.985 + Math.random() * 0.03;
      points.push({
        x: Math.cos(theta) * r * jitter,
        y: y * jitter,
        z: Math.sin(theta) * r * jitter,
        size: 0.45 + Math.random() * 0.75,
        tone: Math.random(),
      });
    }

    let w = 0;
    let h = 0;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;
    let px = -9999;
    let py = -9999;
    let tpx = -9999;
    let tpy = -9999;

    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 0.45;
      ty = (e.clientY / window.innerHeight - 0.5) * 0.3;
      const rect = canvas.getBoundingClientRect();
      tpx = e.clientX - rect.left;
      tpy = e.clientY - rect.top;
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      tpx = -9999;
      tpy = -9999;
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerleave", onLeave);

    let raf = 0;
    let last = performance.now();
    let angle = 0;
    const projected = points.map(() => ({ x: 0, y: 0, z: 0, s: 1 }));

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!reduce) angle += dt * (0.045 + Math.abs(tx) * 0.02);
      mx += (tx * 0.35 - mx) * 0.04;
      my += (ty * 0.35 - my) * 0.04;
      px += (tpx - px) * 0.12;
      py += (tpy - py) * 0.12;

      const R = Math.min(w, h) * (w < 640 ? scale * 1.15 : scale);
      const cx = w / 2;
      const cy = h * 0.5;
      const ay = angle + mx;
      const ax = -0.35 + my;
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);
      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);

      for (let i = 0; i < points.length; i++) {
        const p = points[i]!;
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y1 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;
        const s = 2.8 / (2.8 + z2);
        const o = projected[i]!;
        o.x = cx + x1 * R * s;
        o.y = cy + y1 * R * s;
        o.z = z2;
        o.s = s;
      }

      ctx.clearRect(0, 0, w, h);

      // Soft ambient glow behind the sphere
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.25);
      glow.addColorStop(0, "oklch(0.83 0.14 72 / 0.16)");
      glow.addColorStop(0.45, "oklch(0.93 0.07 85 / 0.06)");
      glow.addColorStop(1, "oklch(0 0 0 / 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Draw back-to-front for better depth feel
      const order = projected.map((p, i) => ({ i, z: p.z })).sort((a, b) => a.z - b.z);
      const influenceR = R * 0.26;
      for (const { i } of order) {
        const point = points[i]!;
        const p = projected[i]!;
        const depth = (p.z + 1) / 2; // 0 back, 1 front
        let alpha = 0.08 + depth * 0.72;
        let radius = point.size * p.s * (0.45 + depth * 0.8);
        let drawX = p.x;
        let drawY = p.y;

        if (px > -1000) {
          const dx = p.x - px;
          const dy = p.y - py;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < influenceR && dist > 0.001) {
            const inf = 1 - dist / influenceR;
            const force = inf * inf * (10 + depth * 14);
            drawX += (dx / dist) * force;
            drawY += (dy / dist) * force;
            alpha += inf * 0.08 * (0.4 + depth * 0.6);
            radius += inf * 0.2 * p.s;
          }
        }

        ctx.globalAlpha = Math.min(1, alpha);
        ctx.fillStyle =
          depth > 0.72 ? (point.tone > 0.55 ? solar : soft) : point.tone > 0.75 ? soft : white;
        ctx.beginPath();
        ctx.arc(drawX, drawY, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [count, scale]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
