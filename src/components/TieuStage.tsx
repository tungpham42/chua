"use client";
import { useEffect, useRef } from "react";
import type * as ThreeNS from "three";
import type { Gender } from "@/lib/courtyard";
import { GENDER_ROBES, HAIR, RIBBON } from "@/lib/novice";
import { watchFloorGestures } from "@/lib/floorGestures";
import { createRenderer, damp, pickNear, releaseRenderer, sideReach, startLoop, trackLook, turnToward } from "@/lib/stage";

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
  /** A boy wears a forelock and blue-grey, a girl two hair buns and rose. Leave out for the plain look. */
  gender?: Gender;
  scale?: number;
  /**
   * Which way a seated novice faces: towards the Buddha statues at the back of the scene (the default), or
   * towards the viewer. Standing novices turn as they walk, so this only applies to the seated poses.
   */
  facing?: "buddha" | "viewer";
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

const SKINS = ["#ffe0cb", "#fbd5bb", "#f6c9a8", "#ffe7d6"];
/** Dove-grey robes, each with the slightly deeper tone of its belt and front panel. */
const ROBES = [
  ["#c9bec2", "#b5a9af"],
  ["#c2bdca", "#ada7b8"],
  ["#cdc1ba", "#b9aba3"],
];
const COLLAR = "#80573a";
const BEAD = "#b06f2e";
const INK = 0x3a2212;
/** A softer brown than the ink of the features, for the line around each shape. */
const LINE = 0x8d6a58;
const UP = { x: 0, y: 1, z: 0 };
/** Where standing feet rest, far enough forward to peek out under the hem. */
const FOOT_Z = 0.36;
/** How fast the visitor's novice walks, in scene units per second. */
const WALK_SPEED = 2.2;
/** Clicks on these keep their own meaning and never move the novice. */
export const NO_WALK = "a, button, input, select, textarea, label, summary, [role=button], [data-no-walk]";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Whether the visitor asks for less motion (many phones do, through Reduce Motion or a battery saver). Even then
 * a novice walks where it is sent and bows when touched, because those answer the visitor; only the motion that
 * plays by itself (breathing, idle bows, sweeping, strolling) is left out.
 */
let reducedQuery: MediaQueryList | undefined;
const calm = () => (reducedQuery ??= window.matchMedia("(prefers-reduced-motion: reduce)")).matches;

export type Shared = {
  mat: (color: string) => ThreeNS.MeshToonMaterial;
  outline: ThreeNS.MeshBasicMaterial;
  shadow: ThreeNS.CanvasTexture;
  /** Whether a material belongs to the shared set, which outlives each novice. */
  owns: (m: ThreeNS.Material) => boolean;
  dispose: () => void;
};

export function shared(THREE: T): Shared {
  const gradient = new THREE.DataTexture(new Uint8Array([178, 222, 255]), 3, 1, THREE.RedFormat);
  gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
  gradient.needsUpdate = true;
  const cache = new Map<string, ThreeNS.MeshToonMaterial>();
  const outline = new THREE.MeshBasicMaterial({ color: LINE, side: THREE.BackSide });
  const owned = new Set<ThreeNS.Material>([outline]);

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
      if (!m) {
        cache.set(color, (m = new THREE.MeshToonMaterial({ color, gradientMap: gradient })));
        owned.add(m);
      }
      return m;
    },
    outline,
    shadow,
    owns: (m) => owned.has(m),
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
  /** Frees what this novice alone uses; the shared materials stay for the others. */
  dispose: () => void;
  update: (t: number, dt: number, live: Live, look: { x: number; y: number } | null, ndcX: number, walking?: boolean) => void;
};

export function build(THREE: T, spec: TieuSpec, idx: number, sh: Shared, live: Live): Tieu {
  const { pose, gender } = spec;
  const seated = pose === "sit" || pose === "chant";
  const skin = SKINS[idx % SKINS.length];
  const robes = gender ? GENDER_ROBES[gender] : ROBES;
  const [robeColor, shade] = robes[idx % robes.length];
  /** Eyes closed in calm for quiet poses, curved up in laughter for the others. */
  const serene = pose === "sit" || pose === "chant" || pose === "pray";

  const root = new THREE.Group();
  root.position.z = spec.z ?? 0;
  root.scale.setScalar(spec.scale ?? 1);

  // A seated novice sits facing the Buddha, who is at the back of every scene. The figure hangs from its own group,
  // turned half way round, so that the stages stay free to set root.rotation.y (the heading of a walk) as before.
  const toBuddha = seated && spec.facing !== "viewer";
  const turned = new THREE.Group();
  if (toBuddha) turned.rotation.y = Math.PI;
  root.add(turned);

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
  turned.add(pivot);

  // long robe in layers, crossed brown collar
  const profile = seated
    ? [[0, 0], [0.72, 0], [0.7, 0.1], [0.52, 0.3], [0.34, 0.58], [0.25, 0.74], [0, 0.74]]
    : [[0, 0.1], [0.44, 0.1], [0.43, 0.18], [0.37, 0.48], [0.31, 0.7], [0.23, 0.86], [0, 0.86]];
  const neckY = seated ? 0.74 : 0.86;
  inner.add(solid(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 28), robeColor, 1.035));
  const beltY = seated ? 0.3 : 0.47;
  const beltR = seated ? 0.52 : 0.372;
  const belt = solid(new THREE.TorusGeometry(beltR, 0.032, 8, 32), shade, 1.04);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = beltY;
  inner.add(belt);
  if (!seated) {
    const panel = solid(new THREE.BoxGeometry(0.2, 0.36, 0.035), shade, 1.06);
    panel.position.set(-0.07, 0.29, 0.415);
    panel.rotation.x = -0.18;
    inner.add(panel);
  }
  const collar = solid(new THREE.TorusGeometry(0.215, 0.04, 10, 24), COLLAR, 1.06);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = neckY - 0.01;
  inner.add(collar);
  for (const s of [-1, 1]) {
    const path = new THREE.CatmullRomCurve3(
      [[s * 0.18, neckY, 0.16], [s * 0.11, neckY - 0.12, 0.29], [s * -0.02, neckY - 0.25, 0.345]].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    );
    inner.add(new THREE.Mesh(new THREE.TubeGeometry(path, 12, 0.034, 8), sh.mat(COLLAR)));
  }
  const neck = solid(new THREE.CylinderGeometry(0.11, 0.13, 0.2, 12), skin, 1.1);
  neck.position.y = neckY + 0.04;
  inner.add(neck);

  // head: big, round and shaven, with a laughing face
  const headPivot = new THREE.Group();
  headPivot.position.y = neckY + 0.46;
  inner.add(headPivot);
  const R = 0.52;
  const SY = 0.95;
  const SZ = 0.95;
  const head = solid(new THREE.SphereGeometry(R, 32, 24), skin, 1.025);
  head.scale.set(1, SY, SZ);
  headPivot.add(head);

  /** Lays a flat feature on the face at (x, y), turned to follow the curve of the head. */
  const onFace = (o: ThreeNS.Object3D, x: number, y: number, lift2 = 0.012) => {
    const z = SZ * Math.sqrt(Math.max(0, R * R - x * x - (y / SY) ** 2));
    const n = new THREE.Vector3(x, y / (SY * SY), z / (SZ * SZ)).normalize();
    o.position.set(x, y, z).addScaledVector(n, lift2);
    o.lookAt(o.position.clone().add(n));
    headPivot.add(o);
  };
  const flat = (geo: ThreeNS.BufferGeometry, color: string | number, opacity = 1) =>
    new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity === 1 }));
  /** A curved stroke: arched like a hill, or like a bowl when turned over. */
  const arc = (r: number, thick: number, color: string | number, bowl = false) => {
    const g = new THREE.Group();
    const m = flat(new THREE.TorusGeometry(r, thick, 6, 20, Math.PI * 0.8), color);
    m.rotation.z = Math.PI * (bowl ? 1.1 : 0.1);
    m.position.y = (bowl ? r : -r) * 0.6;
    g.add(m);
    return g;
  };

  for (const s of [-1, 1]) {
    const ear = solid(new THREE.SphereGeometry(0.11, 14, 12), skin, 1.09);
    ear.scale.set(0.6, 1, 0.8);
    ear.position.set(s * 0.52, -0.05, 0);
    headPivot.add(ear);
    const lobe = flat(new THREE.SphereGeometry(0.05, 10, 8), "#f3ab98");
    lobe.scale.set(0.5, 1, 0.5);
    lobe.position.set(s * 0.555, -0.05, 0.075);
    headPivot.add(lobe);
    onFace(flat(new THREE.CircleGeometry(0.085, 20), "#ff9d8f", 0.5), s * 0.29, -0.11, 0.008);
    onFace(arc(0.075, 0.009, "#a9806a"), s * 0.19, 0.15);
    onFace(arc(0.07, 0.018, INK, serene), s * 0.19, 0.02, 0.022);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), sh.mat("#f2b89c"));
  onFace(nose, 0, -0.07, 0.004);
  // a boy keeps the forelock (chỏm) on a shaven head; a girl ties two buns (trái đào) and has lashes
  if (gender === "male") {
    const patch = solid(new THREE.SphereGeometry(0.15, 16, 12), HAIR, 1.08);
    patch.scale.set(1, 0.55, 0.9);
    patch.position.set(0, 0.45, 0.19);
    const tuft = solid(new THREE.ConeGeometry(0.085, 0.27, 12), HAIR, 1.1);
    tuft.position.set(0.03, 0.56, 0.22);
    tuft.rotation.set(0.45, 0, -0.35);
    headPivot.add(patch, tuft);
  } else if (gender === "female") {
    for (const s of [-1, 1]) {
      const bun = solid(new THREE.SphereGeometry(0.16, 16, 12), HAIR, 1.08);
      bun.position.set(s * 0.43, 0.42, 0);
      const tie = solid(new THREE.TorusGeometry(0.1, 0.035, 8, 20), RIBBON, 1.08);
      tie.position.set(s * 0.36, 0.35, 0);
      // turn the ring to face out along the line from the middle of the head to the bun
      tie.lookAt(s * 0.72, 0.7, 0);
      headPivot.add(bun, tie);
      const lash = new THREE.Group();
      const stroke = flat(new THREE.PlaneGeometry(0.065, 0.018), INK);
      stroke.rotation.z = s * 0.6;
      lash.add(stroke);
      onFace(lash, s * 0.275, 0.045, 0.022);
    }
  }
  const mouth = new THREE.Group();
  if (pose === "sit" || pose === "pray") {
    mouth.add(arc(0.07, 0.014, "#a04a3c", true));
  } else {
    const open = flat(new THREE.CircleGeometry(0.11, 24, Math.PI, Math.PI), "#8a2f2b");
    const tongue = flat(new THREE.CircleGeometry(0.055, 18), "#ee8279");
    tongue.scale.y = 0.55;
    tongue.position.set(0, -0.068, 0.002);
    mouth.add(open, tongue);
  }
  onFace(mouth, 0, -0.14, 0.016);

  // arms are wide sleeves, re-aimed each frame between shoulder and hand
  const shoulderY = neckY - 0.1;
  const shoulders = [new THREE.Vector3(-0.24, shoulderY, 0.02), new THREE.Vector3(0.24, shoulderY, 0.02)];
  const arms = shoulders.map(() => solid(new THREE.CylinderGeometry(0.14, 0.085, 1, 16), robeColor, 1.05));
  const hands = shoulders.map(() => solid(new THREE.SphereGeometry(0.075, 12, 10), skin, 1.1));
  inner.add(...arms, ...hands);
  // palms pressed together stand tall and thin
  if (pose === "greet" || pose === "pray") hands.forEach((h) => h.scale.set(0.65, 1.4, 0.85));
  const handTo = [new THREE.Vector3(), new THREE.Vector3()];
  const upV = new THREE.Vector3(UP.x, UP.y, UP.z);
  const tmp = new THREE.Vector3();
  const dir = new THREE.Vector3();
  function aim(i: number) {
    const a = arms[i];
    const from = shoulders[i];
    const to = handTo[i];
    dir.copy(to).sub(from);
    a.position.copy(from).addScaledVector(dir, 0.44);
    const len = dir.length();
    a.quaternion.setFromUnitVectors(upV, dir.normalize());
    a.scale.set(1, len * 0.88, 1);
    hands[i].position.copy(to);
  }

  // a loop of wooden prayer beads over the joined hands
  let beads: ThreeNS.Group | null = null;
  if (pose === "greet" || pose === "pray") {
    beads = new THREE.Group();
    const loop = new THREE.CatmullRomCurve3(
      [[-0.14, 0.62, 0.43], [-0.11, 0.49, 0.45], [0, 0.42, 0.46], [0.11, 0.49, 0.45], [0.14, 0.62, 0.43], [0, 0.65, 0.48]].map(
        ([x, y, z]) => new THREE.Vector3(x, y, z),
      ),
      true,
    );
    const bead = new THREE.SphereGeometry(0.028, 8, 6);
    for (const at of loop.getSpacedPoints(24).slice(1)) {
      const m = new THREE.Mesh(bead, sh.mat(BEAD));
      m.position.copy(at);
      beads.add(m);
    }
    inner.add(beads);
  }

  // feet: cream slippers with tan soles, bare when sitting cross-legged
  const feet = [-1, 1].map((s) => {
    const f = solid(new THREE.SphereGeometry(0.11, 12, 10), seated ? skin : "#f7ecd9", 1.09);
    f.scale.set(1, 0.6, 1.4);
    f.position.set(s * (seated ? 0.2 : 0.15), seated ? 0.12 : 0.065, seated ? 0.64 : FOOT_Z);
    if (!seated) {
      const sole = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), sh.mat("#d99a5b"));
      sole.scale.y = 0.35;
      sole.position.y = -0.07;
      f.add(sole);
    }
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
    turned.add(mo);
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
    sticks.position.set(0, 0.64, 0.45);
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
  let pendingBow = false;
  let lastTap = -10;
  let nextTap = 1.2 + idx * 0.7;
  let seenPulse = live.pulse;
  let seenBow = live.bow;
  /** Which nine-second round of idle bows we are in, to bow once as a new round begins (and never miss it on a slow screen). */
  let seenCycle: number | null = null;
  let heading = 0;
  let breathNow = 0.5;
  /** How far into a walk the novice is, from 0 (standing) to 1 (striding). It eases, so a walk starts and ends smoothly. */
  let gait = 0;
  /** Time left to keep striding after the last step, so that a novice sent on in short hops does not stutter. */
  let hold = 0;
  /** Where the feet are in their stride. It advances with time, so a change of pace never makes it jump. */
  let stride = phase;
  const baseX = spec.x;

  /** The next update starts a bow: it needs the clock, which only update has. */
  function bowNow() {
    pendingBow = true;
  }

  function update(t: number, dt: number, lv: Live, look: { x: number; y: number } | null, ndcX: number, walking: boolean) {
    const still = calm();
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

    // bowing: a slow "xá" every so often for greeters and pray-ers, and whenever the visitor acts
    const cycle = Math.floor((t + idx * 2.3) / 9);
    if (seenCycle !== null && cycle !== seenCycle && !walking && !still && (pose === "greet" || pose === "pray")) bowStart = t;
    seenCycle = cycle;
    const bp = clamp((t - bowStart) / 1.8, 0, 1);
    const bowAng = bp > 0 && bp < 1 ? Math.sin(bp * Math.PI) * 0.55 : 0;
    pivot.rotation.x = bowAng;

    // head follows the pointer (a novice who sits facing the Buddha keeps its eyes on him instead)
    let yaw = 0;
    let pitch = 0;
    if (look && pose !== "sit" && !toBuddha && !walking) {
      yaw = clamp(look.x - ndcX, -1, 1) * 0.55;
      pitch = clamp(-(look.y - 0.1), -1, 1) * 0.2;
    }
    if (pose === "chant") pitch = 0.22;
    if (pose === "sit") pitch = 0.14;
    const ease = damp(5, dt);
    headPivot.rotation.y += (yaw - headPivot.rotation.y) * ease;
    headPivot.rotation.x += (pitch - headPivot.rotation.x) * ease;
    headPivot.rotation.z = still ? 0 : Math.sin(t * 0.7 + phase) * 0.03;

    // breath: a guide's, when there is one, else a slow idle breath (none when motion is not wanted)
    const idle = still ? 0.5 : 0.5 + 0.5 * Math.sin(t * (pose === "sit" ? 0.8 : 1.5) + phase);
    const want = pose === "sit" && lv.breath !== null ? clamp((lv.breath - 0.55) / 0.45, 0, 1) : idle;
    breathNow += (want - breathNow) * damp(pose === "sit" ? 1.2 : 6, dt);
    const breath = breathNow;
    const amp = pose === "sit" ? 0.045 : 0.014;
    inner.scale.set(1 + amp * 0.5 * breath, 1 + amp * breath, 1 + amp * 0.5 * breath);

    // gait: eased in and out, and kept a moment past the last step
    hold = walking ? 0.2 : Math.max(0, hold - dt);
    const striding = !seated && (pose === "stroll" ? !still : walking || hold > 0);
    gait += ((striding ? 1 : 0) - gait) * damp(striding ? 14 : 10, dt);
    if (gait < 0.001) gait = 0;
    stride += dt * (4 + 5 * gait);

    // one walking step: a little bob, and the feet taking turns (they rest under the robe when gait is 0)
    pivot.position.y = HIP + lift + Math.abs(Math.sin(stride)) * 0.05 * gait;
    mouth.scale.y = 1;
    if (!seated)
      feet.forEach((f, i) => {
        const s = i ? -1 : 1;
        f.position.z = FOOT_Z + (0.26 + Math.sin(stride) * 0.16 * s - FOOT_Z) * gait;
        f.position.y = 0.065 + Math.max(0, Math.cos(stride) * s) * 0.09 * gait;
      });
    const swingArms = () => {
      handTo[0].set(-0.34, 0.58, 0.1 + Math.sin(stride) * 0.2 * gait);
      handTo[1].set(0.34, 0.58, 0.1 - Math.sin(stride) * 0.2 * gait);
    };
    const joined = (lift2 = 0) => {
      handTo[0].set(-0.048, 0.64 + lift2, 0.42);
      handTo[1].set(0.048, 0.64 + lift2, 0.42);
    };

    switch (pose) {
      case "greet": {
        // palms joined while standing, arms swinging while walking, and everything between while it eases
        const mix = (from: number, to: number) => from + (to - from) * gait;
        const lift2 = breath * 0.01;
        const swing = Math.sin(stride) * 0.2;
        handTo[0].set(mix(-0.048, -0.34), mix(0.64 + lift2, 0.58), mix(0.42, 0.1 + swing));
        handTo[1].set(mix(0.048, 0.34), mix(0.64 + lift2, 0.58), mix(0.42, 0.1 - swing));
        break;
      }
      case "pray": {
        joined(0.02);
        tipMat.color.set(lv.lit ? "#ff7a3c" : "#6b5a4a");
        break;
      }
      case "stroll": {
        if (still) {
          heading += (0 - heading) * damp(3, dt);
          root.position.x = rootX;
        } else {
          const w = t * 0.4 + phase;
          const mv = Math.cos(w);
          const target = mv > 0 ? Math.PI / 2 : -Math.PI / 2;
          heading += (target - heading) * damp(3, dt);
          root.position.x = rootX + Math.sin(w) * 0.9;
        }
        root.rotation.y = heading;
        swingArms();
        break;
      }
      case "sweep": {
        const sw = still ? 0 : Math.sin(t * 2.2 + phase);
        broom!.rotation.y = sw * 0.5;
        broom!.updateMatrix();
        handTo[0].set(-0.17, 1.05, -0.4).applyMatrix4(broom!.matrix);
        handTo[1].set(-0.14, 0.7, -0.27).applyMatrix4(broom!.matrix);
        pivot.rotation.x += 0.12 + 0.04 * Math.abs(sw);
        break;
      }
      case "chant": {
        if (t > nextTap) {
          lastTap = t;
          nextTap = t + 1.7;
        }
        // the strike is a curve over time, not a window of a few frames, so a slow screen still shows it
        const since = Math.max(0, t - lastTap);
        const strike = Math.exp(-since * 16);
        handTo[1].set(0.2, 0.66 - 0.2 * strike, 0.62);
        handTo[0].set(-0.1, 0.5, 0.32);
        mallet!.position.copy(handTo[1]).add(tmp.set(0, -0.02, 0.1));
        mallet!.rotation.x = Math.PI / 2 - 0.2;
        mo!.scale.setScalar(1 - 0.07 * Math.exp(-since * 18));
        mouth.scale.y = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 8 + phase));
        break;
      }
      case "sit": {
        handTo[0].set(-0.09, 0.36, 0.4);
        handTo[1].set(0.09, 0.36, 0.4);
        break;
      }
    }
    if (beads) beads.visible = gait < 0.5;
    aim(0);
    aim(1);
    if (ring) (ring.material as ThreeNS.MeshBasicMaterial).opacity = still ? 0.7 : 0.55 + 0.3 * Math.sin(t * 2.4);
  }

  function dispose() {
    root.traverse((o) => {
      const m = o as ThreeNS.Mesh;
      m.geometry?.dispose();
      const mat = m.material as ThreeNS.Material | ThreeNS.Material[] | undefined;
      if (mat) for (const x of Array.isArray(mat) ? mat : [mat]) if (!sh.owns(x)) x.dispose();
    });
  }

  let rootX = 0;
  const api: Tieu = {
    root,
    hit,
    spec,
    label: null,
    baseX,
    bowNow,
    dispose,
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
    let stopLoop: (() => void) | undefined;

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

      const renderer = createRenderer(THREE, el);

      const scene = new THREE.Scene();
      scene.add(new THREE.HemisphereLight("#ffffff", "#c4bccb", 1.9));
      const sun = new THREE.DirectionalLight("#fff4ea", 1.5);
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
        if (dist <= stride) {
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
        heading = turnToward(heading, want, dt);
        marker.visible = walking;
        if (walking) {
          marker.position.set(worldX(goal.current!), 0.03, goal.current!.z);
          marker.scale.setScalar(reduced.matches ? 1 : 1 + 0.15 * Math.sin(t * 8));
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

      // The loop runs whatever the motion setting: walking is the visitor's own doing, and the novices
      // themselves leave out what plays by itself (see calm).
      start = () => {
        stopLoop?.();
        stopLoop = startLoop(frame, () => visible && !document.hidden);
      };

      const ro = new ResizeObserver(layout);
      ro.observe(el);

      // The stage sits over other scenery, so it never takes clicks itself: read them from the window.
      function toNdc(e: PointerEvent) {
        const r = el!.getBoundingClientRect();
        return { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -(((e.clientY - r.top) / r.height) * 2 - 1), inside: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom };
      }
      /** Only this room's own scenery counts, not controls or anything floating over it. */
      function accepts(e: PointerEvent) {
        const target = e.target as Element;
        return toNdc(e).inside && !target.closest(NO_WALK) && !!el!.closest("section")?.contains(target);
      }
      /** Sends our novice to the place on the floor under the pointer. */
      function walkUnder(e: PointerEvent) {
        const p = toNdc(e);
        if (!you) return;
        ray.setFromCamera(new THREE.Vector2(p.x, p.y), camera);
        const { origin, direction } = ray.ray;
        // above the horizon there is no floor, so walk to the back
        const floor = direction.y < -1e-4 ? origin.z - (direction.z * origin.y) / direction.y : zMin;
        const z = clamp(floor, zMin, zMax);
        const edge = sideReach(camera, z, you.spec.scale);
        goal.current = { nx: clamp(p.x, -edge, edge), z };
      }
      /** A click or tap on the stage: a novice bows, and the floor is somewhere to walk to. */
      function tap(e: PointerEvent) {
        const p = toNdc(e);
        ray.setFromCamera(new THREE.Vector2(p.x, p.y), camera);
        const bodies = walker ? [...crowd, walker] : crowd;
        const shown = bodies.filter((c) => c.root.visible);
        const hit = ray.intersectObjects(shown.map((c) => c.hit), false)[0];
        // a fingertip is wider than the novice: a tap close beside one counts too
        const touched = hit ? shown.find((c) => c.hit === hit.object) : e.pointerType === "mouse" ? undefined : pickNear(THREE, camera, shown, p, w, h);
        if (touched) touched.bowNow();
        else walkUnder(e);
      }
      const stopLook = trackLook(el, (at) => (look = at));
      const unwatch = watchFloorGestures(el, { accepts, onTap: tap, onDrag: walkUnder });

      dispose = () => {
        stopLoop?.();
        ro.disconnect();
        stopLook();
        unwatch();
        scene.traverse((o) => {
          const m = o as ThreeNS.Mesh;
          m.geometry?.dispose();
          const mat = m.material as ThreeNS.Material | ThreeNS.Material[] | undefined;
          if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
          else mat?.dispose();
        });
        sh.dispose();
        releaseRenderer(renderer);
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
