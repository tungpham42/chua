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

/** How fast novices walk, in scene units per second (the same as TieuStage). */
const WALK_SPEED = 2.2;
/** How far a roaming stage looks down on its floor, in radians. */
const ROAM_TILT = 0.3;
/** Height of a standing novice in scene units, which keeps its head on stage at the top edge. */
const NOVICE_HEIGHT = 2.1;
/** Room under the lowest novice for its name tag, in pixels. */
const TAG_ROOM = 34;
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
  standing = "greet",
  skipSeated = false,
  roam = false,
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
  /** How a standing novice looks: greeting with joined palms, or praying. */
  standing?: Extract<Look, "greet" | "pray">;
  /** Leave out those who sit, because the room seats them elsewhere (the hall's cushions). */
  skipSeated?: boolean;
  /**
   * The floor is the whole stage, however tall: novices walk from its bottom up to its top edge and keep
   * one size everywhere. Without it the floor is seen in perspective (and `camera` applies).
   */
  roam?: boolean;
  className?: string;
  camera?: { y?: number; z?: number; look?: number; fov?: number };
}) {
  const host = useRef<HTMLDivElement>(null);
  const { me, poses, visitors, walkTo, enterRoom } = useCourtyard();
  const latest = useRef({ me, you, bow, lit, standing, skipSeated, walkTo });
  useEffect(() => {
    latest.current = { me, you, bow, lit, standing, skipSeated, walkTo };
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
      const camera = roam ? new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 600) : new THREE.PerspectiveCamera(fov, 1, 0.1, 50);
      if (roam) {
        // far enough back that the whole depth of a very tall floor stays in front of the camera
        camera.position.set(0, 300 * Math.sin(ROAM_TILT), 300 * Math.cos(ROAM_TILT));
        camera.lookAt(0, 0, 0);
      } else {
        camera.position.set(0, cam.y ?? 1.5, cam.z ?? 7.5);
        camera.lookAt(0, cam.look ?? 0.9, 0);
      }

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
      // roaming only: pixels to one scene unit, and the screen heights the back and front of the floor map to
      let unit = 68;
      let top = 0;
      let bottom = 1;
      const perUnitZ = () => (bottom - top) / (FLOOR_Z_MAX - FLOOR_Z_MIN);
      const feetAt = (z: number) => top + (z - FLOOR_Z_MIN) * perUnitZ();

      /**
       * A place is kept as nx (-1 to 1 across) and z (FLOOR_Z_MIN at the back to FLOOR_Z_MAX at the front).
       * Walking is measured on the ground, as x and depth d in scene units; worldZ is where that is drawn.
       */
      const floor = roam
        ? {
            x: (nx: number) => (nx * w) / 2 / unit,
            nx: (x: number) => (x * 2 * unit) / w,
            d: (z: number) => feetAt(z) / unit,
            z: (d: number) => FLOOR_Z_MIN + (d * unit - top) / perUnitZ(),
            worldZ: (z: number) => (feetAt(z) - h / 2) / (unit * Math.sin(ROAM_TILT)),
            fromWorldZ: (wz: number) => FLOOR_Z_MIN + (wz * unit * Math.sin(ROAM_TILT) + h / 2 - top) / perUnitZ(),
            halfWidth: () => w / 2 / unit,
          }
        : {
            x: (nx: number, z: number) => nx * depthAt(z) * tanHalf * aspect(),
            nx: (x: number, z: number) => x / (depthAt(z) * tanHalf * aspect()),
            d: (z: number) => z,
            z: (d: number) => d,
            worldZ: (z: number) => z,
            fromWorldZ: (wz: number) => wz,
            halfWidth: (z: number) => depthAt(z) * tanHalf * aspect(),
          };
      const aspect = () => w / h;

      function layout() {
        w = el!.clientWidth || 1;
        h = el!.clientHeight || 1;
        // a whole room can be very tall: keep the drawing buffer within what phones can hold
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2, 4096 / Math.max(w, h)));
        renderer.setSize(w, h, false);
        if (camera instanceof THREE.OrthographicCamera) {
          unit = w < 640 ? 52 : 68;
          camera.left = -w / 2 / unit;
          camera.right = w / 2 / unit;
          camera.top = h / 2 / unit;
          camera.bottom = -h / 2 / unit;
          top = NOVICE_HEIGHT * Math.cos(ROAM_TILT) * unit;
          bottom = Math.max(top + 1, h - TAG_ROOM);
        } else camera.aspect = aspect();
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
        zMin = FLOOR_Z_MIN;
        zMax = FLOOR_Z_MAX;
        if (!roam) {
          for (; zMax > 0; zMax -= 0.05) {
            v.set(0, -0.05, zMax + 0.3).project(camera);
            if ((-v.y * 0.5 + 0.5) * h <= h - 26) break;
          }
          zMax = Math.max(zMax, zMin + 0.1);
        }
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
        const live: Live = { breath: null, pulse: 0, bow: own ? now.bow : 0, lit: now.lit };
        const tieu = build(THREE, { pose: sitting ? "sit" : now.standing, x: 0, you: own }, hashUid(uid) % 12, sh, live);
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
          v.set(at.x, -0.05, at.z + 0.3).project(camera);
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
          const to = { nx: clamp(goal.nx, -1, 1), z: clamp(goal.z, zMin, zMax) };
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
            const x = floor.x(b.nx, b.z);
            const d = floor.d(b.z);
            const dx = floor.x(to.nx, to.z) - x;
            const dz = floor.d(to.z) - d;
            const dist = Math.hypot(dx, dz);
            const stride = WALK_SPEED * dt;
            if (reduced.matches || dist <= stride) {
              b.nx = to.nx;
              b.z = to.z;
            } else {
              const z = floor.z(d + (dz / dist) * stride);
              b.nx = floor.nx(x + (dx / dist) * stride, z);
              b.z = z;
              walking = true;
            }
            // face the way you walk, then turn back to the viewer
            const want = walking ? Math.atan2(dx, dz) : 0;
            b.heading += Math.atan2(Math.sin(want - b.heading), Math.cos(want - b.heading)) * Math.min(1, dt * 10);
          }
          if (b.sitting) b.heading += (0 - b.heading) * Math.min(1, dt * 10);
          const { root } = b.tieu;
          root.position.set(floor.x(b.nx, b.z), 0, floor.worldZ(b.z));
          root.rotation.y = b.heading;
          if (uid === now.me) {
            b.live.bow = now.bow;
            if (walking) {
              marker.visible = true;
              marker.position.set(floor.x(to.nx, to.z), 0.03, floor.worldZ(to.z));
              marker.scale.setScalar(1 + 0.15 * Math.sin(t * 8));
            }
          }
          b.live.lit = now.lit;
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
        const hit = direction.y < -1e-4 ? floor.fromWorldZ(origin.z - (direction.z * origin.y) / direction.y) : zMin;
        const z = clamp(hit, zMin, zMax);
        const edge = Math.max(0.5, 1 - 0.7 / floor.halfWidth(z));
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
      const unwatch = watchFloorGestures(el, { accepts, onTap: tap, onDrag: walkUnder, selectable: roam });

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
  }, [room, roam, camKey, poses, visitors]);

  return <div ref={host} role="img" aria-label={label} className={`pointer-events-none ${className ?? "relative"}`} />;
}
