// "Bakit biglang tumitigil ang scooter mo?" — the drive belt, Tagalog, 9:16, 30 fps.
// Two layers a frame: the street (blurred by CSS: depth of field and motion blur) and, sharp in front of it, the scooter
// and rider or the belt drive in a studio. Scooter: a scan (CC BY); belt drive: cvt.ts; rider: rider.ts.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ACESFilmicToneMapping, CylinderGeometry, DataTexture, DirectionalLight, EquirectangularReflectionMapping, Euler, Group, HemisphereLight, InstancedMesh, Matrix4, Mesh,
  MeshStandardMaterial, type Object3D, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, SphereGeometry, type Texture, TextureLoader, TorusGeometry, Vector3, WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, loadNunito } from "../../src/kit/remotion/base";
import { CAPTIONS } from "./captions";
import { CUTS, SECONDS, SNAP, shotAt } from "./cues";
import { beltPath, Cvt, gritTex, HALF, R1_FAST, R1_SLOW, rearRadius, rnd, simulateSnap, type Snap, snapPath } from "./cvt";
import { type Pose, Rider } from "./rider";
import { LOOP, makeRoad, makeStreet } from "./street";

export { SECONDS };
export const FPS = 30;
const SS = 1.35;

type V3 = [number, number, number];
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ramp = (t: number, a: number, b: number) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const wave = (t: number, f: number, p = 0) => Math.sin(t * f + p);
/** A handheld drift, never a shake. */
const drift = (t: number, amp: number): V3 => [amp * (wave(t, 1.1) + 0.5 * wave(t, 2.7, 1)), amp * (wave(t, 1.4, 2) + 0.4 * wave(t, 3.1)), 0];

const STREET = new Set(["ride", "stop", "ghost", "grip", "rush", "squeeze", "push"]);

// ---- motion, integrated once per frame so nothing jumps ----
/** The scooter's speed over the ground, m/s. */
function speedAt(t: number) {
  const s = shotAt(t).id;
  if (s === "ride") return 8;
  if (s === "stop") return 8 * (1 - ramp(t, CUTS.stop + 0.1, CUTS.stop + 2.0));
  if (s === "ghost") return 5;
  if (s === "grip") return 6 + 3 * ramp(t, CUTS.grip + 0.3, CUTS.grip + 1.4);
  if (s === "rush") return 11;
  if (s === "push") return 1.15;
  return 0;
}
/** Belt speed, units/s: slowed down so the cogs can be read. */
function beltSpeedAt(t: number) {
  const s = shotAt(t).id;
  if (s === "climb") return 0.9 + 0.6 * ramp(t, CUTS.climb, CUTS.climb + 1.8);
  if (s === "cracks") return 0.55;
  if (s === "heat") return 1.4;
  if (s === "before") return t < SNAP ? 1.5 : 0;
  if (s === "worn") return 0.5;
  if (s === "swap") return 1.3 * ramp(t, CUTS.swap + 2.0, CUTS.swap + 3.0);
  return 1.0;
}
function r1At(t: number) {
  const s = shotAt(t).id, fast = R1_FAST, slow = R1_SLOW;
  if (s === "studio") return mix(slow, slow + 0.05, ramp(t, CUTS.studio, CUTS.grip));
  if (s === "rollers") return mix(slow, fast, ramp(t, CUTS.rollers + 0.45, CUTS.rollers + 2.1));
  if (s === "climb") return mix(slow, fast, ramp(t, CUTS.climb + 0.25, CUTS.climb + 2.0));
  if (s === "heat" || s === "cracks") return 0.52;
  if (s === "before" || s === "dead") return 0.6;
  if (s === "worn" || s === "swap") return 0.46;
  return slow;
}
const FRAMES = Math.ceil(SECONDS * FPS) + 2;
const TRACK = (() => {
  const pos = new Float64Array(FRAMES), off = new Float64Array(FRAMES), a1 = new Float64Array(FRAMES), a2 = new Float64Array(FRAMES);
  for (let f = 1; f < FRAMES; f++) {
    const t = f / FPS, r1 = r1At(t), broken = shotAt(t).id === "dead" || (shotAt(t).id === "before" && t >= SNAP);
    const v = beltSpeedAt(t);
    pos[f] = pos[f - 1] + speedAt(t) / FPS; off[f] = off[f - 1] + v / FPS;
    a1[f] = a1[f - 1] + (broken ? 4.1 : v / r1) / FPS;
    a2[f] = a2[f - 1] + (broken ? 0 : v / rearRadius(r1)) / FPS;
  }
  return { pos, off, a1, a2 };
})();

// ---- wheels the scan can't turn ----
const WHEEL_R = 0.222;
function makeWheel() {
  const g = new Group(), rubber = new MeshStandardMaterial({ color: 0x1c1d1f, roughness: 0.82, bumpMap: gritTex(), bumpScale: 1 });
  const alloy = new MeshStandardMaterial({ color: 0x2b2d31, roughness: 0.38, metalness: 0.8 }), lip = new MeshStandardMaterial({ color: 0xb9bdc4, roughness: 0.22, metalness: 1 });
  const add = (geo: ConstructorParameters<typeof Mesh>[0], m: MeshStandardMaterial, z = 0, turn = false) => { const x = new Mesh(geo, m); if (turn) x.rotation.x = Math.PI / 2; x.position.z = z; x.castShadow = x.receiveShadow = true; g.add(x); return x; };
  const tyre = add(new TorusGeometry(WHEEL_R - 0.046, 0.046, 20, 72), rubber); tyre.scale.z = 1.12;
  for (const s of [1, -1]) { const l = add(new TorusGeometry(0.137, 0.006, 10, 64), lip, s * 0.043); l.scale.z = 0.8; }
  add(new CylinderGeometry(0.139, 0.139, 0.08, 64, 1, true), alloy, 0, true); add(new CylinderGeometry(0.034, 0.034, 0.1, 32), alloy, 0, true); add(new CylinderGeometry(0.016, 0.016, 0.11, 6), lip, 0, true);
  for (let i = 0; i < 12; i++) { const s = new Mesh(new CylinderGeometry(0.0065, 0.009, 0.11, 8), alloy), a = (i / 12) * Math.PI * 2; s.position.set(Math.cos(a) * 0.084, Math.sin(a) * 0.084, i % 2 ? 0.012 : -0.012); s.rotation.z = a - Math.PI / 2; s.castShadow = true; g.add(s); }
  const disc = add(new CylinderGeometry(0.085, 0.085, 0.004, 48, 1, false), lip, 0.036, true); disc.scale.set(1, 1, 1);
  return g;
}

type Rig = ReturnType<typeof build>;
function build(r: WebGLRenderer, A: Loaded, w: number, h: number) {
  const pm = new PMREMGenerator(r);
  const townEnv = pm.fromEquirectangular(A.town).texture, studioEnv = pm.fromEquirectangular(A.studio).texture;
  A.town.mapping = EquirectangularReflectionMapping;
  const sun = (x: number, y: number, z: number, i: number, span: number, color = 0xfff1dc) => {
    const l = new DirectionalLight(color, i); l.position.set(x, y, z); l.castShadow = true; l.shadow.mapSize.set(2048, 2048);
    Object.assign(l.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.5, far: 40 }); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.012; l.shadow.radius = 3; return l;
  };
  // Behind: the street.
  const back = new Scene(); back.background = A.town; back.backgroundRotation = new Euler(0, 1.2, 0); back.environment = townEnv; back.environmentIntensity = 0.75;
  const sunB = sun(-6, 12, 9, 2.6, 16); sunB.shadow.normalBias = 0.05; back.add(sunB);
  const street = makeStreet(), road = makeRoad(A.asphalt, A.asphaltN); back.add(street, road);
  street.traverse((o) => { const m = o as Mesh; if (m.isMesh) m.castShadow = m.receiveShadow = true; });
  // In front: the scooter and rider.
  const fore = new Scene(); fore.environment = townEnv; fore.environmentIntensity = 0.85; fore.environmentRotation = new Euler(0, 1.2, 0);
  fore.add(sun(-2.6, 5.2, 3.9, 2.7, 2.4), new HemisphereLight(0xdfeaff, 0x6b6257, 0.35));
  const floor = new Mesh(new PlaneGeometry(12, 12), new ShadowMaterial({ opacity: 0.5, color: 0x0b0d12 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; fore.add(floor);
  // Soft contact shade under the scooter.
  const c = document.createElement("canvas"); c.width = c.height = 128; const g2 = c.getContext("2d")!, gr = g2.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(0,0,0,.75)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g2.fillStyle = gr; g2.fillRect(0, 0, 128, 128);
  const bike = new Group(); fore.add(bike);
  const body = A.scooter; body.rotation.y = Math.PI; bike.add(body);
  const paint: MeshStandardMaterial[] = [], veil: Mesh[] = [];
  body.traverse((o) => { const m = o as Mesh; if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; const old = m.material as MeshStandardMaterial; const p = new MeshStandardMaterial({ map: old.map, roughness: 0.42, metalness: 0.05, transparent: true, side: 2 }); m.material = p; paint.push(p); });
  // For the see-through shot: the body's depth alone, drawn first, so only its outer skin shows through and not every layer.
  body.traverse((o) => { const m = o as Mesh; if (m.isMesh) veil.push(m); });
  for (const m of veil.splice(0)) { const d = new Mesh(m.geometry, new MeshStandardMaterial({ colorWrite: false, side: 2 })); d.renderOrder = 5; d.visible = false; m.add(d); veil.push(d); }
  const wheelF = makeWheel(), wheelR = makeWheel(); wheelF.position.set(-0.674, WHEEL_R, 0); wheelR.position.set(0.674, WHEEL_R, 0); bike.add(wheelF, wheelR);
  const inner = new Cvt(); const innerG = new Group(); innerG.scale.setScalar(0.1); innerG.position.set(0.674 - HALF * 0.1, 0.232, 0.135); innerG.add(inner.root); bike.add(innerG);
  const rider = new Rider(A.rider, A.helmet, A.denim); fore.add(rider.root);
  // The studio.
  const stage = new Scene(); stage.environment = studioEnv; stage.environmentIntensity = 0.62;
  const key = sun(-4, 6, 7, 3.0, 3.6); const rim = new DirectionalLight(0x9cc4ff, 1.3); rim.position.set(5, 3, -5);
  stage.add(key, rim, new HemisphereLight(0xffffff, 0x8a8f99, 0.35));
  const whole = new Cvt(), half = new Cvt(true); stage.add(whole.root, half.root);
  // Rubber dust shed by a worn belt.
  const dust = new InstancedMesh(new SphereGeometry(1, 7, 5), new MeshStandardMaterial({ color: 0x1d1d1f, roughness: 1 }), 150); dust.frustumCulled = false; stage.add(dust);
  const cam = new PerspectiveCamera(40, w / h, 0.02, 120);
  return { back, street, road, fore, floor, bike, paint, veil, body, wheelF, wheelR, inner, innerG, rider, stage, whole, half, dust, cam, snap: null as Snap | null };
}

// ---- the rider's poses ----
const GRIP_L: V3 = [-0.175, 1.04, 0.285], GRIP_R: V3 = [-0.175, 1.04, -0.285];
function seated(t: number, over: Partial<Pose> = {}): Pose {
  return { hip: [0.2, 0.865, 0], lean: 0.12, nod: 0.02, turn: 0, handL: GRIP_L, handR: GRIP_R, footL: [-0.14, 0.33, 0.13], footR: [-0.14, 0.33, -0.13], toeL: 0, toeR: 0, twist: 0, grip: 1, ...over };
}
function pushing(t: number, pos: number): Pose {
  // Walking on the scooter's left, both hands on it, the trunk low: feet planted on the road while it rolls past.
  const step = 0.56, cyc = pos / (step * 2);
  const foot = (ph: number, z: number): { p: V3; toe: number } => {
    const u = (((cyc + ph) % 1) + 1) % 1, stance = 0.6;
    if (u < stance) { const k = u / stance; return { p: [0.12 + k * step * 2 * stance, 0.0 + 0.09 * Math.max(0, k - 0.75) * 2, z], toe: Math.max(0, k - 0.7) * 1.9 }; }
    const k = (u - stance) / (1 - stance), e = k * k * (3 - 2 * k);
    return { p: [0.12 + step * 2 * stance * (1 - e), 0.12 * Math.sin(Math.PI * k) + 0.045 * (1 - k), z], toe: 0.55 * (1 - k) - 0.25 * k };
  };
  const L = foot(0, 0.66), R = foot(0.5, 0.46), bob = 0.018 * Math.cos(cyc * 4 * Math.PI);
  return { hip: [0.4, 0.85 + bob, 0.48], lean: 0.8, nod: 0.3 + 0.05 * wave(t, 2.2), turn: 0.15, handL: [-0.165, 1.04, 0.3], handR: [0.12, 0.8, 0.14], footL: L.p, footR: R.p, toeL: L.toe, toeR: R.toe, twist: 0, grip: 0.8 };
}

type Loaded = { town: DataTexture; studio: DataTexture; asphalt: Texture; asphaltN: Texture; denim: Texture; scooter: Object3D; rider: Object3D; helmet: Object3D };
async function load(): Promise<Loaded> {
  const gltf = new GLTFLoader(), hdr = new HDRLoader(), tex = new TextureLoader(), f = (n: string) => staticFile(`assets/${n}`);
  const [town, studio, asphalt, asphaltN, denim, s, r, h] = await Promise.all([hdr.loadAsync(f("pretville_street.hdr")), hdr.loadAsync(f("photo_studio_01.hdr")), tex.loadAsync(f("asphalt_02_Diffuse.jpg")), tex.loadAsync(f("asphalt_02_nor_gl.jpg")), tex.loadAsync(f("denim_fabric_nor_gl.jpg")), gltf.loadAsync(f("scooter.glb")), gltf.loadAsync(f("rider.glb")), gltf.loadAsync(f("helmet.glb"))]);
  await loadNunito();
  return { town, studio, asphalt, asphaltN, denim, scooter: s.scene, rider: r.scene, helmet: h.scene };
}

// ---- the camera, shot by shot ----
/** roll: degrees the picture is turned, so the long belt drive fills a tall frame. */
type Cam = { pos: V3; look: V3; fov: number; roll?: number };
function camera(t: number): Cam {
  const { id, k, from } = shotAt(t), e = k * k * (3 - 2 * k), d = drift(t, 0.006);
  const go = (p0: V3, p1: V3, l0: V3, l1: V3, fov: number, q = e, roll = 0): Cam => ({ pos: mix3(p0, p1, q).map((v, i) => v + d[i]) as V3, look: mix3(l0, l1, q), fov, roll });
  switch (id) {
    case "ride": return go([-3.1, 0.62, 2.0], [-2.7, 0.8, 1.55], [-0.05, 0.86, 0], [-0.05, 0.9, 0], 38);
    case "stop": return go([0.35, 1.0, 4.3], [-0.35, 1.12, 3.5], [0, 0.82, 0], [-0.05, 0.92, 0], 34);
    case "ghost": { const p = ramp(t, from + 0.2, from + 2.6); return go([0.9, 1.0, 3.9], [0.25, 0.66, 2.05], [0.05, 0.78, 0], [0.42, 0.42, 0.05], 34, p); }
    case "studio": return go([-3.8, 2.2, 8.8], [2.4, 1.4, 9.2], [0, 0, 0], [0, 0, 0], 36, e, mix(50, 56, k));
    case "grip": return go([-0.75, 1.3, -1.05], [-0.6, 1.24, -0.92], [-0.12, 1.05, -0.24], [-0.14, 1.04, -0.26], 30);
    case "rollers": return go([-5.9, 1.25, -1.0], [-5.3, 0.8, -0.7], [-1.35, 0.02, -0.18], [-1.35, 0.04, -0.2], 33);
    case "climb": return go([-3.2, 1.7, 8.6], [-1.6, 0.8, 9.2], [0, 0, 0], [0, 0, 0], 36, e, 54);
    case "heat": return go([1.5, 1.75, 1.7], [0.75, 1.45, 1.3], [-0.35, 0.45, -0.1], [-0.6, 0.45, -0.1], 34, e, -20);
    case "cracks": return go([-0.75, 0.12, 1.75], [0.1, 0.02, 1.15], [-0.3, -0.52, -0.06], [0.12, -0.55, -0.06], 30, clamp(k * 1.05));
    case "rush": return go([3.0, 0.55, 1.5], [2.35, 0.75, 1.75], [-0.1, 0.8, 0], [-0.2, 0.86, 0], 40);
    case "before": { const q = ramp(t, from, SNAP), z = ramp(t, SNAP, SNAP + 0.5); const s = 0.02 * ramp(t, from, SNAP) * (t < SNAP ? 1 : 0); return { pos: mix3(mix3([-2.6, 1.5, 7.4], [-0.6, 1.4, 4.6], q), [-0.9, 1.2, 9.4], z).map((v, i) => v + d[i] + s * wave(t, 71 + i * 13)) as V3, roll: mix(mix(54, 40, q), 48, z), look: mix3(mix3([-0.2, 0.1, 0], [0.1, 0.5, 0], q), [-0.1, 0.1, 0], z), fov: 36 }; }
    case "dead": return go([-2.6, 1.5, 9.6], [0.2, 1.1, 9.2], [0, -0.1, 0], [0, -0.1, 0], 36, e, 48);
    case "squeeze": return go([-1.9, 1.35, 2.1], [-1.55, 1.3, 1.75], [0, 0.95, 0], [0, 1.0, 0], 38);
    case "worn": return go([-1.3, 0.25, 2.3], [-0.5, 0.2, 1.9], [-0.35, -0.42, -0.05], [0.0, -0.48, -0.05], 32);
    case "swap": return go([2.2, 1.6, 8.0], [-1.6, 1.2, 8.0], [0, 0, 0], [0, 0, 0], 36, e, 54);
    case "push": return go([-1.6, 1.0, 3.9], [-0.8, 1.2, 5.1], [0.1, 0.8, 0.2], [0.12, 0.92, 0.2], 36);
  }
}

function draw(R: Rig, r: WebGLRenderer, backCv: HTMLCanvasElement, t: number) {
  const f = Math.min(FRAMES - 1, Math.round(t * FPS)), { id, from } = shotAt(t), pos = TRACK.pos[f], cam = R.cam, c = camera(t);
  cam.fov = c.fov; cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(new Vector3(...c.look)); cam.rotateZ(((c.roll ?? 0) * Math.PI) / 180); cam.updateProjectionMatrix();
  if (STREET.has(id)) {
    const v = speedAt(t), roll = pos % LOOP;
    R.street.position.x = roll; R.road.position.x = roll;
    r.setClearColor(0x000000, 0); r.render(R.back, cam);
    backCv.getContext("2d")!.drawImage(r.domElement, 0, 0, backCv.width, backCv.height);
    // The scooter: a little life from the engine and the road.
    const run = id !== "push" ? 1 : 0, buzz = run * 0.0012 * wave(f, 2.4), lean = id === "push" ? 0 : 0.012 * wave(t, 1.7);
    R.bike.position.set(0, buzz + (v > 3 ? 0.003 * wave(t, 19) : 0), 0); R.bike.rotation.set(id === "push" ? 0.03 : lean, 0, 0);
    const wheel = pos / WHEEL_R; R.wheelF.rotation.z = R.wheelR.rotation.z = wheel;
    const ghost = id === "ghost" ? ramp(t, from + 0.75, from + 1.5) : 0;
    for (const p of R.paint) { p.opacity = mix(1, 0.36, ghost); p.depthWrite = ghost < 0.02; } for (const m of R.veil) m.visible = ghost >= 0.02;
    R.body.traverse((o) => { o.castShadow = true; });
    R.innerG.visible = ghost > 0.001;
    if (R.innerG.visible) { const r1 = r1At(t), r2 = R.inner.pose(r1, TRACK.a1[f], TRACK.a2[f]); R.inner.setBelt({ offset: TRACK.off[f], wear: 0, heat: 1.6 * ghost, at: beltPath(r1, r2) }, R.inner.beltZ(r1)); }
    const bounce = v > 3 ? 0.004 * wave(t, 13) : 0;
    let p: Pose;
    if (id === "push") p = pushing(t, pos);
    else if (id === "stop") { const s = ramp(t, CUTS.stop + 1.1, CUTS.stop + 2.0), look = ramp(t, CUTS.stop + 1.7, CUTS.stop + 2.4); p = seated(t, { hip: [0.2, 0.865 + bounce, 0], lean: mix(0.12, 0.2, look), nod: 0.6 * look, turn: 0.55 * look, footL: mix3([-0.14, 0.33, 0.13], [0.02, 0.0, 0.34], s) }); }
    else if (id === "squeeze") { const q = Math.max(0, Math.sin((t - from) * 4.6)) ** 0.6, shake = ramp(t, from + 2.2, from + 2.8); p = seated(t, { footL: [0.02, 0, 0.34], twist: 0.6 * q, lean: 0.2 + 0.04 * q, nod: 0.3 + 0.25 * shake, turn: -0.5 * (1 - shake) + 0.45 * shake }); }
    else if (id === "grip") p = seated(t, { twist: 0.6 * ramp(t, CUTS.grip + 0.35, CUTS.grip + 1.15), lean: 0.12 });
    else if (id === "rush") p = seated(t, { hip: [0.22, 0.86 + bounce, 0], lean: 0.34, nod: 0.02, twist: 0.6 });
    else p = seated(t, { hip: [0.2, 0.865 + bounce, 0], nod: 0.02 + 0.02 * wave(t, 2.3) });
    R.rider.pose(p);
    r.render(R.fore, cam);
    return;
  }
  // The studio.
  const cut = id === "rollers", V = cut ? R.half : R.whole, r1 = r1At(t), broken = id === "dead" || (id === "before" && t >= SNAP);
  R.whole.root.visible = !cut; R.half.root.visible = cut;
  const r2 = V.pose(r1, TRACK.a1[f], TRACK.a2[f]);
  const wear = id === "cracks" ? ramp(t, from + 0.7, from + 3.6) : id === "heat" ? 0 : id === "before" || id === "dead" || id === "worn" ? 1 : id === "swap" ? (t < from + 1.15 ? 1 : 0) : 0;
  const heat = id === "heat" ? 0.85 * ramp(t, from + 0.5, from + 2.4) : id === "cracks" ? 0.5 * (1 - ramp(t, from, from + 1.5)) : id === "before" && !broken ? 0.35 * ramp(t, from, SNAP) : 0;
  V.belt.position.set(0, 0, 0); V.belt.visible = true;
  if (broken) {
    R.snap ??= simulateSnap(0.6, 9, 2.6);
    // Slow motion at the break; by the next shot it has fallen.
    const st = id === "before" ? (t - SNAP) * 0.085 + Math.max(0, t - SNAP - 0.9) * 0.06 : 1.7 + (t - from) * 0.25;
    V.setBelt({ offset: 0, wear, heat: id === "before" ? 0.35 * (1 - ramp(t, SNAP, SNAP + 0.9)) : 0, at: snapPath(R.snap, st), open: true }, V.beltZ(r1));
  } else {
    // A failing belt flutters on its slack run.
    const base = beltPath(r1, r2), flut = id === "before" ? 0.035 * ramp(t, from + 0.6, SNAP) : id === "worn" ? 0.012 : 0;
    const at = flut ? (s: number) => { const p = base(s), m = Math.max(0, 1 - Math.abs(p.x) / 1.1) ** 0.7; const y = flut * m * Math.sin(p.x * 3.2 + f * 2.1); return { ...p, y: p.y + y }; } : base;
    V.setBelt({ offset: TRACK.off[f], wear, heat, at }, V.beltZ(r1));
  }
  if (id === "swap") { // the old belt comes off towards us, the new one drops in
    const off = ramp(t, from + 0.15, from + 1.15), on = ramp(t, from + 1.15, from + 1.95);
    if (t < from + 1.15) V.belt.position.set(0.6 * off, 0.5 * off + 3.2 * off * off, 2.2 * off); else V.belt.position.set(0, 3.0 * (1 - on), 1.8 * (1 - on));
  }
  // Rubber dust, falling from the front pulley.
  const show = id === "heat" || id === "cracks" || (id === "before"), m = new Matrix4(), q = rnd(77);
  R.dust.visible = show;
  if (show) for (let i = 0; i < 150; i++) {
    const a = q() * Math.PI + Math.PI * 0.75, life = 0.7 + q() * 0.9, u = (((t + q() * 9) % life) / life), s0 = q(), vx = (q() - 0.35) * 1.3, z = (q() - 0.5) * 0.25, tt = u * life;
    const spread = id === "cracks", x = spread ? -1.2 + s0 * 2.4 : -HALF + (r1 - 0.06) * Math.cos(a), y = spread ? -0.66 : (r1 - 0.06) * Math.sin(a);
    const size = (0.004 + 0.011 * q() ** 2) * (1 - u) * (id === "before" ? (t < SNAP ? 0.7 : 1.3) : 1);
    m.makeScale(size, size * 0.7, size * 1.4); m.setPosition(x + vx * tt, y + 0.2 * tt - 2.2 * tt * tt, z + vx * 0.2 * tt); R.dust.setMatrixAt(i, m);
  }
  R.dust.instanceMatrix.needsUpdate = true;
  r.setClearColor(0x000000, 0); r.render(R.stage, cam);
}

const BACKDROP: Record<string, [string, string]> = {
  studio: ["#dfe6ea", "#8fa3ad"], rollers: ["#e9e2d6", "#a99d8b"], climb: ["#dfe6ea", "#8fa3ad"], heat: ["#e8b48c", "#8a3d22"], cracks: ["#d9c3ae", "#7d5a45"],
  before: ["#cfd6da", "#6d7c86"], dead: ["#cfd6da", "#6d7c86"], worn: ["#d9c3ae", "#7d5a45"], swap: ["#dcebdc", "#86a892"],
};

export function Reel({ step = 1, at, sound = false, plain = false }: { step?: number; at?: number[]; sound?: boolean; plain?: boolean }) {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const t = at ? at[Math.min(at.length - 1, frame)] : (frame * step) / FPS;
  const front = useRef<HTMLCanvasElement>(null), back = useRef<HTMLCanvasElement>(null), state = useRef<{ r: WebGLRenderer; rig: Rig } | null>(null);
  const [assets, setAssets] = useState<Loaded | null>(null), [handle] = useState(() => delayRender("models", { timeoutInMilliseconds: 120000 }));
  useEffect(() => { load().then(setAssets).catch((e) => { throw e; }); }, []);
  useLayoutEffect(() => {
    if (!assets) return;
    if (!state.current) {
      const r = new WebGLRenderer({ canvas: front.current!, antialias: true, alpha: true, preserveDrawingBuffer: true });
      r.setSize(Math.round(width * SS), Math.round(height * SS), false); r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
      r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.localClippingEnabled = true;
      state.current = { r, rig: build(r, assets, width, height) };
    }
    draw(state.current.rig, state.current.r, back.current!, t);
    continueRender(handle);
  }, [assets, t, width, height, handle]);
  const { id } = shotAt(t), out = STREET.has(id), v = speedAt(t), bg = BACKDROP[id] ?? ["#ddd", "#999"];
  // Side-on shots smear sideways with speed; everything behind sits a little out of focus.
  const sideOn = { ride: 0.45, stop: 1, ghost: 0.9, grip: 0.9, rush: 0.5, squeeze: 1, push: 1 }[id as string] ?? 0, bx = out ? 8 + v * 3.1 * sideOn : 0;
  return (
    <AbsoluteFill style={{ background: out ? "#9fb4c4" : `radial-gradient(ellipse 85% 60% at 50% 46%, ${bg[0]} 0%, ${bg[1]} 100%)` }}>
      <svg width="0" height="0" style={{ position: "absolute" }}><filter id="street" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={`${bx.toFixed(1)} 8`} edgeMode="duplicate" /></filter></svg>
      <canvas ref={back} width={width / 2} height={height / 2} style={{ position: "absolute", left: "-3%", top: "-3%", width: "106%", height: "106%", display: out ? "block" : "none", filter: "url(#street)" }} />
      <canvas ref={front} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      {!plain && <Captions t={t} />}
      {sound && <Audio src={staticFile("out/mix.wav")} />}
    </AbsoluteFill>
  );
}

/** The narrator's words, a few at a time. *Starred* words are yellow. */
function Captions({ t }: { t: number }) {
  const c = CAPTIONS.find((x) => t >= x.from && t < x.to); if (!c) return null;
  const k = clamp((t - c.from) / 0.1), pop = 0.9 + 0.1 * (1 - (1 - k) ** 3);
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1390, display: "flex", justifyContent: "center", transform: `scale(${pop})` }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 78, lineHeight: 1.08, textAlign: "center", color: "#fff", letterSpacing: "-0.015em", WebkitTextStroke: "14px #101114", paintOrder: "stroke fill", textShadow: "0 8px 22px rgba(0,0,0,.45)" }}>
        {c.text.split(/(\*[^*]+\*)/).map((s, i) => s.startsWith("*") ? <span key={i} style={{ color: "#ffd21f" }}>{s.slice(1, -1)}</span> : s)}
      </div>
    </div>
  );
}
