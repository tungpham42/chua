"use client";
import { useEffect, useRef } from "react";
import type * as ThreeNS from "three";

// Cartoon 3D novice monks (chú tiểu). Each one stands for a guest of the temple.
// Built from primitives with toon shading and an ink outline, so there are no model files to download.
// three.js is imported on demand, and only once the stage scrolls into view.
// The visitor's own novice walks to wherever the stage is clicked or tapped.

export type T = typeof ThreeNS;

export type Pose = "greet" | "sweep" | "stroll" | "chant" | "sit" | "pray";

export type TieuSpec = {
  pose: Pose;
  /** Horizontal place on the stage, -1 (left edge) to 1 (right edge). */
  x: number;
  /** Depth: bigger is closer to the viewer. */
  z?: number;
  /** Name shown under the feet. */
  name?: string;
  /** The novice that stands for the person looking at the page. */
  you?: boolean;
  scale?: number;
};

export type Live = { breath: number | null; pulse: number; bow: number; lit: boolean };

/** A place on the floor: nx is its horizontal place on screen (-1 to 1), so it survives a resize. */
type Spot = { nx: number; z: number };

type Props = {
  tieus: TieuSpec[];
  label: string;
  className?: string;
  /** Height of the camera, its distance, and the height it looks at. */
  camera?: { y?: number; z?: number; look?: number; fov?: number };
  /** 0 to 1 chest rise for seated novices. Leave out for a slow idle breath. */
  breath?: number | null;
  /** When this number goes up, novices at a wooden fish strike it. */
  pulse?: number;
  /** When this number goes up, standing novices bow. */
  bow?: number;
  /** Whether the incense held by praying novices is lit. */
  lit?: boolean;
};

const SKINS = ["#f4d2ad", "#e9b98c", "#d9a273", "#f7dcc0"];
const ROBES = ["#a2723f", "#8f6038", "#9b6b3f"];
const SASHES = ["#4f7d4a", "#d9a441", "#fbf5e6", "#c8664a"];
const INK = 0x3a2212;
const UP = { x: 0, y: 1, z: 0 };
/** How fast the visitor's novice walks, in scene units per second. */
const WALK_SPEED = 2.2;
/** Clicks on these keep their own meaning and never move the novice. */
export const NO_WALK = "a, button, input, select, textarea, label, summary, [role=button], [data-no-walk]";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export type Shared = {
  mat: (color: string) => ThreeNS.MeshToonMaterial;
  outline: ThreeNS.MeshBasicMaterial;
  shadow: ThreeNS.CanvasTexture;
  dispose: () => void;
};

export function shared(THREE: T): Shared {
  const gradient = new THREE.DataTexture(new Uint8Array([120, 190, 255]), 3, 1, THREE.RedFormat);
  gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
  gradient.needsUpdate = true;
  const cache = new Map<string, ThreeNS.MeshToonMaterial>();
  const outline = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  rg.addColorStop(0, "rgba(68,41,26,.38)");
  rg.addColorStop(1, "rgba(68,41,26,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, 64, 64);
  const shadow = new THREE.CanvasTexture(c);

  return {
    mat: (color) => {
      let m = cache.get(color);
      if (!m) cache.set(color, (m = new THREE.MeshToonMaterial({ color, gradientMap: gradient })));
      return m;
    },
    outline,
    shadow,
    dispose: () => {
      gradient.dispose();
      shadow.dispose();
      outline.dispose();
      cache.forEach((m) => m.dispose());
    },
  };
}

export type Tieu = {
  root: ThreeNS.Group;
  hit: ThreeNS.Object3D;
  spec: TieuSpec;
  label: HTMLElement | null;
  baseX: number;
  bowNow: () => void;
  update: (t: number, dt: number, live: Live, look: { x: number; y: number } | null, ndcX: number, walking?: boolean) => void;
};

export function build(THREE: T, spec: TieuSpec, idx: number, sh: Shared, live: Live): Tieu {
  const { pose } = spec;
  const seated = pose === "sit" || pose === "chant";
  const skin = SKINS[idx % SKINS.length];
  const robeColor = ROBES[idx % ROBES.length];
  const sashColor = spec.you ? "#4f7d4a" : SASHES[(idx + 1) % SASHES.length];

  const root = new THREE.Group();
  root.position.z = spec.z ?? 0;
  root.scale.setScalar(spec.scale ?? 1);

  /** A solid with an ink outline: the cartoon look. */
  const solid = (geo: ThreeNS.BufferGeometry, color: string, out = 1.05) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, sh.mat(color)));
    if (out) {
      const o = new THREE.Mesh(geo, sh.outline);
      o.scale.setScalar(out);
      g.add(o);
    }
    return g;
  };

  // ground shadow, and a golden ring under the visitor's own novice
  const blob = new THREE.Mesh(
    new THREE.CircleGeometry(0.85, 24),
    new THREE.MeshBasicMaterial({ map: sh.shadow, transparent: true, depthWrite: false }),
  );
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.012;
  root.add(blob);
  let ring: ThreeNS.Mesh | null = null;
  if (spec.you) {
    ring = new THREE.Mesh(
      new THREE.RingGeometry(0.74, 0.86, 40),
      new THREE.MeshBasicMaterial({ color: "#d9a441", transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    root.add(ring);
  }

  let lift = 0;
  if (seated) {
    lift = 0.12;
    const cushion = solid(new THREE.CylinderGeometry(0.64, 0.68, 0.12, 28), "#e6cf8f", 1.04);
    cushion.position.y = 0.06;
    root.add(cushion);
  }

  const HIP = 0.4;
  const pivot = new THREE.Group();
  pivot.position.y = HIP + lift;
  const inner = new THREE.Group();
  inner.position.y = -HIP;
  pivot.add(inner);
  root.add(pivot);

  // robe, sash, collar
  const profile = seated
    ? [[0, 0], [0.72, 0], [0.7, 0.1], [0.52, 0.3], [0.34, 0.58], [0.25, 0.74], [0, 0.74]]
    : [[0, 0], [0.46, 0], [0.44, 0.12], [0.38, 0.45], [0.3, 0.75], [0.24, 0.86], [0, 0.86]];
  const neckY = seated ? 0.74 : 0.86;
  inner.add(solid(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 28), robeColor, 1.04));
  const sashY = seated ? 0.28 : 0.42;
  const sashR = seated ? 0.54 : 0.385;
  const sash = solid(new THREE.TorusGeometry(sashR, 0.05, 10, 32), sashColor, 1.1);
  sash.rotation.x = Math.PI / 2;
  sash.position.y = sashY;
  inner.add(sash);
  const knot = solid(new THREE.SphereGeometry(0.075, 12, 10), sashColor, 1.1);
  knot.position.set(0.12, sashY, sashR);
  inner.add(knot);
  const collar = solid(new THREE.TorusGeometry(0.24, 0.05, 10, 24), "#f6ecd0", 1.1);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = neckY - 0.01;
  inner.add(collar);
  const neck = solid(new THREE.CylinderGeometry(0.11, 0.13, 0.2, 12), skin, 1.1);
  neck.position.y = neckY + 0.04;
  inner.add(neck);

  // head: round, shaven, big eyes
  const headPivot = new THREE.Group();
  headPivot.position.y = neckY + 0.42;
  inner.add(headPivot);
  const head = solid(new THREE.SphereGeometry(0.5, 28, 20), skin, 1.035);
  head.scale.set(1, 0.94, 0.96);
  headPivot.add(head);
  for (const s of [-1, 1]) {
    const ear = solid(new THREE.SphereGeometry(0.09, 10, 8), skin, 1.1);
    ear.scale.set(0.5, 1, 0.8);
    ear.position.set(s * 0.49, -0.03, 0);
    headPivot.add(ear);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial({ color: "#f19a86", transparent: true, opacity: 0.75 }));
    cheek.scale.set(1.1, 0.7, 0.3);
    cheek.position.set(s * 0.3, -0.12, 0.4);
    headPivot.add(cheek);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.018, 0.02), new THREE.MeshBasicMaterial({ color: INK }));
    brow.position.set(s * 0.17, 0.16, 0.45);
    brow.rotation.z = s * -0.12;
    headPivot.add(brow);
  }
  const eyes: ThreeNS.Group[] = [];
  for (const s of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(s * 0.17, 0.04, 0.43);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshBasicMaterial({ color: "#2a1810" }));
    ball.scale.set(1, 1.25, 0.6);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
    shine.position.set(0.02, 0.03, 0.05);
    eye.add(ball, shine);
    headPivot.add(eye);
    eyes.push(eye);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshToonMaterial({ color: "#e2a77f" }));
  nose.position.set(0, -0.04, 0.48);
  headPivot.add(nose);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 6, 20, Math.PI), new THREE.MeshBasicMaterial({ color: "#8a3a2a" }));
  mouth.rotation.z = Math.PI;
  mouth.position.set(0, -0.1, 0.465);
  headPivot.add(mouth);

  // arms are two capsules re-aimed each frame between shoulder and hand
  const shoulderY = neckY - 0.1;
  const shoulders = [new THREE.Vector3(-0.26, shoulderY, 0.02), new THREE.Vector3(0.26, shoulderY, 0.02)];
  const arms = shoulders.map(() => solid(new THREE.CapsuleGeometry(0.085, 1, 4, 10), robeColor, 1.06));
  const hands = shoulders.map(() => solid(new THREE.SphereGeometry(0.08, 12, 10), skin, 1.1));
  inner.add(...arms, ...hands);
  const handTo = [new THREE.Vector3(), new THREE.Vector3()];
  const upV = new THREE.Vector3(UP.x, UP.y, UP.z);
  const tmp = new THREE.Vector3();
  const dir = new THREE.Vector3();
  function aim(i: number) {
    const a = arms[i];
    const from = shoulders[i];
    const to = handTo[i];
    a.position.copy(from).add(to).multiplyScalar(0.5);
    dir.copy(to).sub(from);
    const len = dir.length();
    a.quaternion.setFromUnitVectors(upV, dir.normalize());
    a.scale.set(1, len / 1.17, 1);
    hands[i].position.copy(to);
  }

  // feet
  const feet = [-1, 1].map((s) => {
    const f = solid(new THREE.SphereGeometry(0.1, 10, 8), seated ? skin : "#5b3a22", 1.1);
    f.scale.set(1, 0.6, 1.5);
    f.position.set(s * (seated ? 0.2 : 0.15), seated ? 0.12 : 0.05, seated ? 0.64 : 0.22);
    inner.add(f);
    return f;
  });

  // pose props
  let broom: ThreeNS.Group | null = null;
  let mo: ThreeNS.Group | null = null;
  let mallet: ThreeNS.Group | null = null;
  const tipMat = new THREE.MeshBasicMaterial({ color: "#6b5a4a" });
  if (pose === "sweep") {
    broom = new THREE.Group();
    broom.position.set(0.12, 0.02, 0.78);
    const handle = solid(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 8), "#a67c52", 1.2);
    handle.position.set(-0.12, 0.72, -0.34);
    handle.rotation.set(-0.43, 0, 0.16);
    const brush = solid(new THREE.ConeGeometry(0.2, 0.34, 12), "#d9b86a", 1.08);
    brush.position.set(0, 0.17, 0);
    broom.add(handle, brush);
    inner.add(broom);
  } else if (pose === "chant") {
    mo = new THREE.Group();
    mo.position.set(0, lift + 0.3, 0.9);
    const body = solid(new THREE.SphereGeometry(0.24, 18, 14), "#b5651d", 1.07);
    body.scale.set(1.05, 0.85, 0.9);
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.02), new THREE.MeshBasicMaterial({ color: INK }));
    slit.position.set(0, -0.02, 0.2);
    mo.add(body, slit);
    root.add(mo);
    mallet = new THREE.Group();
    const stick = solid(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8), "#a67c52", 1.2);
    stick.position.y = 0.2;
    const ball = solid(new THREE.SphereGeometry(0.055, 10, 8), "#d9a441", 1.1);
    ball.position.y = -0.06;
    mallet.add(stick, ball);
    inner.add(mallet);
  } else if (pose === "pray") {
    const sticks = new THREE.Group();
    for (const dx of [-0.04, 0, 0.04]) {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 6), new THREE.MeshBasicMaterial({ color: "#c9974f" }));
      s.position.set(dx, 0.22, 0);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), tipMat);
      tip.position.set(dx, 0.47, 0);
      sticks.add(s, tip);
    }
    sticks.position.set(0, 0.62, 0.32);
    sticks.rotation.x = -0.25;
    inner.add(sticks);
  }

  // invisible, taller box that catches clicks and taps
  const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.9, 8), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.y = 0.95;
  root.add(hit);

  // animation state
  const phase = idx * 1.7;
  let bowStart = -10;
  let lastTap = -10;
  let nextTap = 1.2 + idx * 0.7;
  let nextBlink = 2 + idx;
  let blinkStart = -1;
  let seenPulse = live.pulse;
  let seenBow = live.bow;
  let heading = 0;
  let breathNow = 0.5;
  const baseX = spec.x;

  function bowNow() {
    bowStart = -999; // replaced below by the time of the next update
    pendingBow = true;
  }
  let pendingBow = false;

  function update(t: number, dt: number, lv: Live, look: { x: number; y: number } | null, ndcX: number, walking: boolean) {
    if (pendingBow) {
      bowStart = t;
      pendingBow = false;
    }
    if (lv.bow !== seenBow) {
      seenBow = lv.bow;
      if (!seated) bowStart = t;
    }
    if (lv.pulse !== seenPulse) {
      seenPulse = lv.pulse;
      lastTap = t;
      nextTap = t + 2.2;
    }

    // blinking
    if (t > nextBlink) {
      blinkStart = t;
      nextBlink = t + 2.5 + Math.abs(Math.sin(t * 7.3 + phase)) * 3;
    }
    const b = blinkStart >= 0 ? clamp(1 - Math.sin(clamp((t - blinkStart) / 0.16, 0, 1) * Math.PI), 0.08, 1) : 1;
    const eyeY = pose === "sit" ? 0.12 : b;
    for (const e of eyes) e.scale.y = eyeY;

    // bowing: a slow "xá" every so often for greeters and pray-ers, and whenever the visitor acts
    if (!walking && (pose === "greet" || pose === "pray") && t > 3 + idx * 2.3 && (t + idx * 2.3) % 9 < 0.05) bowStart = t;
    const bp = clamp((t - bowStart) / 1.8, 0, 1);
    const bowAng = bp > 0 && bp < 1 ? Math.sin(bp * Math.PI) * 0.55 : 0;
    pivot.rotation.x = bowAng;

    // head follows the pointer
    let yaw = 0;
    let pitch = 0;
    if (look && pose !== "sit" && !walking) {
      yaw = clamp(look.x - ndcX, -1, 1) * 0.55;
      pitch = clamp(-(look.y - 0.1), -1, 1) * 0.2;
    }
    if (pose === "chant") pitch = 0.22;
    if (pose === "sit") pitch = 0.14;
    headPivot.rotation.y += (yaw - headPivot.rotation.y) * Math.min(1, dt * 5);
    headPivot.rotation.x += (pitch - headPivot.rotation.x) * Math.min(1, dt * 5);
    headPivot.rotation.z = Math.sin(t * 0.7 + phase) * 0.03;

    // idle breath
    const want = pose === "sit" && lv.breath !== null ? clamp((lv.breath - 0.55) / 0.45, 0, 1) : 0.5 + 0.5 * Math.sin(t * (pose === "sit" ? 0.8 : 1.5) + phase);
    breathNow += (want - breathNow) * Math.min(1, dt * (pose === "sit" ? 1.2 : 6));
    const breath = breathNow;
    const amp = pose === "sit" ? 0.045 : 0.014;
    inner.scale.set(1 + amp * 0.5 * breath, 1 + amp * breath, 1 + amp * 0.5 * breath);

    pivot.position.y = HIP + lift;
    mouth.scale.y = 1;
    const step = t * (walking ? 9 : 4) + phase;
    /** One walking step: a little bob, and the feet taking turns. */
    const walk = () => {
      pivot.position.y += Math.abs(Math.sin(step)) * 0.05;
      feet.forEach((f, i) => {
        const s = i ? -1 : 1;
        f.position.z = 0.1 + Math.sin(step) * 0.2 * s;
        f.position.y = 0.05 + Math.max(0, Math.cos(step) * s) * 0.09;
      });
    };
    const swingArms = () => {
      handTo[0].set(-0.34, 0.58, 0.1 + Math.sin(step) * 0.2);
      handTo[1].set(0.34, 0.58, 0.1 - Math.sin(step) * 0.2);
    };
    // feet go back under the robe once a walker stops
    if (!seated && !walking)
      feet.forEach((f) => {
        f.position.y = 0.05;
        f.position.z = 0.22;
      });
    const joined = (lift2 = 0) => {
      handTo[0].set(-0.05, 0.64 + lift2, 0.3);
      handTo[1].set(0.05, 0.64 + lift2, 0.3);
    };

    switch (pose) {
      case "greet": {
        if (walking) swingArms();
        else joined(breath * 0.01);
        break;
      }
      case "pray": {
        joined(0.02);
        tipMat.color.set(lv.lit ? "#ff7a3c" : "#6b5a4a");
        break;
      }
      case "stroll": {
        const w = t * 0.4 + phase;
        const mv = Math.cos(w);
        const target = mv > 0 ? Math.PI / 2 : -Math.PI / 2;
        heading += (target - heading) * Math.min(1, dt * 3);
        root.rotation.y = heading;
        root.position.x = rootX + Math.sin(w) * 0.9;
        walk();
        swingArms();
        break;
      }
      case "sweep": {
        const sw = Math.sin(t * 2.2 + phase);
        broom!.rotation.y = sw * 0.5;
        broom!.updateMatrix();
        handTo[0].set(-0.17, 1.05, -0.4).applyMatrix4(broom!.matrix);
        handTo[1].set(-0.14, 0.7, -0.27).applyMatrix4(broom!.matrix);
        pivot.rotation.x += 0.12 + 0.04 * Math.abs(sw);
        break;
      }
      case "chant": {
        const since = t - lastTap;
        if (t > nextTap) {
          lastTap = t;
          nextTap = t + 1.7;
        }
        const down = since < 0.12;
        const targetY = down ? 0.46 : 0.66;
        handTo[1].set(0.2, handTo[1].y + (targetY - handTo[1].y) * 0.4 || targetY, 0.62);
        handTo[0].set(-0.1, 0.5, 0.32);
        mallet!.position.copy(handTo[1]).add(tmp.set(0, -0.02, 0.1));
        mallet!.rotation.x = Math.PI / 2 - 0.2;
        mo!.scale.setScalar(1 - 0.07 * Math.exp(-Math.max(since, 0) * 18));
        mouth.scale.y = 1 + 2.4 * (0.5 + 0.5 * Math.sin(t * 8 + phase));
        break;
      }
      case "sit": {
        handTo[0].set(-0.09, 0.36, 0.4);
        handTo[1].set(0.09, 0.36, 0.4);
        break;
      }
    }
    if (walking) walk();
    aim(0);
    aim(1);
    if (ring) (ring.material as ThreeNS.MeshBasicMaterial).opacity = 0.55 + 0.3 * Math.sin(t * 2.4);
  }
  let rootX = 0;
  const api: Tieu = {
    root,
    hit,
    spec,
    label: null,
    baseX,
    bowNow,
    update: (t, dt, lv, look, ndcX, walking = false) => {
      rootX = pose === "stroll" ? api.root.userData.baseWorldX ?? 0 : rootX;
      update(t, dt, lv, look, ndcX, walking);
    },
  };
  handTo[1].set(0.2, 0.66, 0.62);
  return api;
}

export default function TieuStage({ tieus, label, className, camera, breath = null, pulse = 0, bow = 0, lit = false }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const live = useRef<Live>({ breath, pulse, bow, lit });
  useEffect(() => {
    live.current = { breath, pulse, bow, lit };
  });
  const key = JSON.stringify([tieus, camera]);
  // Where the visitor has walked to. Kept outside the scene, which is rebuilt when names arrive.
  const spot = useRef<Spot | null>(null);
  const goal = useRef<Spot | null>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined;
    let cancelled = false;
    let visible = false;
    let loading = false;
    let start: (() => void) | undefined;

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          if (!dispose) {
            if (!loading) init();
          }
          else start?.();
        }
      },
      { rootMargin: "120px" },
    );
    io.observe(el);

    async function init() {
      loading = true;
      const THREE = await import("three");
      if (cancelled || !el) return;
      const specs: TieuSpec[] = JSON.parse(key)[0];
      const cam = JSON.parse(key)[1] ?? {};

      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
      el.prepend(renderer.domElement);

      const scene = new THREE.Scene();
      scene.add(new THREE.HemisphereLight("#fff3d6", "#c9a66b", 1.5));
      const sun = new THREE.DirectionalLight("#ffe2b0", 2.2);
      sun.position.set(2.5, 5, 4);
      scene.add(sun);

      const fov = cam.fov ?? 28;
      const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 50);
      camera.position.set(0, cam.y ?? 1.5, cam.z ?? 7.5);
      const lookY = cam.look ?? 0.9;
      camera.lookAt(0, lookY, 0);

      const sh = shared(THREE);
      const labels = document.createElement("div");
      labels.className = "pointer-events-none absolute inset-0 overflow-hidden";
      el.append(labels);
      const crowd = specs.map((s, i) => {
        const tieu = build(THREE, s, i, sh, live.current);
        scene.add(tieu.root);
        if (s.name) {
          const span = document.createElement("span");
          span.textContent = s.name;
          span.className = `absolute top-0 left-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs shadow-sm ${s.you ? "bg-gold font-semibold text-wood-dark" : "bg-ivory/90 text-wood"}`;
          labels.append(span);
          tieu.label = span;
        }
        return tieu;
      });

      // The visitor's novice. A seated one stands up to walk, so it has a second, standing figure.
      const you = crowd.find((c) => c.spec.you);
      let walker: Tieu | null = null;
      if (you?.spec.pose === "sit") {
        walker = build(THREE, { ...you.spec, pose: "greet", name: undefined }, crowd.indexOf(you), sh, live.current);
        walker.root.visible = false;
        scene.add(walker.root);
      }
      const marker = new THREE.Mesh(
        new THREE.RingGeometry(0.2, 0.28, 32),
        new THREE.MeshBasicMaterial({ color: "#fbf5e6", transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }),
      );
      marker.rotation.x = -Math.PI / 2;
      marker.visible = false;
      scene.add(marker);

      const ray = new THREE.Raycaster();
      const v = new THREE.Vector3();
      let w = 1;
      let h = 1;
      let halfW = 3;
      let look: { x: number; y: number } | null = null;
      const forward = camera.getWorldDirection(new THREE.Vector3());
      const tanHalf = Math.tan((fov * Math.PI) / 360);
      /** How far the floor at z is from the camera, along its line of sight. */
      const depthAt = (z: number) => -camera.position.y * forward.y + (z - camera.position.z) * forward.z;
      const worldX = (s: Spot) => s.nx * depthAt(s.z) * tanHalf * camera.aspect;
      // how far back and how near the visitor may walk
      const zMin = -1.5;
      let zMax = 0;

      function layout() {
        w = el!.clientWidth || 1;
        h = el!.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        halfW = tanHalf * (cam.z ?? 7.5) * camera.aspect;
        for (const t of crowd) {
          const x = clamp(t.baseX * halfW * 0.8, -4.2, 4.2);
          t.root.position.x = x;
          t.root.userData.baseWorldX = x;
        }
        // nearest the visitor can come while the name tag under the feet still fits
        camera.updateMatrixWorld();
        for (zMax = 3; zMax > (you?.spec.z ?? 0); zMax -= 0.05) {
          v.set(0, -0.05, zMax + 0.3).project(camera);
          if ((-v.y * 0.5 + 0.5) * h <= h - 26) break;
        }
      }
      layout();

      /** Take the next steps towards the goal. Returns whether the visitor is still on the way. */
      function move(dt: number) {
        const to = goal.current;
        if (!you || !to) return false;
        const from = spot.current ?? { nx: you.root.position.x / (depthAt(you.root.position.z) * tanHalf * camera.aspect), z: you.root.position.z };
        const x = worldX(from);
        const dx = worldX(to) - x;
        const dz = to.z - from.z;
        const dist = Math.hypot(dx, dz);
        const stride = WALK_SPEED * dt;
        if (reduced.matches || dist <= stride) {
          spot.current = to;
          goal.current = null;
          return false;
        }
        const z = from.z + (dz / dist) * stride;
        spot.current = { nx: (x + (dx / dist) * stride) / (depthAt(z) * tanHalf * camera.aspect), z };
        return true;
      }

      /** Name tags stay inside the stage. Where two would collide, one is lifted above the other. */
      function placeLabels() {
        const placed: { x: number; y: number; half: number }[] = [];
        // the visitor's tag first, so it is never the one that gets lifted
        for (const c of you ? [you, ...crowd.filter((o) => o !== you)] : crowd) {
          if (!c.label) continue;
          const at = c.root.position;
          v.set(at.x, -0.05, at.z + 0.3).project(camera);
          const half = c.label.offsetWidth / 2;
          const tall = c.label.offsetHeight;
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
          c.label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, 4px)`;
        }
      }

      let heading = 0;
      function frame(t: number, dt: number) {
        const walking = move(dt);
        // face the way you walk, then turn back to the viewer
        const want = walking ? Math.atan2(worldX(goal.current!) - worldX(spot.current!), goal.current!.z - spot.current!.z) : 0;
        heading += Math.atan2(Math.sin(want - heading), Math.cos(want - heading)) * Math.min(1, dt * 10);
        marker.visible = walking;
        if (walking) {
          marker.position.set(worldX(goal.current!), 0.03, goal.current!.z);
          marker.scale.setScalar(1 + 0.15 * Math.sin(t * 8));
        }
        for (const c of crowd) {
          c.root.position.y = 0;
          const wx = c.root.userData.baseWorldX as number;
          if (c.spec.pose !== "stroll") c.root.position.x = wx;
          let body = c;
          if (c === you) {
            const at = spot.current;
            if (at) c.root.position.set(worldX(at), 0, at.z);
            if (walker) {
              walker.root.position.copy(c.root.position);
              walker.root.visible = walking;
              c.root.visible = !walking;
              if (walking) body = walker;
            }
            body.root.rotation.y = heading;
          }
          v.set(body.root.position.x, 0, body.root.position.z).project(camera);
          body.update(t, dt, live.current, look, v.x, c === you && walking);
        }
        placeLabels();
        renderer.render(scene, camera);
      }

      let raf = 0;
      let last = performance.now();
      function loop(now: number) {
        raf = requestAnimationFrame(loop);
        if (!visible || document.hidden) return;
        frame(now / 1000, Math.min(0.05, (now - last) / 1000));
        last = now;
      }
      start = () => {
        cancelAnimationFrame(raf);
        last = performance.now();
        if (reduced.matches) frame(2, 0.016);
        else raf = requestAnimationFrame(loop);
      };

      const ro = new ResizeObserver(() => {
        layout();
        if (reduced.matches) frame(2, 0.016);
      });
      ro.observe(el);

      // The stage sits over other scenery, so it never takes clicks itself: read them from the window.
      function toNdc(e: PointerEvent) {
        const r = el!.getBoundingClientRect();
        return { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -(((e.clientY - r.top) / r.height) * 2 - 1), inside: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom };
      }
      /** A click or tap on the stage: a novice bows, and the floor is somewhere to walk to. */
      function tap(e: PointerEvent) {
        const p = toNdc(e);
        const target = e.target as Element;
        // only this hall's own scenery counts, not controls or anything floating over it
        if (!p.inside || target.closest(NO_WALK) || !el!.closest("section")?.contains(target)) return;
        ray.setFromCamera(new THREE.Vector2(p.x, p.y), camera);
        const bodies = walker ? [...crowd, walker] : crowd;
        const shown = bodies.filter((c) => c.root.visible);
        const hit = ray.intersectObjects(shown.map((c) => c.hit), false)[0];
        if (hit) {
          shown.find((c) => c.hit === hit.object)?.bowNow();
        } else if (you) {
          const { origin, direction } = ray.ray;
          // above the horizon there is no floor, so walk to the back
          const floor = direction.y < -1e-4 ? origin.z - (direction.z * origin.y) / direction.y : zMin;
          const z = clamp(floor, zMin, zMax);
          const edge = Math.max(0.5, 1 - 0.7 / (depthAt(z) * tanHalf * camera.aspect));
          goal.current = { nx: clamp(p.x, -edge, edge), z };
        }
        if (reduced.matches) frame(2, 0.016);
      }
      // A touch that turns into a scroll is not a tap.
      let press: { id: number; x: number; y: number; scroll: number; at: number } | null = null;
      const onMove = (e: PointerEvent) => {
        const p = toNdc(e);
        look = { x: p.x, y: p.y };
      };
      const onDown = (e: PointerEvent) => {
        press = e.isPrimary && e.button === 0 ? { id: e.pointerId, x: e.clientX, y: e.clientY, scroll: window.scrollY, at: e.timeStamp } : null;
      };
      const onUp = (e: PointerEvent) => {
        const from = press;
        press = null;
        if (!from || from.id !== e.pointerId) return;
        const still = Math.hypot(e.clientX - from.x, e.clientY - from.y) <= 10 && Math.abs(window.scrollY - from.scroll) <= 2;
        if (still && e.timeStamp - from.at < 600) tap(e);
      };
      const onCancel = () => {
        press = null;
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerdown", onDown);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onCancel);

      dispose = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onCancel);
        scene.traverse((o) => {
          const m = o as ThreeNS.Mesh;
          m.geometry?.dispose();
          const mat = m.material as ThreeNS.Material | ThreeNS.Material[] | undefined;
          if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
          else mat?.dispose();
        });
        sh.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        labels.remove();
      };
      if (visible) start();
    }

    return () => {
      cancelled = true;
      io.disconnect();
      dispose?.();
    };
  }, [key]);

  return <div ref={host} role="img" aria-label={label} className={`pointer-events-none ${className ?? "relative"}`} />;
}
