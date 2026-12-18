"use client";
import { useEffect, useRef } from "react";
import type * as ThreeNS from "three";
import { watchFloorGestures } from "@/lib/floorGestures";
import { build, NO_WALK, shared, type Live, type Pose as Look, type Tieu } from "./TieuStage";
import { useCourtyard } from "./CourtyardProvider";
import { hashUid } from "@/lib/courtyard";
import { FLOOR_Z_MAX, FLOOR_Z_MIN, type Room } from "@/lib/room";

// The visitors who are in one room right now, drawn on its floor with the same cartoon novices as TieuStage.
// Each can stand up, walk about and sit down again; where everyone is comes from the courtyard's presence
// channel (see CourtyardProvider), so every screen shows the same room. Clicking or tapping the floor walks
// our own novice there.

/** How big a novice is on a room's floor, against the full-size novice of TieuStage. Small ones leave room to roam. */
const NOVICE_SCALE = 0.65;
/** How fast novices walk, in scene units per second. Smaller novices cover less ground per step. */
const WALK_SPEED = 1.8;
/** A standing novice's height in scene units, to keep the head inside the stage at the back of the floor. */
const NOVICE_HEIGHT = 1.85 * NOVICE_SCALE;
/** How far from the feet the name tag hangs, in scene units. */
const NAME_GAP = 0.3 * NOVICE_SCALE;
/** How much floor a novice takes up sideways (the robe, or the cushion when sitting), to let it touch the edge. */
const STAND_RADIUS = 0.45 * NOVICE_SCALE;
const SIT_RADIUS = 0.72 * NOVICE_SCALE;
/** The camera for a floor panel: high enough that the floor reaches the top edge of the stage. */
export const FLOOR_CAMERA = { y: 3.8, z: 7.5, look: 0.4 };
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

type Body = {
  tieu: Tieu;
  live: Live;
  sitting: boolean;
  nx: number;
  z: number;
  heading: number;
  label: HTMLSpanElement;
  /** The name written on the label, so that a name that arrives late replaces an empty one. */
  name: string;
};

export default function RoomStage({
  room,
  label,
  you,
  bow = 0,
  lit = false,
  breath = null,
  standing = "greet",
  skipSeated = false,
  className,
  camera,
}: {
  room: Room;
  label: string;
  /** Added to our own name tag. */
  you: string;
  /** When this number goes up, standing novices bow. */
  bow?: number;
  /** Whether the incense held by praying novices is lit. */
  lit?: boolean;
  /** 0 to 1 chest rise for seated novices, from a breathing guide. Leave out for a slow idle breath. */
  breath?: number | null;
  /** How a standing novice looks: greeting with joined palms, or praying. */
  standing?: Extract<Look, "greet" | "pray">;
  /** Leave out those who sit, because the room seats them elsewhere (the hall's cushions). */
  skipSeated?: boolean;
  className?: string;
  camera?: { y?: number; z?: number; look?: number; fov?: number };
}) {
  const host = useRef<HTMLDivElement>(null);
  const { me, poses, visitors, walkTo, enterRoom } = useCourtyard();
  const latest = useRef({ me, you, bow, lit, breath, standing, skipSeated, walkTo });
  useEffect(() => {
    latest.current = { me, you, bow, lit, breath, standing, skipSeated, walkTo };
  });

  // Tell the others we are in this room, and that we left when we go.
  useEffect(() => {
    enterRoom(room);
    return () => enterRoom(null);
  }, [room, enterRoom]);

  const camKey = JSON.stringify(camera ?? {});

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const cam = JSON.parse(camKey) as NonNullable<typeof camera>;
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

      const fov = cam.fov ?? 28;
      const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 50);
      camera.position.set(0, cam.y ?? 1.5, cam.z ?? 7.5);
      camera.lookAt(0, cam.look ?? 0.9, 0);

      const sh = shared(THREE);
      const labels = document.createElement("div");
      labels.className = "pointer-events-none absolute inset-0 overflow-hidden";
      el.append(labels);
      const marker = new THREE.Mesh(
        new THREE.RingGeometry(0.2, 0.28, 32),
        new THREE.MeshBasicMaterial({ color: "#fbf5e6", transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }),
      );
      marker.rotation.x = -Math.PI / 2;
      marker.visible = false;
      scene.add(marker);

      const bodies = new Map<string, Body>();
      const ray = new THREE.Raycaster();
      const v = new THREE.Vector3();
      let w = 1;
      let h = 1;
      let look: { x: number; y: number } | null = null;
      const forward = camera.getWorldDirection(new THREE.Vector3());
      const tanHalf = Math.tan((fov * Math.PI) / 360);
      /** How far the floor at z is from the camera, along its line of sight. */
      const depthAt = (z: number) => -camera.position.y * forward.y + (z - camera.position.z) * forward.z;
      // how near the floor may come while the name tag under the feet still fits
      let zMax = FLOOR_Z_MAX;
      let zMin = FLOOR_Z_MIN;
      /** A place is kept as nx (-1 to 1 across) and z (FLOOR_Z_MIN at the back to FLOOR_Z_MAX at the front). */
      const aspect = () => w / h;
      const halfWidth = (z: number) => depthAt(z) * tanHalf * aspect();
      /** How far to the side (as nx) a novice may stand at depth z: right up to the edge, with its body still in view. */
      const reach = (z: number, sitting: boolean) => Math.max(0.6, 1 - (sitting ? SIT_RADIUS : STAND_RADIUS) / halfWidth(z));

      function layout() {
        w = el!.clientWidth || 1;
        h = el!.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = aspect();
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
        zMax = FLOOR_Z_MAX;
        // as far back as the floor goes while the head still shows below the top edge
        for (zMin = FLOOR_Z_MIN; zMin < 0; zMin += 0.05) {
          v.set(0, NOVICE_HEIGHT, zMin).project(camera);
          if ((-v.y * 0.5 + 0.5) * h >= 2) break;
        }
        for (; zMax > 0; zMax -= 0.05) {
          v.set(0, -0.05, zMax + NAME_GAP).project(camera);
          if ((-v.y * 0.5 + 0.5) * h <= h - 26) break;
        }
        zMax = Math.max(zMax, zMin + 0.1);
        if (reduced.matches) frame(2, 0.016);
      }

      const tag = (name: string, own: boolean, you: string) => (own ? `${name} (${you})` : name);

      function discard(uid: string, body: Body) {
        scene.remove(body.tieu.root);
        // the materials are shared, and go with `sh`
        body.tieu.root.traverse((o) => (o as ThreeNS.Mesh).geometry?.dispose());
        body.label.remove();
        bodies.delete(uid);
      }

      /** Who is drawn, and how: a novice for each visitor in this room, rebuilt when they sit or stand. */
      function sync() {
        const now = latest.current;
        const here = new Map<string, { sitting: boolean; nx: number; z: number }>();
        for (const [uid, p] of poses.current)
          if (p.room === room && visitors.current.has(uid) && !(now.skipSeated && p.stance === "sit"))
            here.set(uid, { sitting: p.stance === "sit", nx: p.nx, z: p.z });
        for (const [uid, body] of bodies) if (!here.has(uid)) discard(uid, body);
        for (const [uid, at] of here) {
          const own = uid === now.me;
          let body = bodies.get(uid);
          if (body && (body.sitting !== at.sitting || body.tieu.spec.pose !== (at.sitting ? "sit" : now.standing))) {
            // keep the place and heading across the change, so that standing up does not jump
            const keep = { nx: body.nx, z: body.z, heading: body.heading };
            discard(uid, body);
            body = undefined;
            const made = make(uid, at.sitting, own, now);
            bodies.set(uid, { ...made, ...keep });
            continue;
          }
          if (body) continue;
          // a newcomer appears where they are, rather than walking in from nowhere
          bodies.set(uid, { ...make(uid, at.sitting, own, now), nx: at.nx, z: at.z, heading: 0 });
        }
      }

      function make(uid: string, sitting: boolean, own: boolean, now: typeof latest.current) {
        const live: Live = { breath: now.breath, pulse: 0, bow: own ? now.bow : 0, lit: now.lit };
        const tieu = build(THREE, { pose: sitting ? "sit" : now.standing, x: 0, you: own, scale: NOVICE_SCALE }, hashUid(uid) % 12, sh, live);
        scene.add(tieu.root);
        const name = visitors.current.get(uid)?.name ?? "";
        const span = document.createElement("span");
        span.textContent = tag(name, own, now.you);
        span.className = `absolute top-0 left-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs shadow-sm ${own ? "bg-gold font-semibold text-wood-dark" : "bg-ivory/90 text-wood"}`;
        labels.append(span);
        return { tieu, live, sitting, nx: 0, z: 0, heading: 0, label: span, name };
      }

      /** Name tags stay inside the stage. Where two would collide, one is lifted above the other. */
      function placeLabels() {
        const placed: { x: number; y: number; half: number }[] = [];
        const order = [...bodies].sort(([a]) => (a === latest.current.me ? -1 : 1));
        for (const [, b] of order) {
          const at = b.tieu.root.position;
          v.set(at.x, -0.05, at.z + NAME_GAP).project(camera);
          const half = b.label.offsetWidth / 2;
          const tall = b.label.offsetHeight;
          const x = clamp((v.x * 0.5 + 0.5) * w, half + 2, w - half - 2);
          let y = Math.min((-v.y * 0.5 + 0.5) * h, h - tall - 5);
          for (let i = 0; i < placed.length; i++) {
            const p = placed[i];
            if (Math.abs(p.x - x) < p.half + half + 2 && Math.abs(p.y - y) < tall + 1) {
              y = p.y - tall - 2;
              i = -1;
            }
          }
          placed.push({ x, y, half });
          b.label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, 4px)`;
        }
      }

      function frame(t: number, dt: number) {
        sync();
        const now = latest.current;
        marker.visible = false;
        for (const [uid, b] of bodies) {
          const goal = poses.current.get(uid)!;
          const toZ = clamp(goal.z, zMin, zMax);
          const edge = reach(toZ, b.sitting);
          const to = { nx: clamp(goal.nx, -edge, edge), z: toZ };
          let walking = false;
          // A place that is not a number would hide this novice for good (every sum from it stays NaN).
          if (!Number.isFinite(b.nx) || !Number.isFinite(b.z)) {
            b.nx = to.nx;
            b.z = to.z;
          }
          // The name may reach us after the novice does: keep the tag in step.
          const name = visitors.current.get(uid)?.name ?? "";
          if (name !== b.name) {
            b.name = name;
            b.label.textContent = tag(name, uid === now.me, now.you);
          }
          if (b.sitting) {
            // a seated novice stays put, and takes its place if it was moved while out of sight
            b.nx = to.nx;
            b.z = to.z;
          } else {
            const x = b.nx * halfWidth(b.z);
            const dx = to.nx * halfWidth(to.z) - x;
            const dz = to.z - b.z;
            const dist = Math.hypot(dx, dz);
            const stride = WALK_SPEED * dt;
            if (reduced.matches || dist <= stride) {
              b.nx = to.nx;
              b.z = to.z;
            } else {
              b.z += (dz / dist) * stride;
              b.nx = (x + (dx / dist) * stride) / halfWidth(b.z);
              walking = true;
            }
            // face the way you walk, then turn back to the viewer
            const want = walking ? Math.atan2(dx, dz) : 0;
            b.heading += Math.atan2(Math.sin(want - b.heading), Math.cos(want - b.heading)) * Math.min(1, dt * 10);
          }
          if (b.sitting) b.heading += (0 - b.heading) * Math.min(1, dt * 10);
          const { root } = b.tieu;
          root.position.set(b.nx * halfWidth(b.z), 0, b.z);
          root.rotation.y = b.heading;
          if (uid === now.me) {
            b.live.bow = now.bow;
            if (walking) {
              marker.visible = true;
              marker.position.set(to.nx * halfWidth(to.z), 0.03, to.z);
              marker.scale.setScalar(1 + 0.15 * Math.sin(t * 8));
            }
          }
          b.live.lit = now.lit;
          b.live.breath = now.breath;
          v.set(root.position.x, 0, root.position.z).project(camera);
          b.tieu.update(t, dt, b.live, look, v.x, walking);
        }
        placeLabels();
        renderer.render(scene, camera);
      }

      const ro = new ResizeObserver(layout);
      ro.observe(el);
      const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { rootMargin: "120px" });
      io.observe(el);

      // The stage sits over other scenery, so it never takes clicks itself: read them from the window.
      function toNdc(e: PointerEvent) {
        const r = el!.getBoundingClientRect();
        return {
          x: ((e.clientX - r.left) / r.width) * 2 - 1,
          y: -(((e.clientY - r.top) / r.height) * 2 - 1),
          inside: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom,
        };
      }
      /** Only this room's own scenery counts, not controls or anything floating over it. */
      function accepts(e: PointerEvent) {
        const target = e.target as Element;
        return toNdc(e).inside && !target.closest(NO_WALK) && !!el!.closest("section")?.contains(target);
      }
      /** Sends our novice to the place on the floor under the pointer. */
      function walkUnder(e: PointerEvent) {
        const p = toNdc(e);
        if (!latest.current.me) return;
        ray.setFromCamera(new THREE.Vector2(p.x, p.y), camera);
        const { origin, direction } = ray.ray;
        // above the horizon there is no floor, so walk to the back
        const hit = direction.y < -1e-4 ? origin.z - (direction.z * origin.y) / direction.y : zMin;
        const z = clamp(hit, zMin, zMax);
        const edge = reach(z, false);
        latest.current.walkTo(clamp(p.x, -edge, edge), z);
        if (reduced.matches) frame(2, 0.016);
      }
      /** A click or tap on the stage: a novice bows, and the floor is somewhere to walk to. */
      function tap(e: PointerEvent) {
        const p = toNdc(e);
        ray.setFromCamera(new THREE.Vector2(p.x, p.y), camera);
        const hit = ray.intersectObjects([...bodies.values()].map((b) => b.tieu.hit), false)[0];
        if (hit) [...bodies.values()].find((b) => b.tieu.hit === hit.object)?.tieu.bowNow();
        else walkUnder(e);
        if (reduced.matches) frame(2, 0.016);
      }
      const onMove = (e: PointerEvent) => {
        const p = toNdc(e);
        look = { x: p.x, y: p.y };
      };
      window.addEventListener("pointermove", onMove);
      const unwatch = watchFloorGestures(el, { accepts, onTap: tap, onDrag: walkUnder });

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
      // With reduced motion nothing animates, but other visitors still stand, sit and move about.
      if (reduced.matches) timer = setInterval(() => visible && frame(2, 0.016), 500);
      else raf = requestAnimationFrame(loop);

      dispose = () => {
        cancelAnimationFrame(raf);
        clearInterval(timer);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onMove);
        unwatch();
        for (const [uid, body] of bodies) discard(uid, body);
        marker.geometry.dispose();
        (marker.material as ThreeNS.Material).dispose();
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
  }, [room, camKey, poses, visitors]);

  return <div ref={host} role="img" aria-label={label} className={`pointer-events-none ${className ?? "relative"}`} />;
}
