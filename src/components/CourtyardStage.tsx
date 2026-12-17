"use client";
import { useEffect, useRef } from "react";
import type * as ThreeNS from "three";
import { build, shared, type Live, type Tieu } from "./TieuStage";
import { useCourtyard } from "./CourtyardProvider";
import { hashUid, type Spot } from "@/lib/courtyard";

// The visitors' novices, drawn over the whole courtyard picture. Unlike the halls' stages, people come
// and go, and each one's place is given in the picture's own terms, so every screen shows the same scene.

/** The picture the novices stand in (the courtyard's SVG viewBox). */
const W = 1200;
const H = 675;
/**
 * The white pebble path in the painting, traced as [y, left edge, right edge] from the pavilion steps to
 * the front. Novices stand on it: u runs across the path and v runs down it.
 */
const PATH = [
  [372, 585, 655], [390, 610, 705], [410, 595, 728], [430, 545, 690], [450, 522, 668], [470, 548, 728],
  [490, 575, 790], [515, 545, 808], [545, 480, 800], [575, 420, 760], [605, 372, 752], [645, 320, 785],
] as const;
const FAR = PATH[0][0];
const NEAR = PATH[PATH.length - 1][0];
/** Height in picture units of a novice at the far and near edges. */
const SIZE_FAR = 40;
const SIZE_NEAR = 124;
/** A novice's height in scene units, and the downward tilt of the camera. */
const MODEL = 1.9;
const TILT = 0.3;
/** Walking speed in picture units per second. */
const SPEED = 230;

export const sizeAt = (v: number) => SIZE_FAR + (SIZE_NEAR - SIZE_FAR) * v;
/** The left and right edges of the path at height y, kept within its two ends. */
function edges(y: number) {
  const at = Math.min(NEAR, Math.max(FAR, y));
  const i = Math.max(1, PATH.findIndex(([py]) => py >= at));
  const [y0, l0, r0] = PATH[i - 1];
  const [y1, l1, r1] = PATH[i];
  const k = (at - y0) / (y1 - y0);
  return { left: l0 + (l1 - l0) * k, right: r0 + (r1 - r0) * k };
}
/** The spot under a point of the picture, given as fractions of its width and height. */
export const spotAt = (x: number, y: number): Spot => {
  const { left, right } = edges(y * H);
  return { u: (x * W - left) / (right - left), v: (y * H - FAR) / (NEAR - FAR) };
};
/** The point of the picture where a spot lies: the reverse of spotAt. */
const point = ({ u, v }: Spot) => {
  const y = FAR + v * (NEAR - FAR);
  const { left, right } = edges(y);
  return { x: left + u * (right - left), y };
};

type Body = { tieu: Tieu; live: Live; x: number; y: number; heading: number; label: HTMLSpanElement };

export default function CourtyardStage({
  label,
  you,
  bow,
  onWalk,
}: {
  label: string;
  /** Added to our own name tag. */
  you: string;
  bow: number;
  /** Called with our own place in the picture (0 to 1 across) while we walk. */
  onWalk: (x: number) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const { visitors, me, members } = useCourtyard();
  const latest = useRef({ me, you, bow, onWalk });
  const redraw = useRef<() => void>(() => {});
  useEffect(() => {
    latest.current = { me, you, bow, onWalk };
    redraw.current();
  });

  const empty = members.length === 0;

  useEffect(() => {
    const el = host.current;
    // Nothing to draw, and no need to fetch three.js, until someone is here.
    if (!el || empty) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined;
    let cancelled = false;
    let visible = true;

    async function init() {
      const THREE = await import("three");
      if (cancelled || !el) return;

      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
      el.prepend(renderer.domElement);
      const scene = new THREE.Scene();
      scene.add(new THREE.HemisphereLight("#ffffff", "#c4bccb", 1.9));
      const sun = new THREE.DirectionalLight("#fff4ea", 1.5);
      sun.position.set(2.5, 5, 4);
      scene.add(sun);

      // One scene unit on screen is one unit of the picture, so a novice can be put exactly on a spot.
      const camera = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 1, 8000);
      camera.position.set(0, Math.sin(TILT) * 3000, Math.cos(TILT) * 3000);
      camera.lookAt(0, 0, 0);

      const sh = shared(THREE);
      const labels = document.createElement("div");
      labels.className = "absolute inset-0 overflow-hidden";
      el.append(labels);
      const bodies = new Map<string, Body>();
      const v = new THREE.Vector3();
      let look: { x: number; y: number } | null = null;

      function discard(uid: string, body: Body) {
        scene.remove(body.tieu.root);
        body.tieu.root.traverse((o) => {
          const m = o as ThreeNS.Mesh;
          m.geometry?.dispose();
          (m.material as ThreeNS.Material | undefined)?.dispose();
        });
        body.label.remove();
        bodies.delete(uid);
      }

      /** Adds a novice for each newcomer and removes those who left. */
      function sync() {
        for (const [uid, body] of bodies) if (!visitors.current.has(uid)) discard(uid, body);
        for (const visitor of visitors.current.values()) {
          let body = bodies.get(visitor.uid);
          const own = visitor.uid === latest.current.me;
          if (body && !!body.tieu.spec.you !== own) {
            discard(visitor.uid, body);
            body = undefined;
          }
          if (body) continue;
          const live: Live = { breath: null, pulse: 0, bow: own ? latest.current.bow : 0, lit: false };
          const tieu = build(THREE, { pose: "greet", x: 0, you: own }, hashUid(visitor.uid) % 12, sh, live);
          scene.add(tieu.root);
          const span = document.createElement("span");
          span.textContent = own ? `${visitor.name} (${latest.current.you})` : visitor.name;
          span.className = `absolute top-0 left-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs shadow-sm ${own ? "bg-gold font-semibold text-wood-dark" : "bg-ivory/90 text-wood"}`;
          labels.append(span);
          bodies.set(visitor.uid, { tieu, live, ...point(visitor), heading: 0, label: span });
        }
      }

      function frame(t: number, dt: number) {
        sync();
        const w = el!.clientWidth || 1;
        const h = el!.clientHeight || 1;
        for (const [uid, b] of bodies) {
          const target = point(visitors.current.get(uid)!);
          const dx = target.x - b.x;
          const dy = target.y - b.y;
          const dist = Math.hypot(dx, dy);
          const walking = !reduced.matches && dist > SPEED * dt;
          if (walking) {
            b.x += (dx / dist) * SPEED * dt;
            b.y += (dy / dist) * SPEED * dt;
            // follow the bends of the path, not a straight line over the pond
            const { left, right } = edges(b.y);
            b.x = Math.min(right, Math.max(left, b.x));
          } else {
            b.x = target.x;
            b.y = target.y;
          }
          // face the way you walk, then turn back to the viewer
          const want = walking ? Math.atan2(dx, dy) : 0;
          b.heading += Math.atan2(Math.sin(want - b.heading), Math.cos(want - b.heading)) * Math.min(1, dt * 10);

          const { root } = b.tieu;
          root.scale.setScalar(sizeAt((b.y - FAR) / (NEAR - FAR)) / MODEL);
          root.position.set(b.x - W / 2, 0, (b.y - H / 2) / Math.sin(TILT));
          root.rotation.y = b.heading;
          if (uid === latest.current.me) {
            b.live.bow = latest.current.bow;
            if (walking) latest.current.onWalk(b.x / W);
          }
          b.tieu.update(t, dt, b.live, look, (b.x / W) * 2 - 1, walking);
        }

        // Name tags under the feet. Where two would collide, one is lifted above the other.
        const placed: { x: number; y: number; half: number }[] = [];
        const order = [...bodies].sort(([a]) => (a === latest.current.me ? -1 : 1));
        for (const [, b] of order) {
          const half = b.label.offsetWidth / 2;
          const tall = b.label.offsetHeight;
          const x = Math.min(w - half - 2, Math.max(half + 2, (b.x / W) * w));
          let y = Math.min(h - tall - 2, (b.y / H) * h + 4);
          for (let i = 0; i < placed.length; i++) {
            const p = placed[i];
            if (Math.abs(p.x - x) < p.half + half + 2 && Math.abs(p.y - y) < tall + 1) {
              y = p.y - tall - 2;
              i = -1;
            }
          }
          placed.push({ x, y, half });
          b.label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, 0)`;
        }
        renderer.render(scene, camera);
      }

      function layout() {
        renderer.setSize(el!.clientWidth || 1, el!.clientHeight || 1, false);
        if (reduced.matches) frame(2, 0.016);
      }
      const ro = new ResizeObserver(layout);
      ro.observe(el);
      const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { rootMargin: "120px" });
      io.observe(el);
      const onMove = (e: PointerEvent) => {
        const r = el!.getBoundingClientRect();
        look = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -(((e.clientY - r.top) / r.height) * 2 - 1) };
      };
      window.addEventListener("pointermove", onMove);

      let raf = 0;
      let timer: ReturnType<typeof setInterval> | undefined;
      let last = performance.now();
      function loop(now: number) {
        raf = requestAnimationFrame(loop);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (visible && !document.hidden) frame(now / 1000, dt);
      }
      layout();
      // With reduced motion nothing animates, but other visitors still move about.
      if (reduced.matches) timer = setInterval(() => visible && frame(2, 0.016), 500);
      else raf = requestAnimationFrame(loop);
      redraw.current = () => {
        if (reduced.matches) frame(2, 0.016);
      };

      dispose = () => {
        cancelAnimationFrame(raf);
        clearInterval(timer);
        redraw.current = () => {};
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onMove);
        for (const [uid, body] of bodies) discard(uid, body);
        sh.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        labels.remove();
      };
    }
    init();

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [empty, visitors]);

  return <div ref={host} role="img" aria-label={label} className="pointer-events-none absolute inset-0" />;
}
