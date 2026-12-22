import type * as ThreeNS from "three";

/**
 * Pieces shared by the three.js stages (TieuStage, RoomStage, CourtyardStage), so that phones are handled in
 * one place: a frame loop that keeps its pace on slow screens, a renderer that is given back to the browser,
 * a gaze that lets go of a finger, and taps with room for a fingertip.
 */

type T = typeof ThreeNS;

/** The longest step of time one frame may take. Beyond it the scene slows down rather than jumping. */
export const MAX_DT = 0.1;
/** How far, in screen pixels, a fingertip may miss a novice and still hit it. */
export const TOUCH_REACH = 34;

/** True on a phone or tablet, where the main pointer is a finger. */
export const coarsePointer = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

/**
 * The share of the way to a goal to cover in a frame of dt seconds, for something that closes in at the given
 * rate. Unlike `dt * rate` it gives the same motion at 30 and at 120 frames per second.
 */
export const damp = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

/** Turns a heading towards another one the short way round. */
export const turnToward = (heading: number, want: number, dt: number, rate = 10) =>
  heading + Math.atan2(Math.sin(want - heading), Math.cos(want - heading)) * damp(rate, dt);

/**
 * A transparent WebGL canvas, put first in the host. Phones draw fewer pixels (a 3x screen at full resolution
 * is slow), and a context the system takes away (a phone short of memory does) may come back.
 */
export function createRenderer(THREE: T, host: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarsePointer() ? 1.5 : 2));
  const canvas = renderer.domElement;
  canvas.style.cssText = "display:block;width:100%;height:100%";
  // Without this the browser never offers the context back, and the stage stays blank.
  canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
  host.prepend(canvas);
  return renderer;
}

/**
 * Gives the renderer back. dispose() alone leaves the WebGL context alive until the garbage collector comes,
 * and iOS allows only a few at a time: after some page changes the oldest stage would go blank.
 */
export function releaseRenderer(renderer: ThreeNS.WebGLRenderer) {
  renderer.dispose();
  renderer.forceContextLoss();
  renderer.domElement.remove();
}

/**
 * Calls frame(t, dt) on every animation frame while active() says so. t is in seconds. dt is capped (MAX_DT),
 * and keeps counting while inactive, so a stage that scrolls back into view starts with a normal step.
 * Returns a function that stops the loop.
 */
export function startLoop(frame: (t: number, dt: number) => void, active: () => boolean = () => true) {
  let raf = 0;
  let last = performance.now();
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(MAX_DT, Math.max(0, (now - last) / 1000));
    last = now;
    if (active()) frame(now / 1000, dt);
  };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
}

/**
 * Reports where the pointer is over the host (-1 to 1 each way, y up) so that novices can look at it, and
 * null when there is nothing to look at. A mouse stays on the page; a finger is only there while it touches,
 * so the gaze comes back to the front when it lifts instead of staying on the last place touched.
 */
export function trackLook(host: HTMLElement, set: (at: { x: number; y: number } | null) => void) {
  const move = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    set({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -(((e.clientY - r.top) / r.height) * 2 - 1) });
  };
  const end = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") set(null);
  };
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);
  return () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", end);
    window.removeEventListener("pointercancel", end);
  };
}

/**
 * Of the given figures, the one whose chest is nearest the point (x, y in -1 to 1, y up) on a w by h screen,
 * if it is within `reach` pixels. A fingertip is wider than a novice on a small screen, so a tap close beside
 * one still counts as a tap on it.
 */
export function pickNear<B extends { root: ThreeNS.Object3D }>(
  THREE: T,
  camera: ThreeNS.Camera,
  figures: B[],
  at: { x: number; y: number },
  w: number,
  h: number,
  reach = TOUCH_REACH,
) {
  const v = new THREE.Vector3();
  const px = (at.x * 0.5 + 0.5) * w;
  const py = (-at.y * 0.5 + 0.5) * h;
  let best: B | undefined;
  let nearest = reach;
  for (const f of figures) {
    v.set(f.root.position.x, 0.8 * f.root.scale.y, f.root.position.z).project(camera);
    const d = Math.hypot((v.x * 0.5 + 0.5) * w - px, (-v.y * 0.5 + 0.5) * h - py);
    if (d < nearest) {
      nearest = d;
      best = f;
    }
  }
  return best;
}

/** A novice's widest half-width (the golden ring; the head and cushion are narrower) and height, at scale 1. */
const NOVICE_HALF_WIDTH = 0.88;
const NOVICE_TOP = 1.85;

/**
 * How far to the side (as nx, -1 to 1 across the floor at depth z) a novice may stand with its whole body in
 * view. The camera looks down, so the head and the front of the body are nearer to it than the floor under the
 * feet: the view is narrower there, and that is the width the body has to fit in.
 */
export function sideReach(camera: ThreeNS.PerspectiveCamera, z: number, scale = 1) {
  // the y and z parts of the direction the camera faces (it never turns sideways)
  const fy = 2 * (camera.quaternion.w * camera.quaternion.x);
  const fz = -(1 - 2 * camera.quaternion.x * camera.quaternion.x);
  const halfWidth = (y: number, at: number) =>
    ((y - camera.position.y) * fy + (at - camera.position.z) * fz) * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect;
  const r = NOVICE_HALF_WIDTH * scale;
  return Math.min(1, Math.max(0, halfWidth(NOVICE_TOP * scale, z + r) - r) / halfWidth(0, z));
}
