"use client";
import { useEffect, useRef } from "react";
import type * as ThreeNS from "three";
import { watchFloorGestures } from "@/lib/floorGestures";
import {
  createRenderer,
  pickNear,
  releaseRenderer,
  startLoop,
  trackLook,
  turnToward,
} from "@/lib/stage";
import {
  build,
  NO_WALK,
  shared,
  type Live,
  type Pose as Look,
  type Tieu,
} from "./TieuStage";
import { useCourtyard } from "./CourtyardProvider";
import { hashUid } from "@/lib/courtyard";
import { FLOOR_Z_MAX, FLOOR_Z_MIN } from "@/lib/room";

// The novices of the community memorial, drawn over the whole painting (public/art/cau-nguyen.webp)
// the way CourtyardStage draws them over the courtyard: one scene unit on screen is one pixel of the painting,
// so a novice can be put exactly on a spot of the marble floor, between the rows of cushions.
//
// Who is here and where still comes from the room poses (see RoomStage), so every screen shows the same
// room and nothing changes on the server: a pose's nx runs across the painting and its z from the back of
// the floor to the front, and FLOOR_Z_MIN..FLOOR_Z_MAX is stretched over the floor traced below.

/** The painting's own size in pixels. */
const W = 1672;
const H = 941;
/**
 * The marble floor in front of the incense burner, traced as [y, left edge, right edge] in the painting's pixels,
 * from the back row of cushions to the front. The lotus pots in the corners are left outside. Novices walk
 * anywhere in it, cushions included: the mats are part of the floor.
 */
const FLOOR = [
  [640, 190, 1480],
  [700, 150, 1520],
  [780, 150, 1540],
  [850, 170, 1500],
  [925, 260, 1420],
] as const;
const FAR = FLOOR[0][0];
const NEAR = FLOOR[FLOOR.length - 1][0];
/** Height in painting pixels of a novice at the far and near edges of the floor. */
const SIZE_FAR = 120;
const SIZE_NEAR = 230;
/** A novice's height in scene units, and the downward tilt of the camera. */
const MODEL = 1.9;
const TILT = 0.3;
/** Walking speed in painting pixels per second, at the size of the nearest novice. Far ones cover less. */
const SPEED = 330;

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const sizeAt = (y: number) =>
  SIZE_FAR + (SIZE_NEAR - SIZE_FAR) * ((y - FAR) / (NEAR - FAR));
/** The left and right edges of the floor at height y, kept within its two ends. */
function edges(y: number) {
  const at = clamp(y, FAR, NEAR);
  const i = Math.max(
    1,
    FLOOR.findIndex(([fy]) => fy >= at),
  );
  const [y0, l0, r0] = FLOOR[i - 1];
  const [y1, l1, r1] = FLOOR[i];
  const k = (at - y0) / (y1 - y0);
  return { left: l0 + (l1 - l0) * k, right: r0 + (r1 - r0) * k };
}
/** A point of the painting, moved onto the floor. */
function onFloor(x: number, y: number) {
  const fy = clamp(y, FAR, NEAR);
  const { left, right } = edges(fy);
  return { x: clamp(x, left, right), y: fy };
}
/** Where a pose lies in the painting, and the reverse: nx is 0 to 1 across it, z runs back to front. */
const fromPose = (nx: number, z: number) =>
  onFloor(
    ((clamp(nx, -1, 1) + 1) / 2) * W,
    FAR + ((z - FLOOR_Z_MIN) / (FLOOR_Z_MAX - FLOOR_Z_MIN)) * (NEAR - FAR),
  );
const toPose = (x: number, y: number) => ({
  nx: (x / W) * 2 - 1,
  z: FLOOR_Z_MIN + ((y - FAR) / (NEAR - FAR)) * (FLOOR_Z_MAX - FLOOR_Z_MIN),
});

/** Where the two novices stand when nobody is in the courtyard: a pair praying before the burner. */
const DEMO: {
  uid: string;
  x: number;
  y: number;
  own: boolean;
  gender: "male" | "female";
}[] = [
  { uid: "demo-1", x: 700, y: 862, own: false, gender: "male" },
  { uid: "demo-2", x: 972, y: 868, own: true, gender: "female" },
];

type Here = { sitting: boolean; x: number; y: number; own: boolean };
type Body = {
  tieu: Tieu;
  live: Live;
  sitting: boolean;
  x: number;
  y: number;
  heading: number;
  label: HTMLSpanElement;
  name: string;
};

export default function MemorialStage({
  label,
  you,
  bow = 0,
  lit = false,
  standing = "pray",
  demo = false,
  className,
}: {
  label: string;
  /** Added to our own name tag. */
  you: string;
  /** When this number goes up, standing novices bow. */
  bow?: number;
  /** Whether the incense held by praying novices is lit. */
  lit?: boolean;
  /** How a standing novice looks: greeting with joined palms, or praying. */
  standing?: Extract<Look, "greet" | "pray">;
  /** Nobody is in the courtyard: show two novices praying, which cannot walk. */
  demo?: boolean;
  className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const { me, poses, visitors, walkTo, enterRoom } = useCourtyard();
  const latest = useRef({ me, you, bow, lit, standing, walkTo });
  useEffect(() => {
    latest.current = { me, you, bow, lit, standing, walkTo };
  });

  // Tell the others we are in this room, and that we left when we go.
  useEffect(() => {
    if (demo) return;
    enterRoom("memorial");
    return () => enterRoom(null);
  }, [demo, enterRoom]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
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

      // One scene unit on screen is one pixel of the painting.
      const camera = new THREE.OrthographicCamera(
        -W / 2,
        W / 2,
        H / 2,
        -H / 2,
        1,
        8000,
      );
      camera.position.set(0, Math.sin(TILT) * 3000, Math.cos(TILT) * 3000);
      camera.lookAt(0, 0, 0);

      const sh = shared(THREE);
      const labels = document.createElement("div");
      labels.className = "pointer-events-none absolute inset-0 overflow-hidden";
      el.append(labels);
      const marker = new THREE.Mesh(
        new THREE.RingGeometry(0.2, 0.28, 32),
        new THREE.MeshBasicMaterial({
          color: "#fbf5e6",
          transparent: true,
          opacity: 0.9,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      marker.rotation.x = -Math.PI / 2;
      marker.visible = false;
      scene.add(marker);

      const bodies = new Map<string, Body>();
      let here = new Map<string, Here>();
      const ray = new THREE.Raycaster();
      let w = 1;
      let h = 1;
      let look: { x: number; y: number } | null = null;

      const tag = (name: string, own: boolean, you: string) =>
        own ? (name ? `${name} (${you})` : you) : name;

      function discard(uid: string, body: Body) {
        scene.remove(body.tieu.root);
        // the shared materials stay for the others, and go with `sh`
        body.tieu.dispose();
        body.label.remove();
        bodies.delete(uid);
      }

      const genderOf = (uid: string) =>
        demo
          ? DEMO.find((d) => d.uid === uid)?.gender
          : visitors.current.get(uid)?.gender;

      function make(uid: string, at: Here, now: typeof latest.current): Body {
        const live: Live = {
          breath: null,
          pulse: 0,
          bow: at.own ? now.bow : 0,
          lit: now.lit,
        };
        const pose = at.sitting ? "sit" : now.standing;
        const tieu = build(
          THREE,
          { pose, x: 0, you: at.own, gender: genderOf(uid) },
          hashUid(uid) % 12,
          sh,
          live,
        );
        scene.add(tieu.root);
        const name = demo ? "" : (visitors.current.get(uid)?.name ?? "");
        const span = document.createElement("span");
        span.textContent = tag(name, at.own, now.you);
        span.hidden = !span.textContent;
        span.className = `absolute top-0 left-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs shadow-sm ${at.own ? "bg-gold font-semibold text-wood-dark" : "bg-ivory/90 text-wood"}`;
        labels.append(span);
        return {
          tieu,
          live,
          sitting: at.sitting,
          x: at.x,
          y: at.y,
          heading: 0,
          label: span,
          name,
        };
      }

      /** Who is drawn, and how: a novice for each visitor in this room, rebuilt when they sit or stand. */
      function sync() {
        const now = latest.current;
        here = new Map();
        if (demo)
          for (const d of DEMO)
            here.set(d.uid, { sitting: false, x: d.x, y: d.y, own: d.own });
        else
          for (const [uid, p] of poses.current)
            if (p.room === "memorial" && visitors.current.has(uid))
              here.set(uid, {
                sitting: p.stance === "sit",
                ...fromPose(p.nx, p.z),
                own: uid === now.me,
              });
        for (const [uid, body] of bodies)
          if (!here.has(uid)) discard(uid, body);
        for (const [uid, at] of here) {
          let body = bodies.get(uid);
          if (
            body &&
            (body.sitting !== at.sitting ||
              body.tieu.spec.pose !== (at.sitting ? "sit" : now.standing) ||
              !!body.tieu.spec.you !== at.own ||
              body.tieu.spec.gender !== genderOf(uid))
          ) {
            // keep the place and heading across the change, so that standing up does not jump
            const keep = { x: body.x, y: body.y, heading: body.heading };
            discard(uid, body);
            bodies.set(uid, { ...make(uid, at, now), ...keep });
            continue;
          }
          if (!body) bodies.set(uid, make(uid, at, now));
        }
      }

      /** Name tags stay inside the stage, under the feet. Where two would collide, one is lifted above the other. */
      function placeLabels() {
        const placed: { x: number; y: number; half: number }[] = [];
        const order = [...bodies].sort(([a]) =>
          a === latest.current.me ? -1 : 1,
        );
        for (const [, b] of order) {
          if (b.label.hidden) continue;
          const half = b.label.offsetWidth / 2;
          const tall = b.label.offsetHeight;
          const x = clamp((b.x / W) * w, half + 2, w - half - 2);
          let y = Math.min(h - tall - 2, (b.y / H) * h + 4);
          for (let i = 0; i < placed.length; i++) {
            const p = placed[i];
            if (
              Math.abs(p.x - x) < p.half + half + 2 &&
              Math.abs(p.y - y) < tall + 1
            ) {
              y = p.y - tall - 2;
              i = -1;
            }
          }
          placed.push({ x, y, half });
          b.label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, 0)`;
        }
      }

      function frame(t: number, dt: number) {
        sync();
        const now = latest.current;
        marker.visible = false;
        for (const [uid, b] of bodies) {
          const goal = here.get(uid)!;
          // The name may reach us after the novice does: keep the tag in step.
          const name = demo ? "" : (visitors.current.get(uid)?.name ?? "");
          if (name !== b.name) {
            b.name = name;
            b.label.textContent = tag(name, goal.own, now.you);
            b.label.hidden = !b.label.textContent;
          }
          let walking = false;
          // A place that is not a number would hide this novice for good (every sum from it stays NaN).
          if (!Number.isFinite(b.x) || !Number.isFinite(b.y)) {
            b.x = goal.x;
            b.y = goal.y;
          }
          if (b.sitting) {
            // a seated novice stays put, and takes its place if it was moved while out of sight
            b.x = goal.x;
            b.y = goal.y;
            b.heading = turnToward(b.heading, 0, dt);
          } else {
            const dx = goal.x - b.x;
            const dy = goal.y - b.y;
            const dist = Math.hypot(dx, dy);
            // far novices are smaller, so they cover less of the painting in a step
            const stride = SPEED * (sizeAt(b.y) / SIZE_NEAR) * dt;
            if (dist <= stride) {
              b.x = goal.x;
              b.y = goal.y;
            } else {
              walking = true;
              const next = onFloor(
                b.x + (dx / dist) * stride,
                b.y + (dy / dist) * stride,
              );
              b.x = next.x;
              b.y = next.y;
            }
            // face the way you walk, then turn back to the viewer
            b.heading = turnToward(
              b.heading,
              walking ? Math.atan2(dx, dy) : 0,
              dt,
            );
          }

          const { root } = b.tieu;
          root.scale.setScalar(sizeAt(b.y) / MODEL);
          root.position.set(b.x - W / 2, 0, (b.y - H / 2) / Math.sin(TILT));
          root.rotation.y = b.heading;
          if (goal.own) {
            b.live.bow = now.bow;
            if (walking) {
              marker.visible = true;
              marker.position.set(
                goal.x - W / 2,
                0.5,
                (goal.y - H / 2) / Math.sin(TILT),
              );
              marker.scale.setScalar(
                sizeAt(goal.y) *
                  0.6 *
                  (reduced.matches ? 1 : 1 + 0.15 * Math.sin(t * 8)),
              );
            }
          }
          b.live.lit = now.lit;
          b.tieu.update(t, dt, b.live, look, (b.x / W) * 2 - 1, walking);
        }
        placeLabels();
        renderer.render(scene, camera);
      }

      function layout() {
        w = el!.clientWidth || 1;
        h = el!.clientHeight || 1;
        renderer.setSize(w, h, false);
      }
      const ro = new ResizeObserver(layout);
      ro.observe(el);
      const io = new IntersectionObserver(
        ([entry]) => (visible = entry.isIntersecting),
        { rootMargin: "120px" },
      );
      io.observe(el);

      // The stage sits over the painting, so it never takes clicks itself: read them from the window.
      function toNdc(e: PointerEvent) {
        const r = el!.getBoundingClientRect();
        return {
          x: ((e.clientX - r.left) / r.width) * 2 - 1,
          y: -(((e.clientY - r.top) / r.height) * 2 - 1),
          inside:
            e.clientX >= r.left &&
            e.clientX <= r.right &&
            e.clientY >= r.top &&
            e.clientY <= r.bottom,
        };
      }
      /** Only this room's own scenery counts, not controls or anything floating over it. */
      function accepts(e: PointerEvent) {
        const target = e.target as Element;
        return (
          toNdc(e).inside &&
          !target.closest(NO_WALK) &&
          !!el!.closest("section")?.contains(target)
        );
      }
      /** Sends our novice to the place of the floor under the pointer. */
      function walkUnder(e: PointerEvent) {
        if (demo || !latest.current.me) return;
        const p = toNdc(e);
        const at = onFloor(((p.x + 1) / 2) * W, ((1 - p.y) / 2) * H);
        const { nx, z } = toPose(at.x, at.y);
        latest.current.walkTo(nx, z);
      }
      /** A click or tap on the stage: a novice bows, and the floor is somewhere to walk to. */
      function tap(e: PointerEvent) {
        const p = toNdc(e);
        ray.setFromCamera(new THREE.Vector2(p.x, p.y), camera);
        const all = [...bodies.values()].map((b) => b.tieu);
        const hit = ray.intersectObjects(
          all.map((x) => x.hit),
          false,
        )[0];
        // a fingertip is wider than a small novice: a tap close beside one counts too
        const touched = hit
          ? all.find((x) => x.hit === hit.object)
          : e.pointerType === "mouse"
            ? undefined
            : pickNear(THREE, camera, all, p, w, h);
        if (touched) touched.bowNow();
        else walkUnder(e);
      }
      const stopLook = trackLook(el, (at) => (look = at));
      const unwatch = watchFloorGestures(el, {
        accepts,
        onTap: tap,
        onDrag: walkUnder,
      });

      layout();
      // The loop runs whatever the motion setting: visitors still stand, sit and walk about (that is what the
      // room is for), and the novices themselves leave out what plays by itself.
      const stopLoop = startLoop(frame, () => visible && !document.hidden);

      dispose = () => {
        stopLoop();
        ro.disconnect();
        io.disconnect();
        stopLook();
        unwatch();
        for (const [uid, body] of bodies) discard(uid, body);
        marker.geometry.dispose();
        (marker.material as ThreeNS.Material).dispose();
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
  }, [demo, poses, visitors]);

  return (
    <div
      ref={host}
      role="img"
      aria-label={label}
      className={`pointer-events-none ${className ?? "relative"}`}
    />
  );
}
