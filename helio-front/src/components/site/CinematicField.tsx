import { useEffect, useRef, type MutableRefObject } from "react";

type Particle = {
  x: number;
  y: number;
  z: number;
  tx: number;
  ty: number;
  tz: number;
  size: number;
  warm: boolean;
  a: number;
  seed: number;
  kind: number;
};

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}
function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
function smooth(t: number) {
  return t * t * (3 - 2 * t);
}
function range(p: number, a: number, b: number) {
  return clamp01((p - a) / Math.max(0.0001, b - a));
}

export function CinematicField({
  progress = 0,
  progressRef: externalProgressRef,
  className,
  intensity = 1,
}: {
  progress?: number;
  progressRef?: MutableRefObject<number>;
  className?: string;
  intensity?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(progress);
  progressRef.current = externalProgressRef ? externalProgressRef.current : progress;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const baseCount = window.innerWidth < 768 ? 700 : 1400;
    const count = Math.floor(baseCount * intensity);

    const rand = (i: number) => {
      const x = Math.sin(i * 127.1 + 311.7) * 43758.5453123;
      return x - Math.floor(x);
    };

    const particles: Particle[] = Array.from({ length: count }, (_, i) => {
      const r = rand(i);
      return {
        x: (rand(i + 1) - 0.5) * 2.2,
        y: (rand(i + 2) - 0.5) * 2.2,
        z: (rand(i + 3) - 0.5) * 2.2,
        tx: 0,
        ty: 0,
        tz: 0,
        size: 0.4 + rand(i + 4) * 2.2,
        warm: r < 0.48,
        a: 0.2 + rand(i + 5) * 0.8,
        seed: rand(i + 6) * Math.PI * 2,
        kind: i % 5,
      };
    });

    const stars = Array.from({ length: 320 }, (_, i) => ({
      x: rand(i + 1000),
      y: rand(i + 2000),
      z: rand(i + 2500),
      s: 0.3 + rand(i + 3000) * 1.8,
      t: rand(i + 4000) * Math.PI * 2,
      b: rand(i + 5000) < 0.18,
    }));

    // abstract human/signal silhouette in normalized space
    const figure: { x: number; y: number; z: number }[] = [];
    const ring = (cx: number, cy: number, rx: number, ry: number, n: number, z = 0) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        figure.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, z });
      }
    };
    ring(0, -0.48, 0.13, 0.16, 80, 0.05); // head
    ring(0, -0.05, 0.26, 0.32, 120, 0); // torso
    ring(-0.34, -0.12, 0.09, 0.18, 50, -0.05);
    ring(0.34, -0.12, 0.09, 0.18, 50, -0.05);
    for (let i = 0; i < 140; i++) {
      const a = -Math.PI + (i / 139) * Math.PI;
      figure.push({ x: Math.cos(a) * 0.42, y: -0.15 + Math.sin(a) * 0.22, z: Math.sin(i) * 0.08 });
    }
    for (let i = 0; i < 120; i++) {
      figure.push({
        x: (rand(i + 7000) - 0.5) * 0.35,
        y: 0.22 + rand(i + 8001) * 0.55,
        z: (rand(i + 8002) - 0.5) * 0.15,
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
    let tmx = 0;
    let tmy = 0;
    const onMove = (e: PointerEvent) => {
      tmx = (e.clientX / window.innerWidth - 0.5) * 2;
      tmy = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const onLeave = () => {
      tmx = 0;
      tmy = 0;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerleave", onLeave);

    let raf = 0;
    let t = 0;

    const drawNebula = (cx: number, cy: number, S: number, p: number, time: number) => {
      const space = smooth(range(p, 0.45, 0.58)) * (1 - smooth(range(p, 0.72, 0.82))) + 0.12;
      const g1 = ctx.createRadialGradient(cx - S * 0.4, cy + S * 0.1, 0, cx - S * 0.2, cy, S * 1.1);
      g1.addColorStop(0, `rgba(80, 120, 255, ${0.06 * space})`);
      g1.addColorStop(0.5, `rgba(120, 80, 255, ${0.03 * space})`);
      g1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);
      const g2 = ctx.createRadialGradient(cx + S * 0.5, cy - S * 0.1, 0, cx + S * 0.3, cy, S);
      g2.addColorStop(0, `rgba(255, 120, 70, ${0.05 * space})`);
      g2.addColorStop(0.6, `rgba(255, 80, 120, ${0.02 * space})`);
      g2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);
      // subtle sweep
      const sweep = (Math.sin(time * 0.15) * 0.5 + 0.5) * w;
      const sg = ctx.createLinearGradient(sweep - 300, 0, sweep + 300, 0);
      sg.addColorStop(0, "rgba(0,0,0,0)");
      sg.addColorStop(0.5, `rgba(120,170,255,${0.02 * space})`);
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, w, h);
    };

    const drawOrb = (cx: number, cy: number, S: number, time: number, strength: number) => {
      if (strength <= 0.01) return;
      const pulse = 1 + Math.sin(time * 1.4) * 0.06 + Math.sin(time * 2.3) * 0.03;
      const r = S * 0.62 * pulse;
      ctx.save();
      ctx.globalCompositeOperation = "screen";

      const aura = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 1.35);
      aura.addColorStop(0, `rgba(255,245,225,${0.18 * strength})`);
      aura.addColorStop(0.18, `rgba(255,140,70,${0.28 * strength})`);
      aura.addColorStop(0.42, `rgba(255,90,120,${0.16 * strength})`);
      aura.addColorStop(0.62, `rgba(90,150,255,${0.22 * strength})`);
      aura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.35, 0, Math.PI * 2);
      ctx.fill();

      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 0.45);
      core.addColorStop(0, `rgba(255,255,245,${0.35 * strength})`);
      core.addColorStop(0.4, `rgba(255,190,120,${0.18 * strength})`);
      core.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.45, 0, Math.PI * 2);
      ctx.fill();

      // rings
      for (let i = 0; i < 3; i++) {
        const rr = r * (0.58 + i * 0.12);
        ctx.lineWidth = 1.2 + i * 0.4;
        ctx.strokeStyle =
          i % 2 === 0
            ? `rgba(255,150,90,${(0.22 - i * 0.05) * strength})`
            : `rgba(100,185,255,${(0.2 - i * 0.05) * strength})`;
        ctx.beginPath();
        ctx.arc(
          cx,
          cy,
          rr,
          time * (0.35 + i * 0.12) + i,
          time * (0.35 + i * 0.12) + i + Math.PI * (1.3 + i * 0.2),
        );
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(
          cx,
          cy,
          rr * 1.03,
          -time * (0.22 + i * 0.1),
          -time * (0.22 + i * 0.1) + Math.PI * 1.1,
        );
        ctx.stroke();
      }

      // orbiting sparks
      for (let i = 0; i < 36; i++) {
        const a = time * (0.5 + (i % 3) * 0.15) + (i / 36) * Math.PI * 2;
        const rr = r * (0.55 + (i % 5) * 0.07);
        const px = cx + Math.cos(a) * rr * (1 + Math.sin(time + i) * 0.03);
        const py = cy + Math.sin(a) * rr * 0.92;
        const warm = i % 2 === 0;
        ctx.fillStyle = warm
          ? `rgba(255,170,100,${0.55 * strength})`
          : `rgba(130,210,255,${0.55 * strength})`;
        ctx.beginPath();
        ctx.arc(px, py, 1.2 + (i % 3) * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawFunnel = (cx: number, cy: number, S: number, time: number, strength: number) => {
      if (strength <= 0.01) return;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const top = cy - S * 0.95;
      const bot = cy + S * 0.75;
      for (let i = 0; i < 18; i++) {
        const t0 = i / 18;
        const ang = time * 1.1 + t0 * Math.PI * 6;
        const xTop = cx + Math.cos(ang) * S * 0.85;
        const xBot = cx + Math.cos(ang * 0.6) * S * 0.08;
        const warm = i % 2 === 0;
        ctx.strokeStyle = warm
          ? `rgba(255,130,80,${0.18 * strength})`
          : `rgba(90,180,255,${0.18 * strength})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(xTop, top);
        ctx.quadraticCurveTo(cx + Math.cos(ang) * S * 0.35, cy - S * 0.1, xBot, bot);
        ctx.stroke();
      }
      // convergence core at bottom of funnel
      const cg = ctx.createRadialGradient(cx, bot - S * 0.05, 0, cx, bot - S * 0.05, S * 0.35);
      cg.addColorStop(0, `rgba(255,240,220,${0.25 * strength})`);
      cg.addColorStop(0.3, `rgba(255,150,90,${0.18 * strength})`);
      cg.addColorStop(0.7, `rgba(100,170,255,${0.12 * strength})`);
      cg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, bot - S * 0.05, S * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawWave = (cx: number, cy: number, S: number, p: number, time: number) => {
      const waveMix = smooth(range(p, 0.62, 0.74)) * (1 - smooth(range(p, 0.9, 1)));
      if (waveMix <= 0.01) return;
      const baseY = cy + S * 0.62;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let layer = 0; layer < 4; layer++) {
        const amp = (22 + layer * 12) * (0.7 + waveMix * 0.6);
        const freq = 0.007 + layer * 0.0025;
        const speed = time * (0.45 + layer * 0.18) * (layer % 2 ? -1 : 1);
        const yOff = layer * 10;
        ctx.beginPath();
        for (let x = -40; x <= w + 40; x += 6) {
          const y =
            baseY +
            yOff +
            Math.sin(x * freq + speed + layer) * amp +
            Math.sin(x * freq * 1.8 - speed * 1.4) * amp * 0.4 +
            Math.sin(x * freq * 0.5 + speed * 0.6) * amp * 0.25;
          if (x === -40) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.lineTo(w + 40, h + 40);
        ctx.lineTo(-40, h + 40);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, baseY - 80, 0, h);
        if (layer === 0) {
          grad.addColorStop(0, `rgba(255,140,80,${0.18 * waveMix})`);
          grad.addColorStop(0.4, `rgba(255,100,120,${0.08 * waveMix})`);
        } else if (layer === 1) {
          grad.addColorStop(0, `rgba(80,190,255,${0.18 * waveMix})`);
          grad.addColorStop(0.5, `rgba(120,140,255,${0.08 * waveMix})`);
        } else if (layer === 2) {
          grad.addColorStop(0, `rgba(255,160,100,${0.1 * waveMix})`);
          grad.addColorStop(0.5, `rgba(100,200,255,${0.1 * waveMix})`);
        } else {
          grad.addColorStop(0, `rgba(140,170,255,${0.08 * waveMix})`);
        }
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.fill();
      }
      // glowing edge lines
      for (let l = 0; l < 2; l++) {
        ctx.beginPath();
        for (let x = -40; x <= w + 40; x += 6) {
          const y =
            baseY +
            l * 14 +
            Math.sin(x * 0.008 + time * 0.7 + l) * 26 +
            Math.sin(x * 0.018 - time) * 10;
          if (x === -40) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle =
          l === 0 ? `rgba(255,170,110,${0.22 * waveMix})` : `rgba(120,210,255,${0.2 * waveMix})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      // flowing particles
      for (let i = 0; i < 140; i++) {
        const px = ((i * 53 + time * 55) % (w + 60)) - 30;
        const py =
          baseY +
          6 +
          Math.sin(px * 0.01 + time * 1.1 + i) * 28 +
          Math.sin(px * 0.022 - time * 0.8) * 12;
        const warm = i % 2 === 0;
        const alpha = (0.15 + (i % 5) * 0.05) * waveMix;
        ctx.fillStyle = warm ? `rgba(255,170,110,${alpha})` : `rgba(130,215,255,${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, 0.8 + (i % 4) * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const frame = () => {
      t += 0.016;
      const p = clamp01(externalProgressRef ? externalProgressRef.current : progressRef.current);
      mx += (tmx - mx) * 0.045;
      my += (tmy - my) * 0.045;

      // tuned to page sections: hero/orb, interaction/figure, convergence/funnel, space, wave/ask, pillars/core+calm
      const orbPhase = 1 - smooth(range(p, 0.1, 0.22));
      const figurePhase = smooth(range(p, 0.1, 0.2)) * (1 - smooth(range(p, 0.32, 0.42)));
      const funnelPhase = smooth(range(p, 0.28, 0.38)) * (1 - smooth(range(p, 0.5, 0.58)));
      const spacePhase = smooth(range(p, 0.46, 0.56)) * (1 - smooth(range(p, 0.66, 0.74)));
      const wavePhase = smooth(range(p, 0.62, 0.72)) * (1 - smooth(range(p, 0.86, 0.94)));
      const convergePhase = smooth(range(p, 0.78, 0.92));
      const calm = smooth(range(p, 0.9, 1));

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#02030a";
      ctx.fillRect(0, 0, w, h);

      const cx = w * (0.5 + mx * 0.03);
      const heroCy = h * (0.46 + my * 0.02);
      const midCy = h * (0.5 + my * 0.015);
      const S = Math.min(w, h) * 0.44;

      drawNebula(cx, midCy, S, p, t);

      // starfield
      const starVis = 0.22 + spacePhase * 0.85 + (1 - orbPhase) * 0.12 - calm * 0.15;
      ctx.save();
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i]!;
        const tw = 0.45 + 0.55 * Math.sin(t * (0.8 + s.t) + s.t * 7);
        const driftX = (s.x + t * 0.0025 * (0.3 + spacePhase * 1.2) + mx * 0.01) % 1;
        const driftY = (s.y + t * 0.0012 + my * 0.006) % 1;
        const x = ((driftX + 1) % 1) * w;
        const y = ((driftY + 1) % 1) * h;
        const a = clamp01((0.06 + tw * 0.5) * starVis * (0.5 + s.z));
        ctx.globalAlpha = a;
        ctx.fillStyle = s.b ? "rgba(150,210,255,1)" : "rgba(255,248,235,1)";
        ctx.beginPath();
        ctx.arc(x, y, s.s * (0.5 + tw * 0.5), 0, Math.PI * 2);
        ctx.fill();
        if (s.b && tw > 0.85) {
          ctx.globalAlpha = a * 0.25;
          ctx.beginPath();
          ctx.arc(x, y, s.s * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      drawOrb(cx, heroCy, S, t, orbPhase * (1 - spacePhase * 0.3));
      drawFunnel(cx, midCy, S, t, funnelPhase);
      drawWave(cx, midCy, S, p, t);

      // particle field
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const cy = lerp(heroCy, midCy, smooth(range(p, 0.15, 0.4)));
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i]!;
        const ang = pt.seed + t * (0.18 + pt.kind * 0.04);
        const rad = 0.12 + (i % 120) / 220;

        // base orbital/energy
        let tx = Math.cos(ang * 1.1) * rad * 1.2;
        let ty = Math.sin(ang) * rad;
        let tz = Math.sin(ang * 1.4 + pt.seed) * rad;

        // figure
        if (figurePhase > 0.01) {
          const fp = figure[i % figure.length]!;
          tx = lerp(tx, fp.x * 0.95 + Math.cos(t * 0.8 + pt.seed) * 0.025, figurePhase);
          ty = lerp(ty, fp.y * 0.95 + Math.sin(t + pt.seed) * 0.025, figurePhase);
          tz = lerp(tz, fp.z + Math.sin(t * 0.5 + i) * 0.05, figurePhase * 0.8);
        }
        // funnel
        if (funnelPhase > 0.01) {
          const stream = i % 14;
          const spin = t * 1.3 + stream * 0.45 + (i % 3) * 0.2;
          const yy = lerp(-1.0, 0.9, (i % 160) / 159);
          const fr = lerp(0.95, 0.04, smooth((yy + 1) / 1.9)) * (0.75 + 0.25 * Math.sin(i * 0.7));
          tx = lerp(tx, Math.cos(spin) * fr, funnelPhase);
          ty = lerp(ty, yy, funnelPhase);
          tz = lerp(tz, Math.sin(spin) * fr, funnelPhase);
        }
        // space
        if (spacePhase > 0.01) {
          const sx = (rand(i + 9000) - 0.5) * 2.4;
          const sy = (rand(i + 9100) - 0.5) * 1.8;
          const sz = (rand(i + 9200) - 0.5) * 2.0;
          tx = lerp(tx, sx + Math.sin(t * 0.18 + pt.seed) * 0.04, spacePhase);
          ty = lerp(ty, sy + Math.cos(t * 0.14 + pt.seed) * 0.03, spacePhase);
          tz = lerp(tz, sz, spacePhase);
        }
        // wave flow band
        if (wavePhase > 0.01) {
          const wx = (rand(i + 9300) - 0.5) * 2.6;
          const wy =
            0.45 + Math.sin(wx * 2.2 + t * 0.8 + pt.seed) * 0.12 + (rand(i + 9400) - 0.5) * 0.25;
          tx = lerp(tx, wx, wavePhase);
          ty = lerp(ty, wy, wavePhase);
          tz = lerp(tz, (rand(i + 9500) - 0.5) * 0.8, wavePhase);
        }
        // converge/core
        if (convergePhase > 0.01) {
          const pull = convergePhase * (0.35 + (i % 10) / 18);
          const coreR = 0.03 + (i % 20) * 0.004;
          tx = lerp(tx, Math.cos(ang * 2.2) * coreR, pull);
          ty = lerp(ty, Math.sin(ang * 2.2) * coreR * 0.7, pull);
          tz = lerp(tz, Math.sin(ang) * coreR, pull);
        }

        const ease = reduce ? 1 : 0.028 + pt.kind * 0.004;
        pt.x += (tx - pt.x) * ease;
        pt.y += (ty - pt.y) * ease;
        pt.z += (tz - pt.z) * ease;

        const rot = t * 0.07 + mx * 0.18 + p * 0.35;
        const tilt = -0.18 + my * 0.08;
        const rx = pt.x * Math.cos(rot) - pt.z * Math.sin(rot);
        const rz = pt.x * Math.sin(rot) + pt.z * Math.cos(rot);
        const ry = pt.y * Math.cos(tilt) - rz * Math.sin(tilt);
        const rz2 = pt.y * Math.sin(tilt) + rz * Math.cos(tilt);

        const persp = 2.7 / (2.7 + rz2);
        const x = cx + rx * S * persp;
        const y = cy + ry * S * persp;
        if (x < -40 || x > w + 40 || y < -40 || y > h + 40) continue;

        const depth = clamp01((rz2 + 1.5) / 3);
        let alpha = (0.05 + depth * 0.55) * pt.a;
        if (orbPhase > 0.2) alpha += orbPhase * 0.08 * (1 - Math.abs(pt.y));
        if (figurePhase > 0.15 && i % 3 !== 0) alpha += figurePhase * 0.1;
        if (funnelPhase > 0.15) alpha += funnelPhase * 0.09;
        if (wavePhase > 0.2) alpha += wavePhase * 0.06;
        if (calm > 0.5) alpha *= 1 - calm * 0.25;
        alpha = clamp01(alpha);

        const r = pt.size * persp * (0.42 + depth * 0.95 + orbPhase * 0.25);
        const warm = pt.warm;
        const rr = warm ? 255 : 90 + Math.floor(depth * 50);
        const gg = warm ? 125 + Math.floor(depth * 80) : 175 + Math.floor(depth * 55);
        const bb = warm ? 70 + Math.floor(depth * 30) : 255;
        ctx.fillStyle = `rgba(${rr},${gg},${bb},${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, Math.max(0.2, r), 0, Math.PI * 2);
        ctx.fill();

        if (alpha > 0.22 && (i % 9 === 0 || (convergePhase > 0.4 && i % 13 === 0))) {
          ctx.fillStyle = `rgba(${rr},${gg},${bb},${alpha * 0.16})`;
          ctx.beginPath();
          ctx.arc(x, y, r * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // strong core highlight for orb/convergence
      const coreStrength = Math.max(orbPhase * 0.85, convergePhase * 0.9);
      if (coreStrength > 0.02) {
        const coreCy = lerp(heroCy, midCy, convergePhase);
        const cg = ctx.createRadialGradient(
          cx,
          coreCy,
          0,
          cx,
          coreCy,
          S * (0.55 + coreStrength * 0.25),
        );
        cg.addColorStop(0, `rgba(255,250,240,${0.22 * coreStrength})`);
        cg.addColorStop(0.18, `rgba(255,150,90,${0.16 * coreStrength})`);
        cg.addColorStop(0.45, `rgba(100,170,255,${0.12 * coreStrength})`);
        cg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = cg;
        ctx.fillRect(0, 0, w, h);
      }

      // vignette
      const vg = ctx.createRadialGradient(
        cx,
        h * 0.45,
        Math.min(w, h) * 0.15,
        cx,
        h * 0.5,
        Math.max(w, h) * 0.75,
      );
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, "rgba(0,0,0,0.55)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);

      if (!reduce) raf = requestAnimationFrame(frame);
    };

    frame();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [intensity, externalProgressRef]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
