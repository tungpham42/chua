/* Incense smoke as it behaves in still air: a thin bluish thread that rises straight from the ember, begins to
   waver, rolls into curls and spreads into a veil. Each thread is a line of particles carried by a swirling air
   current and drawn as one soft ribbon on the graphics chip, a few hundred vertices per stick. */

/** Seconds a particle of smoke stays visible. */
const LIFE_S = 5;
/** How long the smoke lingers after the sticks go out. */
export const FADE_S = LIFE_S;
const STEP_S = 1 / 30;
const COUNT = Math.ceil(LIFE_S / STEP_S) + 2;
/* Numbers per vertex: x, y, across, age, birth, opacity. */
const STRIDE = 6;

type View = { x: number; y: number; width: number; height: number };
export type SmokeOptions = {
  /** The part of the scene that the canvas shows, in the scene's units. */
  view: View;
  /** Where stick i's ember is, `t` seconds after it was lit. */
  source: (i: number, t: number) => readonly [number, number];
  sticks: number;
  /** Where the smoke is seen against a light background, where only a greyer, thicker smoke shows. */
  onLight?: boolean;
};

/* ---------- the air ---------- */

const hash = (x: number, y: number) => {
  const h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  return (Math.imul(h ^ (h >>> 13), 1274126177) >>> 0) / 4294967295;
};
const ease = (k: number) => k * k * (3 - 2 * k);
const smoothstep = (a: number, b: number, v: number) =>
  ease(Math.min(1, Math.max(0, (v - a) / (b - a))));
function noise(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const u = ease(x - ix);
  const v = ease(y - iy);
  const top = hash(ix, iy) + (hash(ix + 1, iy) - hash(ix, iy)) * u;
  const bottom =
    hash(ix, iy + 1) + (hash(ix + 1, iy + 1) - hash(ix, iy + 1)) * u;
  return top + (bottom - top) * v;
}
/** Stream function of the room's draught: a broad drift and smaller eddies, both slowly changing. */
const stream = (x: number, y: number, t: number) =>
  noise(x / 46 + t * 0.11, (y + t * 17) / 46) * 2.1 +
  noise(x / 19 - t * 0.19, (y + t * 29) / 19) * 0.55;

/* ---------- drawing on the graphics chip ---------- */

const VERTEX = `
attribute vec2 p;
attribute vec4 d;
uniform vec4 view;
varying vec4 v;
void main() {
  v = d;
  vec2 k = (p - view.xy) / view.zw;
  gl_Position = vec4(k.x * 2.0 - 1.0, 1.0 - k.y * 2.0, 0.0, 1.0);
}`;
/* v: across the ribbon (-1..1), age (0..1), birth in seconds, opacity. */
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform float onLight;
varying vec4 v;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}
float thread(float u, float at, float sharp) { float k = (u - at) * sharp; return exp(-k * k); }
void main() {
  float u = v.x, age = v.y, born = v.z;
  float open = smoothstep(0.08, 0.45, age);
  float phase = born * 2.1 + age * 7.0;
  /* One core at first; then it parts into filaments that cross each other, with a thin veil between. */
  float sheet = thread(u, 0.55 * sin(phase), 5.5) * 0.85
              + thread(u, 0.6 * sin(phase * 0.63 + 2.4), 7.0) * 0.6
              + (1.0 - u * u) * (1.0 - u * u) * 0.34;
  float body = mix(thread(u, 0.0, 3.2), sheet, open);
  float ragged = noise(vec2(u * 2.6 + born * 0.7, born * 5.0)) * 0.65 + noise(vec2(u * 7.0, born * 13.0)) * 0.35;
  body *= mix(1.0, ragged * 1.8, smoothstep(0.25, 0.9, age));
  float a = clamp(body * v.w * smoothstep(1.0, 0.72, abs(u)), 0.0, 1.0);
  /* Blue-grey near the ember, paling to a warm white. */
  vec3 colour = mix(vec3(0.72, 0.81, 0.96), vec3(0.96, 0.93, 0.88), age);
  colour = mix(colour, vec3(0.45, 0.42, 0.41), onLight);
  gl_FragColor = vec4(colour * a, a);
}`;

function program(gl: WebGLRenderingContext) {
  const p = gl.createProgram()!;
  for (const [type, code] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(p, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}

/** Returns a painter of the ribbons; a plain 2D one where WebGL is not to be had. */
function createRenderer(canvas: HTMLCanvasElement, view: View, onLight: boolean) {
  const gl = canvas.getContext("webgl", { antialias: false, depth: false });
  if (!gl) {
    const ctx = canvas.getContext("2d");
    return {
      draw(ribbons: Float32Array[], sizes: number[]) {
        if (!ctx) return;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const sx = canvas.width / view.width;
        const sy = canvas.height / view.height;
        ctx.setTransform(sx, 0, 0, sy, -view.x * sx, -view.y * sy);
        ctx.strokeStyle = onLight ? "#736b68" : "#f1ede6";
        ctx.lineCap = "round";
        ribbons.forEach((r, i) => {
          /* Each pair of vertices is the two edges of the ribbon; the thread runs between them. */
          for (let n = 1; n < sizes[i]; n++) {
            const a = (n - 1) * STRIDE * 2;
            const b = n * STRIDE * 2;
            ctx.globalAlpha = Math.min(1, r[b + 5] * 0.7);
            ctx.lineWidth = 0.8 + r[b + 3] * 6;
            ctx.beginPath();
            ctx.moveTo((r[a] + r[a + STRIDE]) / 2, (r[a + 1] + r[a + STRIDE + 1]) / 2);
            ctx.lineTo((r[b] + r[b + STRIDE]) / 2, (r[b + 1] + r[b + STRIDE + 1]) / 2);
            ctx.stroke();
          }
        });
      },
      destroy() {},
    };
  }

  let shader: WebGLProgram | null = null;
  let buffer: WebGLBuffer | null = null;
  function setup() {
    if (!gl) return;
    shader = program(gl);
    buffer = gl.createBuffer();
  }
  setup();
  /* Phones take the graphics memory back from pages in the background. */
  const lost = (e: Event) => e.preventDefault();
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", setup);

  return {
    draw(ribbons: Float32Array[], sizes: number[]) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!shader) return;
      gl.useProgram(shader);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform4f(gl.getUniformLocation(shader, "view"), view.x, view.y, view.width, view.height);
      gl.uniform1f(gl.getUniformLocation(shader, "onLight"), onLight ? 1 : 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      const p = gl.getAttribLocation(shader, "p");
      const d = gl.getAttribLocation(shader, "d");
      gl.enableVertexAttribArray(p);
      gl.enableVertexAttribArray(d);
      ribbons.forEach((r, i) => {
        if (sizes[i] < 2) return;
        gl.bufferData(gl.ARRAY_BUFFER, r.subarray(0, sizes[i] * 2 * STRIDE), gl.STREAM_DRAW);
        gl.vertexAttribPointer(p, 2, gl.FLOAT, false, STRIDE * 4, 0);
        gl.vertexAttribPointer(d, 4, gl.FLOAT, false, STRIDE * 4, 8);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, sizes[i] * 2);
      });
    },
    destroy() {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", setup);
      gl.deleteProgram(shader);
      gl.deleteBuffer(buffer);
    },
  };
}

/* ---------- the plumes ---------- */

export function createSmoke(
  canvas: HTMLCanvasElement,
  { view, source, sticks, onLight = false }: SmokeOptions,
) {
  const renderer = createRenderer(canvas, view, onLight);
  /* Each plume is a list of x, y, birth, newest first. */
  const plumes = Array.from({ length: sticks }, () => [] as number[][]);
  const ribbons = plumes.map(() => new Float32Array(COUNT * 2 * STRIDE));
  const sizes = plumes.map(() => 0);
  let clock = 0;
  let litAt: number | undefined;

  /** Moves the air on by one step. */
  function step(seed: number, burnsFor: number, calm: boolean) {
    clock += STEP_S;
    const air = seed + clock * (calm ? 0.35 : 1);
    plumes.forEach((plume, i) => {
      for (const q of plume) {
        const [x, y, born] = q;
        const age = clock - born;
        /* The thread is smooth near the ember and more at the mercy of the draught the higher it gets. */
        const stir = smoothstep(0.5, 2.6, age) * (calm ? 9 : 24);
        const here = stream(x, y, air);
        const vx = (stream(x, y + 3, air) - here) / 3;
        const vy = (here - stream(x + 3, y, air)) / 3;
        q[0] = x + vx * stir * 20 * STEP_S;
        q[1] = y + (vy * stir * 14 - 46 + Math.min(age, 4) * 4) * STEP_S;
      }
      while (plume.length && clock - plume[plume.length - 1][2] > LIFE_S) plume.pop();
      if (clock <= burnsFor) {
        const [x, y] = source(i, clock);
        plume.unshift([x, y, clock]);
      }
    });
  }

  /* The ribbon being built: its middle line, the way it faces and how wide it is at each particle. */
  const [cx, cy, nx, ny, wide, room] = Array.from({ length: 6 }, () => new Float32Array(COUNT));

  function build(seed: number) {
    plumes.forEach((plume, i) => {
      const out = ribbons[i];
      const n = Math.min(plume.length, COUNT);
      for (let j = 0; j < n; j++) {
        const born = plume[j][2];
        /* Small waves that start at the ember and grow as they travel up. */
        const wave =
          (Math.sin(born * 6.3 + i * 2) + 0.6 * Math.sin(born * 10.7 + seed)) *
          smoothstep(0.15, 1.4, clock - born) * 2.2;
        cx[j] = plume[j][0] + wave;
        cy[j] = plume[j][1];
      }
      /* The draught stretches and bunches the particles; rounding the line off keeps the ribbon from creasing. */
      for (let pass = 0; pass < 6; pass++) {
        let px = cx[0];
        let py = cy[0];
        for (let j = 1; j < n - 1; j++) {
          const x = cx[j];
          const y = cy[j];
          cx[j] = (px + 2 * x + cx[j + 1]) / 4;
          cy[j] = (py + 2 * y + cy[j + 1]) / 4;
          px = x;
          py = y;
        }
      }
      for (let j = 0; j < n; j++) {
        const born = plume[j][2];
        const age = clock - born;
        /* Facing is taken over a few particles, so that a kink doesn't splay the ribbon. */
        const a = Math.max(0, j - 3);
        const b = Math.min(n - 1, j + 3);
        const dx = cx[b] - cx[a];
        const dy = cy[b] - cy[a];
        const length = Math.hypot(dx, dy) || 1;
        nx[j] = -dy / length;
        ny[j] = dx / length;
        /* The ribbon widens with age and turns as it goes, now broad, now edge-on. */
        const turn = 0.45 + 0.55 * Math.abs(Math.sin(born * 1.9 + age * 1.3 + i));
        wide[j] = 1.5 + Math.pow(age, 1.7) * 1.35 * turn;
        /* In a tight curl it must be narrower than the bend, or its inner edge crosses itself. */
        const bend = j ? Math.hypot(nx[j] - nx[j - 1], ny[j] - ny[j - 1]) : 0;
        const step = j ? Math.hypot(cx[j] - cx[j - 1], cy[j] - cy[j - 1]) : 0;
        room[j] = bend > 0.001 ? Math.max(0.7, (1.3 * step) / bend) : 99;
      }
      /* Narrow gradually on the way into a curl and out of it. */
      for (let j = 1; j < n; j++) room[j] = Math.min(room[j], room[j - 1] + 0.45);
      for (let j = n - 2; j >= 0; j--) room[j] = Math.min(room[j], room[j + 1] + 0.45);

      for (let j = 0; j < n; j++) {
        const born = plume[j][2];
        const age = (clock - born) / LIFE_S;
        const x = cx[j];
        const y = cy[j];
        const half = Math.min(wide[j], room[j]);
        /* The same smoke spread wider is fainter; it fades away before it reaches the canvas's edge. */
        const alpha =
          ((onLight ? 1.4 : 1) / Math.sqrt(1 + wide[j] * 0.22)) *
          (1 - smoothstep(0.45, 1, age)) *
          smoothstep(0, 34, y - view.y) *
          smoothstep(0, 18, Math.min(x - view.x, view.x + view.width - x));
        const ox = nx[j] * half;
        const oy = ny[j] * half;
        out.set(
          [x + ox, y + oy, -1, age, born, alpha, x - ox, y - oy, 1, age, born, alpha],
          j * 2 * STRIDE,
        );
      }
      sizes[i] = n;
    });
  }

  return {
    /**
     * Draws the smoke of sticks lit at `start` that go out at `end` (milliseconds). Worked out from the clock,
     * so a plume seen for the first time halfway through the burn is already risen.
     */
    draw(burn: { start: number; end: number } | null, now: number, calm: boolean) {
      if (!burn) {
        litAt = undefined;
        plumes.forEach((plume, i) => (plume.length = sizes[i] = 0));
        renderer.draw(ribbons, sizes);
        return;
      }
      const t = Math.max(0, (now - burn.start) / 1000);
      if (burn.start !== litAt || t - clock > LIFE_S || t < clock - 1) {
        litAt = burn.start;
        plumes.forEach((plume) => (plume.length = 0));
        clock = Math.max(0, t - LIFE_S);
      }
      const seed = (burn.start / 1000) % 1000;
      while (clock + STEP_S <= t) step(seed, (burn.end - burn.start) / 1000, calm);
      build(seed);
      renderer.draw(ribbons, sizes);
    },
    destroy: renderer.destroy,
  };
}
