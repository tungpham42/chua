/* Draws everything that burns on the incense altar (Incense.tsx): sticks, ash, flames, embers, smoke and sparks.
   One canvas instead of many animated SVG nodes, which phones and tablets repaint slowly. No shadows or filters:
   soft light comes from a gradient painted once and stamped, which every mobile browser does cheaply. */

/** The scene's own units, shared with the burner's SVG viewBox. */
export const SCENE_W = 200;
export const SCENE_H = 264;

/* The three sticks fan out from one point inside the bowl: tilt (degrees) and height of the unburnt tip. */
const BASE = 212;
const STICKS = [
  { tilt: -14, top: 108 },
  { tilt: 0, top: 90 },
  { tilt: 14, top: 108 },
];
/* How much of each stick burns away, and the length at which its ash breaks off. */
const BURN_LENGTH = 54;
const ASH_LENGTH = 13;

const IGNITE_S = 1.4;
/** How long the smoke lingers after the sticks go out. */
export const FADE_S = 2.5;

const SPARKS = 14;

export type Scene = {
  /** Seconds since the offering; undefined while unlit. */
  elapsed?: number;
  /** How far through the burn, 0 to 1. */
  burnt: number;
  /** 1 while burning, falling to 0 as the last smoke clears. */
  strength: number;
  /** A clock in seconds that drives the movement. */
  time: number;
  /** "Reduce motion": no sparks, flames or falling ash, only slow smoke. */
  calm: boolean;
};

/** A soft round light, painted once. */
function glowSprite(inner: string, outer: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const fill = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  fill.addColorStop(0, inner);
  fill.addColorStop(1, outer);
  g.fillStyle = fill;
  g.fillRect(0, 0, 64, 64);
  return c;
}

export function createPainter(ctx: CanvasRenderingContext2D) {
  const ember = glowSprite("rgba(255,210,122,1)", "rgba(255,90,31,0)");
  const haze = glowSprite("rgba(255,243,220,0.55)", "rgba(255,243,220,0)");

  const stamp = (
    sprite: HTMLCanvasElement,
    x: number,
    y: number,
    r: number,
    alpha: number,
  ) => {
    ctx.globalAlpha = alpha;
    ctx.drawImage(sprite, x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 1;
  };

  const line = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    width: number,
  ) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  /** A ribbon of smoke that widens and sways more the higher it climbs, with puffs breaking from it. */
  function smoke(x: number, y: number, i: number, s: Scene) {
    const age = s.elapsed ?? 0;
    const height = Math.min(y - 4, 100) * Math.min(1, 0.15 + age / 3);
    const t = s.calm ? 0 : s.time;
    const breath = s.calm ? 0.75 + 0.25 * Math.sin(s.time + i * 2) : 1;
    const at = (k: number, strand: number): [number, number] => [
      x +
        Math.sin(k * 7 - t * 1.7 + i * 2.1 + strand * 1.9) * 9 * k +
        Math.sin(k * 3 - t * 0.6 + i) * 7 * k * k,
      y - 3 - height * k,
    ];
    const fade = ctx.createLinearGradient(0, y, 0, y - height - 3);
    fade.addColorStop(0, "rgba(255,243,220,0)");
    fade.addColorStop(0.15, "rgba(255,243,220,0.9)");
    fade.addColorStop(1, "rgba(255,243,220,0)");
    ctx.strokeStyle = fade;
    for (const [strand, width, alpha] of [
      [0, 7, 0.14],
      [0, 1.8, 0.7],
      [1, 1, 0.4],
    ]) {
      ctx.globalAlpha = alpha * s.strength * breath;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(...at(0, strand));
      for (let n = 1; n <= 28; n++) ctx.lineTo(...at(n / 28, strand));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (s.calm) return;
    for (let n = 0; n < 3; n++) {
      const k = (s.time * 0.17 + n / 3 + i * 0.13) % 1;
      const [px, py] = at(0.35 + k * 0.65, 0);
      stamp(haze, px, py, 5 + k * 16, Math.sin(k * Math.PI) * 0.5 * s.strength);
    }
  }

  function flame(x: number, y: number, i: number, s: Scene) {
    const age = s.elapsed!;
    const size = Math.sin((age / IGNITE_S) * Math.PI);
    const h = 17 * size * (1 + 0.15 * Math.sin(s.time * 23 + i * 3));
    const lean = Math.sin(s.time * 11 + i) * 2;
    stamp(ember, x, y - h / 2, 8 + h, size * 0.8);
    for (const [scale, color] of [
      [1, "#ff8a2b"],
      [0.55, "#fff1b8"],
    ] as const) {
      const w = 4.2 * size * scale;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - w, y);
      ctx.quadraticCurveTo(x - w, y - h * scale * 0.5, x + lean, y - h * scale);
      ctx.quadraticCurveTo(x + w, y - h * scale * 0.5, x + w, y);
      ctx.quadraticCurveTo(x, y + w, x - w, y);
      ctx.fill();
    }
  }

  function stick(tilt: number, top: number, i: number, s: Scene) {
    const lit = s.elapsed !== undefined;
    const rad = (tilt * Math.PI) / 180;
    /* A point of the stick, given the height it would have when standing straight. */
    const at = (y: number): [number, number] => [
      100 + (BASE - y) * Math.sin(rad),
      BASE - (BASE - y) * Math.cos(rad),
    ];
    const burnt = BURN_LENGTH * s.burnt;
    const tip = top + burnt;
    const [x, y] = at(tip);

    ctx.lineCap = "round";
    line(...at(BASE), x, y, "#d9a55c", 3.4);
    line(...at(BASE), ...at((BASE + tip) / 2), "#a8322a", 3.4);

    if (!lit) {
      ctx.fillStyle = "#8a6a48";
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    const ash = burnt % ASH_LENGTH;
    if (ash > 0.3) {
      ctx.lineCap = "butt";
      line(x, y, ...at(tip - ash), "#b9b0a4", 3);
    }
    /* The piece of ash that just broke off tumbles into the bowl. */
    const broken = Math.floor(burnt / ASH_LENGTH);
    if (!s.calm && broken > 0) {
      const since = (ash / BURN_LENGTH) * 60;
      if (since < 0.9) {
        const [ax, ay] = at(tip - ASH_LENGTH / 2);
        const fx = ax + (tilt < 0 ? -14 : 14) * since;
        const fy = ay + 110 * since * since;
        ctx.lineCap = "round";
        ctx.globalAlpha = 1 - since / 0.9;
        const spin = since * 6 + i;
        const dx = Math.cos(spin) * 4;
        const dy = Math.sin(spin) * 4;
        line(fx - dx, fy - dy, fx + dx, fy + dy, "#b9b0a4", 3);
        ctx.globalAlpha = 1;
      }
    }

    const pulse = s.calm ? 0.8 : 0.75 + 0.25 * Math.sin(s.time * 4.5 + i * 2.3);
    stamp(ember, x, y, 8 + 5 * pulse, pulse * s.strength);
    ctx.fillStyle = "#ff7a2f";
    ctx.beginPath();
    ctx.arc(x, y, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff1b8";
    ctx.globalAlpha = pulse * s.strength;
    ctx.beginPath();
    ctx.arc(x, y, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    smoke(x, y - (ash > 0.3 ? ash * Math.cos(rad) : 0), i, s);
    if (!s.calm && s.elapsed! < IGNITE_S) flame(x, y, i, s);
  }

  /** Gold sparks drifting up around the burner. */
  function sparks(s: Scene) {
    for (let n = 0; n < SPARKS; n++) {
      /* Spread by the golden ratio, so that they never bunch together. */
      const seed = (n * 0.618) % 1;
      const k = (s.time / (3.5 + seed * 2.5) + seed * 7) % 1;
      const x = 34 + ((n * 0.755) % 1) * 132 + Math.sin(k * 6 + n) * 5;
      const y = 196 - k * (70 + seed * 80);
      const alpha = Math.sin(k * Math.PI) * s.strength;
      stamp(ember, x, y, 3 + seed * 2.5, alpha);
    }
  }

  return function paint(s: Scene) {
    const { width, height } = ctx.canvas;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.setTransform(width / SCENE_W, 0, 0, height / SCENE_H, 0, 0);
    ctx.lineJoin = "round";
    STICKS.forEach(({ tilt, top }, i) => stick(tilt, top, i, s));
    if (s.elapsed !== undefined && !s.calm) sparks(s);
  };
}
