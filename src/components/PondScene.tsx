"use client";
import { useEffect, useRef } from "react";

// The hero: a pagoda against the moon, mirrored in a lotus pond.
// The still part (sky, hills, pagoda) is painted once into an off-screen canvas;
// each frame copies it and redraws the water as shifted strips of the same picture.

const WATER = "#0b282f"; // must match --color-water so the pond flows into the page

type Ripple = { x: number; y: number; born: number; strength: number };

// Seeded random, so the stars and lanterns sit in the same places after a resize.
function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
}

function glow(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.replace(/[\d.]+\)$/, "0)"));
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

function hills(c: CanvasRenderingContext2D, w: number, base: number, height: number, color: string, seed: number) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, base);
  for (let x = 0; x <= w + 8; x += 8) {
    const u = x / Math.max(w, 700);
    const n = Math.sin(u * 7 + seed) * 0.5 + Math.sin(u * 17 + seed * 2.3) * 0.22 + Math.sin(u * 41 + seed * 5) * 0.06;
    c.lineTo(x, base - height * (0.6 + n * 0.6));
  }
  c.lineTo(w, base);
  c.fill();
}

/** Five tiers with the upturned eave tips of a Vietnamese pagoda roof. */
function pagoda(c: CanvasRenderingContext2D, cx: number, base: number, H: number) {
  const dark = "#14213a";
  const u = H / 100;
  let y = base;

  c.fillStyle = dark;
  c.fillRect(cx - 27 * u, y - 4 * u, 54 * u, 4 * u);
  y -= 4 * u;

  for (let i = 0; i < 5; i++) {
    const half = (19 - i * 2.6) * u;
    const wall = (9.5 - i * 0.7) * u;
    const eave = half + 9 * u;
    c.fillStyle = dark;
    c.fillRect(cx - half * 0.8, y - wall, half * 1.6, wall);

    // lit doorway and side windows
    const wy = y - wall * 0.8;
    glow(c, cx, wy + wall * 0.4, 8 * u, "rgba(255,196,120,0.35)");
    c.fillStyle = "#ffd08a";
    for (const dx of [-half * 0.48, 0, half * 0.48]) {
      const ww = (dx === 0 ? 3.2 : 1.6) * u;
      c.beginPath();
      c.roundRect(cx + dx - ww / 2, wy, ww, wall * (dx === 0 ? 0.8 : 0.55), [ww, ww, 0, 0]);
      c.fill();
    }
    y -= wall;

    c.fillStyle = dark;
    c.beginPath();
    c.moveTo(cx - eave, y - 3.6 * u);
    c.quadraticCurveTo(cx - half, y + 1.4 * u, cx, y + 0.4 * u);
    c.quadraticCurveTo(cx + half, y + 1.4 * u, cx + eave, y - 3.6 * u);
    c.quadraticCurveTo(cx + half * 0.95, y - 2.2 * u, cx + half * 0.62, y - 5.2 * u);
    c.lineTo(cx - half * 0.62, y - 5.2 * u);
    c.quadraticCurveTo(cx - half * 0.95, y - 2.2 * u, cx - eave, y - 3.6 * u);
    c.fill();
    y -= 5 * u;
  }

  // spire
  c.fillRect(cx - 0.6 * u, y - 13 * u, 1.2 * u, 13 * u);
  for (const [dy, r] of [[2, 2.6], [6, 1.9], [9.4, 1.3], [13, 1]]) {
    c.beginPath();
    c.arc(cx, y - dy * u, r * u, 0, Math.PI * 2);
    c.fill();
  }
}

function paintStill(c: CanvasRenderingContext2D, w: number, h: number, horizon: number, wide: boolean) {
  const sky = c.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, "#101d3a");
  sky.addColorStop(0.4, "#2f3a68");
  sky.addColorStop(0.7, "#7a628c");
  sky.addColorStop(0.9, "#d8969a");
  sky.addColorStop(1, "#f5c49c");
  c.fillStyle = sky;
  c.fillRect(0, 0, w, horizon);

  const rand = seeded(7);
  for (let i = 0; i < 110; i++) {
    const x = rand() * w;
    const y = rand() * horizon * 0.55;
    c.fillStyle = `rgba(246,241,231,${(1 - y / (horizon * 0.55)) * (0.25 + rand() * 0.6)})`;
    c.fillRect(x, y, rand() > 0.92 ? 2 : 1, 1.5);
  }

  const cx = w * (wide ? 0.72 : 0.5);
  const H = wide ? Math.min(horizon * 0.64, w * 0.34) : horizon * 0.34;
  const moonY = horizon - H * 0.72;
  const R = H * 0.36;
  glow(c, cx, moonY, R * 3.2, "rgba(255,226,190,0.4)");
  const moon = c.createLinearGradient(0, moonY - R, 0, moonY + R);
  moon.addColorStop(0, "#fdf6e6");
  moon.addColorStop(1, "#f7cfa6");
  c.fillStyle = moon;
  c.beginPath();
  c.arc(cx, moonY, R, 0, Math.PI * 2);
  c.fill();

  const mist = (y: number, a: number) => {
    const g = c.createLinearGradient(0, y - horizon * 0.09, 0, y);
    g.addColorStop(0, "rgba(246,196,172,0)");
    g.addColorStop(1, `rgba(246,196,172,${a})`);
    c.fillStyle = g;
    c.fillRect(0, y - horizon * 0.09, w, horizon * 0.09);
  };
  hills(c, w, horizon, horizon * 0.2, "#7d668f", 1.3);
  mist(horizon, 0.55);
  hills(c, w, horizon, horizon * 0.12, "#4f5078", 4.1);
  mist(horizon, 0.4);
  hills(c, w, horizon, horizon * 0.055, "#27385a", 2.2);

  // the island the pagoda stands on, with round banyan crowns
  c.fillStyle = "#14213a";
  c.beginPath();
  c.ellipse(cx, horizon + 2, H * 0.7, H * 0.055, 0, Math.PI, Math.PI * 2);
  c.fill();
  for (const [dx, r] of [[-0.56, 0.05], [-0.47, 0.08], [-0.37, 0.055], [0.38, 0.06], [0.48, 0.09], [0.59, 0.05]]) {
    c.beginPath();
    c.arc(cx + dx * H, horizon - r * H * 0.8, r * H, 0, Math.PI * 2);
    c.fill();
  }
  pagoda(c, cx, horizon - H * 0.035, H);
  c.fillStyle = WATER;
  c.fillRect(0, horizon, w, h - horizon);
}

export default function PondScene({ label }: { label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = document.createElement("canvas");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0, h = 0, dpr = 1, horizon = 0, frame = 0, visible = true;
    let ripples: Ripple[] = [];
    let nextDrop = 1500;

    const rand = seeded(23);
    const lanterns = Array.from({ length: 9 }, () => ({ x: rand(), y: rand(), size: 3 + rand() * 4, speed: 0.004 + rand() * 0.006, sway: rand() * 6 }));
    const pads = Array.from({ length: 16 }, (_, i) => {
      // keep the lilies to the two sides so the reflection stays clear
      const side = i % 2 ? rand() * 0.28 : 0.99 - rand() * 0.2;
      const depth = 0.2 + rand() * 0.75;
      return { x: side, depth, r: 10 + depth * 30, bloom: i % 4 < 2 && depth > 0.35, phase: rand() * 6 };
    }).sort((a, b) => a.depth - b.depth);

    function draw(time: number) {
      const t = time / 1000;
      const wide = w >= 768;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.drawImage(still, 0, 0, w, h);
      const depth = h - horizon;

      // water: mirrored strips of the still picture, shifted by two slow waves
      for (let y = 0; y < depth; y += 2) {
        const near = y / depth;
        const source = Math.max(0, horizon - y * 1.15 - 2);
        let shift = Math.sin(y * 0.21 - t * 1.3) * (0.6 + near * 3) + Math.sin(y * 0.057 + t * 0.7) * near * 5;
        for (const r of ripples) {
          const age = (time - r.born) / 1000;
          const d = Math.abs(Math.abs(horizon + y - r.y) * 3 - age * 90);
          if (d < 30) shift += Math.sin(d * 0.3) * 7 * r.strength * (1 - age / 3.5);
        }
        ctx.drawImage(still, 0, source * dpr, w * dpr, 2 * dpr, shift - 12, horizon + y, w + 24, 2.5);
      }
      const shade = ctx.createLinearGradient(0, horizon, 0, h);
      shade.addColorStop(0, "rgba(11,40,47,0.18)");
      shade.addColorStop(0.6, "rgba(11,40,47,0.72)");
      shade.addColorStop(1, WATER);
      ctx.fillStyle = shade;
      ctx.fillRect(0, horizon, w, depth + 1);

      // ripple rings
      ripples = ripples.filter((r) => time - r.born < 3500);
      for (const r of ripples) {
        const age = (time - r.born) / 1000;
        for (let k = 0; k < 3; k++) {
          const radius = (age - k * 0.35) * 55;
          if (radius <= 0) continue;
          ctx.strokeStyle = `rgba(253,236,214,${0.5 * r.strength * (1 - age / 3.5)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(r.x, r.y, radius, radius * 0.28, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // lotus pads and blooms
      for (const p of pads) {
        const x = p.x * w;
        const y = horizon + p.depth * depth * 0.82 + Math.sin(t * 0.8 + p.phase) * 1.5;
        const r = p.r * (wide ? 1 : 0.65);
        ctx.fillStyle = "#1d4a45";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.ellipse(x, y, r, r * 0.3, 0, p.phase, p.phase + Math.PI * 1.85);
        ctx.fill();
        if (!p.bloom) continue;
        for (const [angle, len, color] of [[-1.15, 0.75, "#d98a9c"], [1.15, 0.75, "#d98a9c"], [-0.6, 0.9, "#eba6b0"], [0.6, 0.9, "#eba6b0"], [0, 1, "#f8cbcb"]] as const) {
          ctx.save();
          ctx.translate(x, y - r * 0.08);
          ctx.rotate(angle);
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(-r * 0.24, -r * len * 0.45, 0, -r * len * 0.8);
          ctx.quadraticCurveTo(r * 0.24, -r * len * 0.45, 0, 0);
          ctx.fill();
          ctx.restore();
        }
      }

      // sky lanterns drifting up, with a faint echo on the water
      for (const l of lanterns) {
        const rise = (l.y + t * l.speed) % 1;
        const x = l.x * w + Math.sin(t * 0.3 + l.sway) * 14;
        const y = horizon * (0.95 - rise * 0.9);
        ctx.globalAlpha = Math.min(1, rise * 6, (1 - rise) * 4) * (wide ? 0.95 : 0.6);
        glow(ctx, x, y, l.size * 5, "rgba(255,180,100,0.45)");
        ctx.fillStyle = "#ffd598";
        ctx.beginPath();
        ctx.roundRect(x - l.size / 2, y - l.size * 0.7, l.size, l.size * 1.4, [l.size / 2, l.size / 2, 2, 2]);
        ctx.fill();
        const echo = horizon + (horizon - y) * 0.45;
        if (echo < h - 60) glow(ctx, x + Math.sin(t * 2 + l.sway) * 2, echo, l.size * 2.5, "rgba(255,190,120,0.3)");
        ctx.globalAlpha = 1;
      }
    }

    function loop(time: number) {
      if (time > nextDrop) {
        ripples.push({ x: w * (0.15 + Math.random() * 0.7), y: horizon + (h - horizon) * (0.2 + Math.random() * 0.5), born: time, strength: 0.45 });
        nextDrop = time + 2500 + Math.random() * 3000;
      }
      draw(time);
      frame = requestAnimationFrame(loop);
    }

    function play() {
      cancelAnimationFrame(frame);
      if (reduced.matches) { ripples = []; draw(0); }
      else if (visible) frame = requestAnimationFrame(loop);
    }

    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      horizon = Math.round(h * (w >= 768 ? 0.72 : 0.77));
      canvas.width = still.width = Math.round(w * dpr);
      canvas.height = still.height = Math.round(h * dpr);
      const c = still.getContext("2d")!;
      c.scale(dpr, dpr);
      paintStill(c, w, h, horizon, w >= 768);
      draw(reduced.matches ? 0 : performance.now());
    }

    let lastTouch = 0;
    function touch(e: PointerEvent) {
      const box = canvas.getBoundingClientRect();
      const y = e.clientY - box.top;
      if (reduced.matches || y < horizon || (e.type === "pointermove" && e.timeStamp - lastTouch < 260)) return;
      lastTouch = e.timeStamp;
      ripples.push({ x: e.clientX - box.left, y, born: performance.now(), strength: e.type === "pointerdown" ? 1 : 0.4 });
      if (ripples.length > 14) ripples.shift();
    }

    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const views = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; play(); });
    views.observe(canvas);
    canvas.addEventListener("pointerdown", touch);
    canvas.addEventListener("pointermove", touch);
    reduced.addEventListener("change", play);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      views.disconnect();
      canvas.removeEventListener("pointerdown", touch);
      canvas.removeEventListener("pointermove", touch);
      reduced.removeEventListener("change", play);
    };
  }, []);

  return <canvas ref={ref} role="img" aria-label={label} className="absolute inset-0 size-full" />;
}
