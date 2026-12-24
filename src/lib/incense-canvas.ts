/* Draws what burns on the incense altar (Incense.tsx): sticks, ash, flames and embers. The smoke has its own
   canvas (incense-smoke.ts). One canvas instead of many animated SVG nodes, which phones and tablets repaint slowly. No shadows or filters:
   soft light comes from a gradient painted once and stamped, which every mobile browser does cheaply. */

/** The scene's own units, shared with the burner's SVG viewBox. Above 0 is the headroom the smoke climbs into. */
export const SCENE_W = 200;
export const SCENE_TOP = -76;
export const SCENE_H = 340;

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

/** Where stick i's ember is once `burnt` (0 to 1) of the burn has passed. */
export function emberAt(i: number, burnt: number): [number, number] {
  const { tilt, top } = STICKS[i];
  const rad = (tilt * Math.PI) / 180;
  const up = BASE - top - BURN_LENGTH * burnt;
  return [100 + up * Math.sin(rad), BASE - up * Math.cos(rad)];
}
export const STICK_COUNT = STICKS.length;

export type Scene = {
  /** Seconds since the offering; undefined while unlit. */
  elapsed?: number;
  /** How far through the burn, 0 to 1. */
  burnt: number;
  /** 1 while burning, falling to 0 as the last smoke clears. */
  strength: number;
  /** A clock in seconds that drives the movement. */
  time: number;
  /** "Reduce motion": no flames or falling ash. */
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
      /* Flecks of darker ash. */
      for (let d = 1.5; d < ash; d += 3) line(...at(tip - d), ...at(tip - d - 0.8), "#756c63", 2.6);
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
    if (!s.calm && s.elapsed! < IGNITE_S) flame(x, y, i, s);
  }

  return function paint(s: Scene) {
    const { width, height } = ctx.canvas;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const sy = height / SCENE_H;
    ctx.setTransform(width / SCENE_W, 0, 0, sy, 0, -SCENE_TOP * sy);
    ctx.lineJoin = "round";
    STICKS.forEach(({ tilt, top }, i) => stick(tilt, top, i, s));
  };
}
