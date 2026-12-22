"use client";
import { useEffect, useRef } from "react";
import { watchFloorGestures } from "@/lib/floorGestures";
import { createRenderer, pickNear, releaseRenderer, startLoop, trackLook, turnToward } from "@/lib/stage";
import { build, NO_WALK, shared, type Live, type Tieu } from "./TieuStage";
import { useCourtyard } from "./CourtyardProvider";
import { hashUid } from "@/lib/courtyard";
import { FLOOR_Z_MAX, FLOOR_Z_MIN } from "@/lib/room";

// The novices who are in the Buddha-bathing room, drawn over its painting (public/art/tam-phat.webp) the way
// CourtyardStage draws them over the courtyard. Who is here, and where, comes from the room poses of the
// courtyard's presence channel (the same ones RoomStage uses), so every screen shows the same scene: a pose's
// nx runs across the paving and its z from the back of it to the front. Clicking or tapping the paving walks
// our own novice there; the basin and the other controls keep their own meaning (see NO_WALK).

/** The room's name in lib/room.ts. */
const ROOM = "bath";

/** The picture the novices stand in, in pixels of the painting. */
const W = 1672;
const H = 941;
/**
 * The stone paving in the painting, traced as [y, left edge, right edge]: up the path from the front steps of
 * the main hall, then, below the pavilion, out across the whole front. Novices stand on it.
 */
const PATH = [
  [620, 476, 700],
  [666, 465, 735],
  [712, 453, 746],
  [758, 442, 735],
  [804, 425, 735],
  [844, 413, 735],
  [863, 402, 1538],
  [905, 396, 1596],
] as const;
const FAR = PATH[0][0];
const NEAR = PATH[PATH.length - 1][0];
/** Height in picture units of a novice at the far and near edges. */
const SIZE_FAR = 70;
const SIZE_NEAR = 210;
/** A novice's height in scene units, and the downward tilt of the camera. */
const MODEL = 1.9;
const TILT = 0.3;
/** Walking speed in picture units per second. */
const SPEED = 320;
/** How far in from the sides of the paving a novice may stand, as a share of its width. */
const MARGIN = 0.04;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const sizeAt = (v: number) => SIZE_FAR + (SIZE_NEAR - SIZE_FAR) * v;

/** The left and right edges of the paving at height y, kept within its two ends. */
function edges(y: number) {
  const at = clamp(y, FAR, NEAR);
  const i = Math.max(1, PATH.findIndex(([py]) => py >= at));
  const [y0, l0, r0] = PATH[i - 1];
  const [y1, l1, r1] = PATH[i];
  const k = (at - y0) / (y1 - y0);
  return { left: l0 + (l1 - l0) * k, right: r0 + (r1 - r0) * k };
}

/** A place on the paving: u across it and v from its far edge (0) to its near one (1), both 0 to 1. */
type Spot = { u: number; v: number };
/** A room pose's place, as a spot. */
const spotOf = ({ nx, z }: { nx: number; z: number }): Spot => ({
  u: clamp((nx + 1) / 2, MARGIN, 1 - MARGIN),
  v: clamp((z - FLOOR_Z_MIN) / (FLOOR_Z_MAX - FLOOR_Z_MIN), 0, 1),
});
/** The point of the picture where a spot lies. */
const point = ({ u, v }: Spot) => {
  const y = FAR + v * (NEAR - FAR);
  const { left, right } = edges(y);
  return { x: left + u * (right - left), y };
};
/** The spot under a point of the picture: the reverse of point. */
const spotAt = (x: number, y: number): Spot => {
  const at = clamp(y, FAR, NEAR);
  const { left, right } = edges(at);
  return { u: clamp((x - left) / (right - left), MARGIN, 1 - MARGIN), v: (at - FAR) / (NEAR - FAR) };
};

type Body = { tieu: Tieu; live: Live; x: number; y: number; heading: number; label: HTMLSpanElement; name: string };

export default function BathStage({
  label,
  you,
  bow = 0,
  className,
}: {
  label: string;
  /** Added to our own name tag. */
  you: string;
  /** When this number goes up, our own novice bows. */
  bow?: number;
  className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const { me, poses, visitors, walkTo } = useCourtyard();
  const latest = useRef({ me, you, bow, walkTo });
  useEffect(() => {
    latest.current = { me, you, bow, walkTo };
  });

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let dispose: (() => void) | undefined;
    let cancelled = false;
    let visible = true;

    async function init() {
      const THREE = await import("three");
      if (cancelled || !el) return;

      const renderer = createRenderer(THREE, el);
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
      labels.className = "pointer-events-none absolute inset-0 overflow-hidden";
      el.append(labels);
      const bodies = new Map<string, Body>();
      const ray = new THREE.Raycaster();
      let w = 1;
      let h = 1;
      let look: { x: number; y: number } | null = null;

      const tag = (name: string, own: boolean) => (own ? `${name} (${latest.current.you})` : name);

      function discard(uid: string, body: Body) {
        scene.remove(body.tieu.root);
        // the shared materials stay for the others, and go with `sh`
        body.tieu.dispose();
        body.label.remove();
        bodies.delete(uid);
      }

      /** Adds a novice for each visitor who came into this room and removes those who left it. */
      function sync() {
        const here = new Map<string, Spot>();
        for (const [uid, p] of poses.current) if (p.room === ROOM && visitors.current.has(uid)) here.set(uid, spotOf(p));
        for (const [uid, body] of bodies) if (!here.has(uid)) discard(uid, body);
        for (const [uid, spot] of here) {
          const own = uid === latest.current.me;
          let body = bodies.get(uid);
          const gender = visitors.current.get(uid)?.gender;
          if (body && (!!body.tieu.spec.you !== own || body.tieu.spec.gender !== gender)) {
            discard(uid, body);
            body = undefined;
          }
          if (body) continue;
          const live: Live = { breath: null, pulse: 0, bow: own ? latest.current.bow : 0, lit: false };
          const tieu = build(THREE, { pose: "greet", x: 0, you: own, gender }, hashUid(uid) % 12, sh, live);
          scene.add(tieu.root);
          const name = visitors.current.get(uid)?.name ?? "";
          const span = document.createElement("span");
          span.textContent = tag(name, own);
          span.className = `absolute top-0 left-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs shadow-sm ${own ? "bg-gold font-semibold text-wood-dark" : "bg-ivory/90 text-wood"}`;
          labels.append(span);
          // a newcomer appears where they are, rather than walking in from nowhere
          bodies.set(uid, { tieu, live, ...point(spot), heading: 0, label: span, name });
        }
      }

      function frame(t: number, dt: number) {
        sync();
        for (const [uid, b] of bodies) {
          const pose = poses.current.get(uid);
          if (!pose) continue;
          const target = point(spotOf(pose));
          const dx = target.x - b.x;
          const dy = target.y - b.y;
          const dist = Math.hypot(dx, dy);
          const walking = dist > SPEED * dt;
          if (walking) {
            b.x += (dx / dist) * SPEED * dt;
            b.y += (dy / dist) * SPEED * dt;
            // follow the bends of the paving, not a straight line over the lotus pond
            const { left, right } = edges(b.y);
            b.x = clamp(b.x, left, right);
          } else {
            b.x = target.x;
            b.y = target.y;
          }
          // face the way you walk, then turn back to the viewer
          const want = walking ? Math.atan2(dx, dy) : 0;
          b.heading = turnToward(b.heading, want, dt);

          // The name may reach us after the novice does: keep the tag in step.
          const name = visitors.current.get(uid)?.name ?? "";
          if (name !== b.name) {
            b.name = name;
            b.label.textContent = tag(name, uid === latest.current.me);
          }

          const { root } = b.tieu;
          root.scale.setScalar(sizeAt((b.y - FAR) / (NEAR - FAR)) / MODEL);
          root.position.set(b.x - W / 2, 0, (b.y - H / 2) / Math.sin(TILT));
          root.rotation.y = b.heading;
          if (uid === latest.current.me) b.live.bow = latest.current.bow;
          b.tieu.update(t, dt, b.live, look, (b.x / W) * 2 - 1, walking);
        }

        // Name tags under the feet. Where two would collide, one is lifted above the other.
        const placed: { x: number; y: number; half: number }[] = [];
        const order = [...bodies].sort(([a]) => (a === latest.current.me ? -1 : 1));
        for (const [, b] of order) {
          const half = b.label.offsetWidth / 2;
          const tall = b.label.offsetHeight;
          const x = clamp((b.x / W) * w, half + 2, w - half - 2);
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
        w = el!.clientWidth || 1;
        h = el!.clientHeight || 1;
        renderer.setSize(w, h, false);
      }
      const ro = new ResizeObserver(layout);
      ro.observe(el);
      const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { rootMargin: "120px" });
      io.observe(el);
      const stopLook = trackLook(el, (at) => (look = at));

      // The stage sits over the painting, so it never takes clicks itself: read them from the window.
      function toNdc(e: PointerEvent) {
        const r = el!.getBoundingClientRect();
        return {
          x: ((e.clientX - r.left) / r.width) * 2 - 1,
          y: -(((e.clientY - r.top) / r.height) * 2 - 1),
          inside: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom,
        };
      }
      /** Only this room's own scenery counts, not controls (the basin included) or anything floating over it. */
      function accepts(e: PointerEvent) {
        const target = e.target as Element;
        return toNdc(e).inside && !target.closest(NO_WALK) && !!el!.closest("section")?.contains(target);
      }
      /** Sends our novice to the place on the paving under the pointer. */
      function walkUnder(e: PointerEvent) {
        const p = toNdc(e);
        if (!latest.current.me) return;
        const { u, v } = spotAt(((p.x + 1) / 2) * W, ((1 - p.y) / 2) * H);
        latest.current.walkTo(u * 2 - 1, FLOOR_Z_MIN + v * (FLOOR_Z_MAX - FLOOR_Z_MIN));
      }
      /** A click or tap on the painting: a novice bows, and the paving is somewhere to walk to. */
      function tap(e: PointerEvent) {
        const p = toNdc(e);
        ray.setFromCamera(new THREE.Vector2(p.x, p.y), camera);
        const all = [...bodies.values()].map((b) => b.tieu);
        const hit = ray.intersectObjects(all.map((x) => x.hit), false)[0];
        // a fingertip is wider than a novice: a tap close beside one counts too
        const touched = hit
          ? all.find((x) => x.hit === hit.object)
          : e.pointerType === "mouse"
            ? undefined
            : pickNear(THREE, camera, all, p, w, h);
        if (touched) touched.bowNow();
        else walkUnder(e);
      }
      const unwatch = watchFloorGestures(el, { accepts, onTap: tap, onDrag: walkUnder });

      layout();
      // The loop runs whatever the motion setting: visitors still walk about, and the novices themselves
      // leave out what plays by itself (see calm in TieuStage).
      const stopLoop = startLoop(frame, () => visible && !document.hidden);

      dispose = () => {
        stopLoop();
        ro.disconnect();
        io.disconnect();
        stopLook();
        unwatch();
        for (const [uid, body] of bodies) discard(uid, body);
        sh.dispose();
        releaseRenderer(renderer);
        labels.remove();
      };
    }
    init();

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [poses, visitors]);

  return <div ref={host} role="img" aria-label={label} className={`pointer-events-none ${className ?? "absolute inset-0"}`} />;
}
