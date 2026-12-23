// "Premium o unleaded? Mas tipid ba talaga?" — Tagalog, 9:16, 30 fps.
// Two layers a frame: the street (blurred by CSS: depth of field and motion blur) and, sharp in front of it, whoever is
// acting; or a studio with props. Scooter and rooster: scans (CC BY); props: props.ts; engine: engine.ts; rider: rider.ts.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ACESFilmicToneMapping, type BufferAttribute, CylinderGeometry, type DataTexture, DirectionalLight, EquirectangularReflectionMapping, Euler, Group, HemisphereLight, Mesh, MeshStandardMaterial, type Object3D, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Raycaster, Scene, ShadowMaterial, type Texture, TextureLoader, TorusGeometry, Vector3, WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, loadNunito } from "../../src/kit/remotion/base";
import { CAPTIONS } from "./captions";
import { AT, CUTS, SECONDS, type ShotId, shotAt } from "./cues";
import { Engine } from "./engine";
import { Balloon, Door, FUEL, Jar, makeBrush, makeFinish, makeNozzle, makePump, makeRocket, makeStation, Manual, plate, Press, SHOPS, Tank, Tower, tube, Tumbler, Valve, Wallet } from "./props";
import { type Pose, Rider } from "./rider";
import { brighten, Rooster } from "./rooster";
import { LOOP, makeRoad, makeStreet } from "./street";
import { clamp, fireColor, gritTex, jet, land, mix, mix3, Puffs, ramp, rnd, std, type V3, wave } from "./util";

export { SECONDS };
export const FPS = 30;
const SS = 1.35;
const drift = (t: number, amp: number): V3 => [amp * (wave(t, 1.1) + 0.5 * wave(t, 2.7, 1)), amp * (wave(t, 1.4, 2) + 0.4 * wave(t, 3.1)), 0];
/** How far sideways each street shot smears with speed (side-on shots most). */
const STREET: Partial<Record<ShotId, number>> = { pump: 0, rocket: 0.7, fizzle: 0.9, manok: 0.9, go: 0.6, drag: 0.25, finish: 0.8, signs: 0.6, oa: 0, throttle: 0, tyre: 0, read: 0, steal: 0.5 };

// ---- motion, integrated once per frame so nothing jumps ----
function speedAt(t: number) {
  const { id, from } = shotAt(t);
  if (id === "rocket") return mix(6, 15, ramp(t, from, from + 0.7));
  if (id === "fizzle") return 8 * (1 - ramp(t, from, from + 1.0)) + 1.6;
  if (id === "manok") return 1.6;
  if (id === "go") return 7 * ramp(t, from, from + 0.8);
  if (id === "drag") return mix(4, 12, ramp(t, from, from + 1.4));
  if (id === "finish") return mix(11, 1.7, ramp(t, AT.line - 0.75, AT.line - 0.1)); // slow motion over the line
  if (id === "signs") return 3.8;
  if (id === "steal") return mix(1.5, 4.6, ramp(t, from, from + 1.2));
  return 0;
}
const FRAMES = Math.ceil(SECONDS * FPS) + 2;
const POS = (() => { const p = new Float64Array(FRAMES); for (let f = 1; f < FRAMES; f++) p[f] = p[f - 1] + speedAt(f / FPS) / FPS; return p; })();
const posAt = (t: number) => POS[Math.max(0, Math.min(FRAMES - 1, Math.round(t * FPS)))];
/** The crank in slow motion: in, squeeze, spark, bang. Radians from the top. */
function crankAt(t: number) {
  if (t < CUTS.go) return Math.PI * (ramp(t, CUTS.squeeze - 0.2, 20.35) + 0.93 * ramp(t, 20.35, 22.7) + 0.07 * ramp(t, 23.4, AT.boom) + 0.8 * ramp(t, AT.boom, AT.boom + 0.5) ** 0.7);
  return Math.PI * (1.1 + 0.72 * ramp(t, CUTS.early, AT.knocks[0]) + 0.09 * ramp(t, AT.knocks[0], 33.6)); // still climbing when it goes off
}
const knockAt = (t: number, list: readonly number[], fade = 0.32) => { let k = 0; for (const a of list) if (t >= a) k = Math.max(k, Math.exp(-(t - a) / fade * 2.2)); return k; };

// ---- wheels the scan can't turn; `flat` 0..1 lets the air out ----
const WHEEL_R = 0.222;
class Wheel {
  root = new Group(); private spin = new Group(); private tyre: Mesh; private base: Float32Array;
  constructor() {
    const rubber = new MeshStandardMaterial({ color: 0x1c1d1f, roughness: 0.82, bumpMap: gritTex(), bumpScale: 1 }), alloy = std(0x2b2d31, 0.38, 0.8), lip = std(0xb9bdc4, 0.22, 1);
    const add = (geo: Mesh["geometry"], m: MeshStandardMaterial, z = 0, turn = false) => { const x = new Mesh(geo, m); if (turn) x.rotation.x = Math.PI / 2; x.position.z = z; x.castShadow = x.receiveShadow = true; this.spin.add(x); return x; };
    this.tyre = new Mesh(new TorusGeometry(WHEEL_R - 0.046, 0.046, 24, 96), rubber); this.tyre.geometry.scale(1, 1, 1.12); this.tyre.castShadow = this.tyre.receiveShadow = true; this.base = Float32Array.from(this.tyre.geometry.attributes.position.array);
    for (const s of [1, -1]) { const l = add(new TorusGeometry(0.137, 0.006, 10, 64), lip, s * 0.043); l.scale.z = 0.8; }
    add(new CylinderGeometry(0.139, 0.139, 0.08, 64, 1, true), alloy, 0, true); add(new CylinderGeometry(0.034, 0.034, 0.1, 32), alloy, 0, true); add(new CylinderGeometry(0.016, 0.016, 0.11, 6), lip, 0, true);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, s = add(new CylinderGeometry(0.0065, 0.009, 0.11, 8), alloy, i % 2 ? 0.012 : -0.012); s.position.x = Math.cos(a) * 0.084; s.position.y = Math.sin(a) * 0.084; s.rotation.z = a - Math.PI / 2; }
    add(new CylinderGeometry(0.085, 0.085, 0.004, 48), lip, 0.036, true); this.root.add(this.spin, this.tyre);
  }
  private last = -1;
  set(turn: number, flat = 0) {
    this.spin.rotation.z = turn; this.tyre.rotation.z = flat ? 0 : turn; if (flat === this.last) return; this.last = flat;
    const p = this.tyre.geometry.attributes.position as BufferAttribute, b = this.base, floor = -WHEEL_R + 0.052 * flat;
    for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1], z = b[i * 3 + 2], near = clamp((-y - 0.1) / 0.12) * flat * clamp(1 - Math.abs(x) / 0.16); p.setXYZ(i, x * (1 + 0.05 * near), Math.max(floor, y), z * (1 + 0.62 * near)); }
    p.needsUpdate = true; this.tyre.geometry.computeVertexNormals();
  }
}

type Bike = { root: Group; body: Group; front: Wheel; rear: Wheel };
function makeBike(scan: Object3D, tint = 0xffffff): Bike {
  const root = new Group(), body = new Group(), s = scan.clone(true); s.rotation.y = Math.PI; body.add(s);
  s.traverse((o) => { const m = o as Mesh; if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.material = new MeshStandardMaterial({ map: (m.material as MeshStandardMaterial).map, color: tint, roughness: 0.42, metalness: 0.05, side: 2 }); });
  const front = new Wheel(), rear = new Wheel(); front.root.position.set(-0.674, WHEEL_R, 0); rear.root.position.set(0.674, WHEEL_R, 0); body.add(front.root, rear.root); root.add(body);
  return { root, body, front, rear };
}

type Rig = ReturnType<typeof build>;
function build(r: WebGLRenderer, A: Loaded, w: number, h: number) {
  const pm = new PMREMGenerator(r), townEnv = pm.fromEquirectangular(A.town).texture, studioEnv = pm.fromEquirectangular(A.studio).texture; A.town.mapping = EquirectangularReflectionMapping;
  const sun = (i: number, color = 0xfff1dc) => { const l = new DirectionalLight(color, i); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0004; l.shadow.radius = 3; return l; };
  // Behind: the street.
  const back = new Scene(); back.background = A.town; back.backgroundRotation = new Euler(0, 1.2, 0); back.environment = townEnv; back.environmentIntensity = 0.75;
  const sunB = sun(2.6); aim(sunB, [0, 0, 0], [-6, 12, 9], 16); sunB.shadow.normalBias = 0.05; back.add(sunB);
  const street = makeStreet(), road = makeRoad(A.asphalt, A.asphaltN); back.add(street, road); street.traverse((o) => { const m = o as Mesh; if (m.isMesh) m.castShadow = m.receiveShadow = true; });
  const backStation = makeStation(SHOPS[0]); backStation.scale.setScalar(1.25); backStation.position.set(0.6, 0, -4.4); back.add(backStation);
  // In front: scooters, riders, the rooster, and sharp props.
  const fore = new Scene(); fore.environment = townEnv; fore.environmentIntensity = 0.85; fore.environmentRotation = new Euler(0, 1.2, 0);
  const sunF = sun(2.7); fore.add(sunF, sunF.target, new HemisphereLight(0xdfeaff, 0x6b6257, 0.35));
  const shadowFloor = (o: number) => { const f = new Mesh(new PlaneGeometry(60, 30), new ShadowMaterial({ opacity: o, color: 0x0b0d12 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; return f; };
  fore.add(shadowFloor(0.5));
  const bike = makeBike(A.scooter), bike2 = makeBike(A.scooter, 0xff7058); fore.add(bike.root, bike2.root);
  const rider2 = new Rider(cloneSkinned(A.rider), A.helmet.clone(true), A.denim, { shirt: 0x2b3038, helmet: 0x1c62d6, shoes: 0xf0f0ee }), rider = new Rider(A.rider, A.helmet, A.denim); fore.add(rider.root, rider2.root);
  brighten(A.rooster); const cock = new Rooster(A.rooster), cockS = new Rooster(A.rooster); fore.add(cock.root);
  const rocket = makeRocket(); rocket.position.set(0.62, 0.72, 0.29); bike.body.add(rocket);
  const pump = makePump({ ...SHOPS[0], trim: SHOPS[0].trim }); pump.position.set(0.42, 0, -0.95);
  const nozzle = makeNozzle(FUEL["95"]); nozzle.position.set(0.62, 0.8, 0.06); nozzle.rotation.set(0.0, 0.75, -0.25);
  const hose = tube([[0.86, 1.02, -0.17], [1.02, 0.9, -0.35], [1.0, 0.45, -0.62], [0.8, 0.4, -0.72], [0.45, 0.72, -0.74]], 0.014, std(0x121315, 0.7)), pumpSet = new Group(); pumpSet.add(pump, nozzle, hose); fore.add(pumpSet);
  const finish = makeFinish(); fore.add(finish); const p91 = plate("91"), p95 = plate("95"); { // the number plates lie on the front shield: find it
    bike.root.updateMatrixWorld(true); const hit = (y: number) => new Raycaster(new Vector3(-3, y, 0), new Vector3(1, 0, 0)).intersectObject(bike.body.children[0], true)[0]?.point.x ?? -0.6, lo = hit(0.63), mid = hit(0.72), hi = hit(0.81);
    for (const p of [p91, p95]) { p.position.set(Math.min(mid, (lo + hi) / 2) - 0.014, 0.72, 0); p.rotation.z = Math.PI / 2 - Math.atan2(hi - lo, 0.18); } } bike.body.add(p91); bike2.body.add(p95);
  const shops = SHOPS.map((s, i) => { const g = makeStation(s); g.position.set(-i * 5.4, 0, -4.3); return g; }), row = new Group(); row.add(...shops); fore.add(row);
  const balloon = new Balloon(), last = makeStation(SHOPS[2]); last.userData.sign.visible = false; balloon.root.position.set(0, 3.27, 0.95); const lastG = new Group(); lastG.add(last, balloon.root); lastG.position.set(0, 0, -3.2); fore.add(lastG);
  const air = new Group(); { const steel = std(0xc3c8ce, 0.25, 0.95), red = std(0xc92a22, 0.4); air.add(tube([[0, 0, 0], [-0.05, 0.02, 0.05], [-0.2, 0.05, 0.12], [-0.42, -0.05, 0.16], [-0.62, -0.19, 0.05], [-1.4, -0.2, -0.3]], 0.0085, red)); const c = new Mesh(new CylinderGeometry(0.011, 0.011, 0.05, 20), steel); c.rotation.z = 1.2; air.add(c); air.traverse((o) => { o.castShadow = true; }); } fore.add(air);
  const book = { fore: new Manual("91"), n91: new Manual("91"), n95: new Manual("95") }; fore.add(book.fore.root);
  const fire = new Puffs(150, true), smoke = new Puffs(90, false), glowF = new PointLight(0xff8a30, 0, 6, 1.6); fore.add(fire.root, smoke.root, glowF);
  // The studio.
  const stage = new Scene(); stage.environment = studioEnv; stage.environmentIntensity = 0.62;
  const key = sun(3.0); const rim = new DirectionalLight(0x9cc4ff, 1.3); rim.position.set(5, 3, -5); stage.add(key, key.target, rim, new HemisphereLight(0xffffff, 0x8a8f99, 0.35), shadowFloor(0.34), cockS.root);
  const S = <T extends { root: Group }>(x: T) => { stage.add(x.root); return x; };
  const jars = [S(new Jar("91", "UNLEADED", FUEL["91"])), S(new Jar("95", "PREMIUM", FUEL["95"])), S(new Jar("97", "PREMIUM PLUS", FUEL["97"]))], nozzles = (["91", "95", "97"] as const).map((n) => { const z = makeNozzle(FUEL[n]); stage.add(z); return z; });
  const same = SHOPS.map((s) => S(new Jar(s.name.split(" ")[0] === "KUYA" ? "KUYA" : s.name.split(" ")[0], s.name.split(" ").slice(1).join(" "), 0xd99a1e))), sameN = SHOPS.map((s) => { const z = makeNozzle(parseInt(s.trim.slice(1), 16)); stage.add(z); return z; });
  const presses = [S(new Press("91", 4)), S(new Press("95", 5)), S(new Press("97", 6))];
  const tower = S(new Tower()), engine = S(new Engine(A.moving, A.still)), engFire = new Puffs(150, true); engine.root.add(engFire.root); engine.root.scale.setScalar(0.2); engine.root.position.y = 0.32;
  const door = S(new Door()), wallet = S(new Wallet()), valves = [S(new Valve(3)), S(new Valve(8))], brush = makeBrush(), tank = S(new Tank()), tumbler = S(new Tumbler()); stage.add(brush, book.n91.root, book.n95.root);
  const drop = new Mesh(new CylinderGeometry(0, 0, 0), std(0x1f6fe0, 0.1)); stage.add(drop); const blue = new Puffs(60, false); blue.root.traverse((o) => { const m = (o as Mesh).material as MeshStandardMaterial | undefined; if (m) { m.depthTest = false; o.renderOrder = 5; } }); stage.add(blue.root); // the dye shows through the fuel
  const pour = tube([[0, 0, 0], [0.02, 0.0, 0], [0.05, -0.05, 0], [0.056, -0.2, 0]], 0.006, std(0xff2f1c, 0.1)); stage.add(pour);
  const fireS = new Puffs(150, true), smokeS = new Puffs(60, false), glowS = new PointLight(0xff8a30, 0, 4, 1.6); stage.add(fireS.root, smokeS.root, glowS);
  const cam = new PerspectiveCamera(40, w / h, 0.02, 120);
  const foreAll: Object3D[] = [bike.root, bike2.root, rider.root, rider2.root, cock.root, rocket, pumpSet, finish, p91, p95, row, lastG, air, book.fore.root];
  const stageAll: Object3D[] = [cockS.root, ...jars.map((j) => j.root), ...nozzles, ...same.map((j) => j.root), ...sameN, ...presses.map((p) => p.root), tower.root, engine.root, door.root, wallet.root, ...valves.map((v) => v.root), brush, tank.root, tumbler.root, book.n91.root, book.n95.root, drop, pour];
  return { back, street, road, backStation, fore, sunF, bike, bike2, rider, rider2, cock, cockS, rocket, pumpSet, finish, p91, p95, shops, row, balloon, lastG, air, book, fire, smoke, glowF, stage, key, jars, nozzles, same, sameN, presses, tower, engine, engFire, door, wallet, valves, brush, tank, tumbler, drop, blue, pour, fireS, smokeS, glowS, cam, foreAll, stageAll };
}
/** Points a light at `at` and fits its shadow to `span` metres round it. */
function aim(l: DirectionalLight, at: V3, from: V3, span: number) {
  l.position.set(at[0] + from[0], at[1] + from[1], at[2] + from[2]); l.target.position.set(...at); l.target.updateMatrixWorld();
  Object.assign(l.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.1, far: Math.hypot(...from) * 2 + span }); l.shadow.camera.updateProjectionMatrix(); l.shadow.normalBias = 0.005 * span;
}

// ---- the rider's poses ----
const GRIP_L: V3 = [-0.175, 1.04, 0.285], GRIP_R: V3 = [-0.175, 1.04, -0.285];
const seated = (over: Partial<Pose> = {}): Pose => ({ hip: [0.2, 0.865, 0], lean: 0.12, nod: 0.02, turn: 0, handL: GRIP_L, handR: GRIP_R, footL: [-0.14, 0.33, 0.13], footR: [-0.14, 0.33, -0.13], toeL: 0, toeR: 0, twist: 0, grip: 1, ...over });
const FOOT: V3 = [0.02, 0, 0.34];
function running(t: number, x: number, z: number, reach: number): Pose {
  const cyc = t * 1.55, foot = (ph: number, side: number) => { const u = (((cyc + ph) % 1) + 1) % 1, st = 0.36; if (u < st) { const k = u / st; return { p: [x - 0.26 + 0.62 * k, 0.02 + 0.12 * Math.max(0, k - 0.6), z + side] as V3, toe: Math.max(0, k - 0.5) * 1.8 }; } const k = (u - st) / (1 - st), e = k * k * (3 - 2 * k); return { p: [x + 0.36 - 0.62 * e, 0.06 + 0.42 * Math.sin(Math.PI * k) * (1 - 0.35 * k), z + side] as V3, toe: 1.1 * (1 - k) - 0.2 * k }; };
  const L = foot(0, 0.1), R = foot(0.5, -0.1), sw = Math.sin(cyc * 2 * Math.PI), hy = 0.87 + 0.03 * Math.cos(cyc * 4 * Math.PI);
  return { hip: [x, hy, z], lean: 0.34, nod: 0.05, turn: 0, handL: [x - mix(0.18 - 0.22 * sw, 0.62, reach), mix(1.05 + 0.1 * sw, 1.2 + 0.07 * sw, reach), z + 0.3], handR: [x - mix(0.18 + 0.22 * sw, 0.6, reach), mix(1.05 - 0.1 * sw, 1.18 - 0.07 * sw, reach), z - 0.3], footL: L.p, footR: R.p, toeL: L.toe, toeR: R.toe, twist: 0, grip: 0.4 };
}

type Loaded = { town: DataTexture; studio: DataTexture; asphalt: Texture; asphaltN: Texture; denim: Texture; scooter: Object3D; rider: Object3D; helmet: Object3D; rooster: Object3D; moving: Object3D; still: Object3D };
async function load(): Promise<Loaded> {
  const gltf = new GLTFLoader(), hdr = new HDRLoader(), tex = new TextureLoader(), f = (n: string) => staticFile(`assets/${n}`);
  const [town, studio, asphalt, asphaltN, denim, ...g] = await Promise.all([hdr.loadAsync(f("pretville_street.hdr")), hdr.loadAsync(f("photo_studio_01.hdr")), tex.loadAsync(f("asphalt_02_Diffuse.jpg")), tex.loadAsync(f("asphalt_02_nor_gl.jpg")), tex.loadAsync(f("denim_fabric_nor_gl.jpg")), ...["scooter", "rider", "helmet", "rooster", "engine_moving", "engine_static"].map((n) => gltf.loadAsync(f(`${n}.glb`)))] as const) as [DataTexture, DataTexture, Texture, Texture, Texture, ...{ scene: Object3D }[]];
  await loadNunito(); await document.fonts.load("900 40px 'Arial Black'");
  const [scooter, rider, helmet, rooster, moving, still] = g.map((x) => x.scene); return { town, studio, asphalt, asphaltN, denim, scooter, rider, helmet, rooster, moving, still };
}

// ---- the camera, shot by shot ----
type Cam = { pos: V3; look: V3; fov: number };
function camera(t: number): Cam {
  const { id, k, from } = shotAt(t), e = k * k * (3 - 2 * k);
  const go = (p0: V3, p1: V3, l0: V3, l1: V3, fov: number, amp = 0.006, q = e, shake = 0): Cam => { const d = drift(t, amp); return { pos: mix3(p0, p1, q).map((v, i) => v + d[i] + shake * Math.sin(t * (83 + i * 17) + i)) as V3, look: mix3(l0, l1, q).map((v, i) => v + shake * 0.7 * Math.sin(t * (71 + i * 23))) as V3, fov }; };
  switch (id) {
    case "pump": return go([-1.5, 1.05, 3.3], [-1.05, 1.15, 2.75], [0.12, 0.98, -0.1], [0.12, 1.02, -0.1], 38);
    case "rocket": return go([3.7, 1.0, 3.5], [3.1, 1.15, 4.0], [0.75, 0.82, 0], [0.65, 0.88, 0], 42, 0.012, e, 0.006);
    case "fizzle": return go([2.7, 1.05, 4.1], [2.2, 1.05, 4.5], [0.4, 0.78, 0], [0.3, 0.78, 0], 38);
    case "manok": return go([-0.6, 0.8, 5.1], [-0.95, 0.75, 4.7], [0.1, 0.45, 0], [-0.25, 0.42, 0.2], 40, 0.006, ramp(t, from, from + 1.9));
    case "jars": return go([-0.42, 0.5, 2.25], [0.14, 0.44, 2.3], [0, 0.25, 0], [0, 0.25, 0], 36, 0.002, k);
    case "tower": return go([-0.7, 1.0, 5.3], [-0.4, 1.1, 4.9], [0.08, 0.72, 0], [0.1, 0.78, 0], 38, 0.004);
    case "press": return go([-0.35, 0.75, 3.0], [0.18, 0.62, 2.85], [0, 0.35, 0], [0, 0.33, 0], 35, 0.003, k);
    case "squeeze": { const b = ramp(t, AT.boom, AT.boom + 0.1) * Math.exp(-(t - AT.boom) * 3.5); return go([-0.75, 1.28, 2.0], [0.12, 1.12, 1.6], [0, 0.94, 0], [0, 0.99, 0], 34, 0.002, ramp(t, from, AT.boom), t > AT.boom ? 0.02 * b : 0); }
    case "go": return go([-2.6, 0.6, 1.8], [-2.9, 0.8, 2.3], [-0.1, 0.85, 0], [0.05, 0.9, 0], 40);
    case "early": return go([0.55, 1.2, 1.75], [0.05, 1.08, 1.25], [0, 0.99, 0], [0, 1.03, 0], 32, 0.002, ramp(t, from, 31.5), 0.0045 * knockAt(t, AT.knocks));
    case "door": { const a = ramp(t, AT.open - 0.05, AT.open + 0.6); return go([-0.7, 0.85, 2.3], [-0.3, 0.6, 2.0], [0, 0.5, 0], [0, 0.29, 0], 38, 0.003, mix(0.55 * k, 1, a), 0.003 * knockAt(t, AT.rap, 0.14)); }
    case "book91": case "book95": { const m = id === "book91" ? 1 : -1; return go([-0.42 * m, 1.3, 1.5], [-0.12 * m, 1.24, 1.42], [0, 0.04, 0], [0, 0.03, 0], 40, 0.002, ramp(t, from, from + 2.2)); }
    case "drag": return go([-5.3, 0.8, 1.7], [-4.7, 1.1, 1.1], [0, 0.72, 0], [0, 0.76, 0], 40, 0.01);
    case "finish": return go([-3.3, 1.3, 5.9], [-2.9, 1.15, 5.6], [-0.3, 0.92, 0], [-0.45, 0.82, 0], 42, 0.008, ramp(t, from, AT.line));
    case "wallet": return go([-0.25, 0.36, 1.35], [0.05, 0.34, 1.6], [0, 0.16, 0], [0, 0.24, 0], 40, 0.002);
    case "tight": return go([0.35, 0.72, 2.4], [-0.1, 0.5, 2.05], [0, 0.32, 0], [0, 0.25, 0], 34, 0.003);
    case "signs": return go([-1.4, 1.5, 5.7], [-0.7, 1.75, 5.9], [-0.25, 1.85, -2], [-0.45, 2.35, -2], 48, 0.01);
    case "same": return go([0.45, 0.5, 2.25], [-0.1, 0.42, 2.3], [0, 0.24, 0], [0, 0.24, 0], 36, 0.002, k);
    case "additive": return go([-0.1, 0.46, 1.2], [0.08, 0.36, 1.05], [0, 0.15, 0], [0, 0.12, 0], 34, 0.002);
    case "scrub": return go([-0.6, 0.75, 2.0], [-0.3, 0.68, 1.8], [0.06, 0.26, 0], [0.04, 0.23, 0], 36, 0.003);
    case "crud": return go([-0.3, 0.72, 2.55], [0.22, 0.62, 2.3], [0, 0.29, 0], [0.03, 0.27, 0], 36, 0.003);
    case "tank": return go([-0.75, 0.68, 1.8], [0.4, 0.56, 1.8], [0, 0.2, 0], [0, 0.2, 0], 36, 0.003, k);
    case "glass": return go([0.42, 0.5, 2.15], [0.32, 0.42, 2.0], [0.08, 0.2, 0], [0.12, 0.19, 0], 38, 0.003);
    case "oa": return go([-1.9, 1.0, 4.6], [-1.1, 1.25, 5.0], [0, 3.35, -2.3], [0, 3.0, -2.3], 48, 0.008);
    case "throttle": return go([-1.85, 1.35, 2.35], [-1.7, 1.25, 2.75], [0.12, 0.9, 0], [0.2, 0.86, 0], 40, 0.006);
    case "tyre": return go([-1.75, 0.5, 1.65], [-1.5, 0.45, 1.35], [-0.5, 0.2, 0], [-0.54, 0.17, 0], 38, 0.004);
    case "read": return go([-2.1, 1.4, 3.1], [-1.3, 1.3, 6.3], [-0.7, 1.08, 0], [0.3, 0.8, 0], 40, 0.006, ramp(t, from + 0.7, AT.hop - 0.1));
    case "steal": return go([-3.5, 1.0, 2.7], [-4.2, 1.1, 3.0], [0.15, 0.8, 0.1], [0.28, 0.82, 0.1], 42, 0.01, ramp(t, from, from + 2.2));
  }
}

function draw(R: Rig, r: WebGLRenderer, backCv: HTMLCanvasElement, t: number) {
  const f = Math.min(FRAMES - 1, Math.round(t * FPS)), { id, from } = shotAt(t), pos = POS[f], cam = R.cam, c = camera(t), out = id in STREET;
  cam.fov = c.fov; cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(new Vector3(...c.look)); cam.updateProjectionMatrix();
  r.setClearColor(0x000000, 0);
  for (const o of R.foreAll) o.visible = false; for (const o of R.stageAll) o.visible = false;
  for (const p of [R.fire, R.smoke, R.fireS, R.smokeS, R.blue, R.engFire]) p.begin(); R.glowF.intensity = R.glowS.intensity = R.engine.light.intensity = 0;
  if (out) { outside(R, t, f, id, from, pos); const v = pos % LOOP; R.street.position.x = v; R.road.position.x = v; R.backStation.visible = id === "pump" || id === "throttle"; R.street.visible = !R.backStation.visible; r.render(R.back, cam); backCv.getContext("2d")!.drawImage(r.domElement, 0, 0, backCv.width, backCv.height); r.render(R.fore, cam); }
  else { inside(R, t, id, from); r.render(R.stage, cam); }
}

/** Smoke that hangs behind something moving forward. */
function trail(p: Puffs, t: number, at: V3, n: number, rise: number, drag: number, size: number, op: number, color: number, seed = 4) {
  const q = rnd(seed); for (let i = 0; i < n; i++) { const life = 0.9 + q() * 0.7, u = ((t + q() * 5) % life) / life; p.put([at[0] + drag * u * life + (q() - 0.5) * 0.12, at[1] + rise * u + (q() - 0.5) * 0.08, at[2] + (q() - 0.5) * 0.18], size * (0.35 + u), color, op * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05)), q() * 6 + u); }
}

function outside(R: Rig, t: number, f: number, id: ShotId, from: number, pos: number) {
  const s = t - from, v = speedAt(t), turn = pos / WHEEL_R, B = R.bike, B2 = R.bike2; aim(R.sunF, [0, 0.6, 0], [-3.4, 6.2, 4.9], 2.6);
  const buzz = 0.0012 * wave(f, 2.4) + (v > 3 ? 0.003 * wave(t, 19) : 0), bounce = v > 3 ? 0.004 * wave(t, 13) : 0;
  for (const b of [B, B2]) { b.root.position.set(0, 0, 0); b.root.rotation.set(0, 0, 0); b.body.position.set(0, buzz, 0); b.body.rotation.set(0, 0, 0); b.front.set(turn); b.rear.set(turn); }
  R.rider.root.rotation.set(0, -Math.PI / 2, 0); R.bike.root.visible = R.rider.root.visible = true;
  switch (id) {
    case "pump": { R.pumpSet.visible = R.rocket.visible = false; R.pumpSet.visible = true; const nod = 0.12 * Math.max(0, Math.sin(s * 5)); R.rider.pose(seated({ lean: -0.06, nod: -0.16 + nod, turn: 0.35, footL: FOOT, handL: [0.02, 0.98, 0.24], grip: 0.8 })); break; }
    case "rocket": { // a wheelie: turn everything about the rear axle's contact point
      R.rocket.visible = true; const up = 0.3 * land(t, from + 0.12, 0.8) + 0.015 * wave(t, 9); const g = [B.root, R.rider.root];
      R.rider.pose(seated({ hip: [0.24, 0.865, 0], lean: 0.18, nod: 0.05, twist: 0.6 }));
      wheelie(g, up); const p = tip(0.98, 0.72, 0.29, up); jet(R.fire, t, p, [Math.cos(up), -Math.sin(up), 0], 1.25, 0.24, 1); trail(R.smoke, t, [p[0] + 0.9, p[1] - 0.2, p[2]], 22, 0.35, 3.6, 0.6, 0.5, 0xe9e4dc); R.glowF.position.set(p[0] + 0.25, p[1], p[2] + 0.25); R.glowF.intensity = 2.4 + 0.5 * wave(t, 41); break; }
    case "fizzle": { R.rocket.visible = true; const cough = [0.06, 0.38, 0.62].reduce((m, a) => (s > a && s < a + 0.13 ? 0.45 - a * 0.4 : m), 0); R.rocket.rotation.z = -0.42 * land(t, from + 0.72, 0.35); if (cough) { jet(R.fire, t, [0.98, 0.72, 0.29], [1, 0, 0], 0.55, 0.16, cough * 2); R.glowF.position.set(1.1, 0.72, 0.5); R.glowF.intensity = 1.4; } trail(R.smoke, t, [1.0, 0.7, 0.29], 26, 0.55, 0.9, 0.42, 0.62 * ramp(s, 0, 0.3), 0x6d6a66); R.rider.pose(seated({ hip: [0.2, 0.865 + bounce, 0], lean: 0.12, nod: 0.12, turn: 0.95 * ramp(s, 0.45, 0.85) })); break; }
    case "manok": { const k = s / 1.55, x = mix(1.9, -0.72, clamp(k)) - 0.08 * Math.max(0, s - 1.55), stop = ramp(s, 1.5, 1.85), crow = ramp(t, AT.crow, AT.crow + 0.15) * (1 - ramp(t, 7.62, 7.8)); R.rocket.visible = true; R.rocket.rotation.z = -0.42;
      R.cock.pose({ at: [x, 0, 1.05], cycle: -(pos + (1.9 - x)) * 8.5, run: 1 - 0.75 * stop, pitch: -0.42 * crow + 0.02 * wave(t, 40) * crow, turn: 0.5 * stop });
      trail(R.smoke, t, [1.0, 0.66, 0.29], 10, 0.5, 0.5, 0.26, 0.4, 0x77736e); R.rider.pose(seated({ hip: [0.2, 0.865 + bounce, 0], nod: 0.32, turn: mix(1.0, 0.35, ramp(s, 0.3, 1.5)) })); break; }
    case "go": R.rocket.visible = false; R.rider.pose(seated({ hip: [0.22, 0.865 + bounce, 0], lean: 0.22 + 0.1 * (1 - ramp(s, 0, 0.6)), twist: 0.6 })); break;
    case "drag": case "finish": {
      B2.root.visible = R.rider2.root.visible = R.p91.visible = R.p95.visible = true; const fin = id === "finish", edge = 0.035 * wave(t, 3.1); B.root.position.set(edge, 0, 0.62); B2.root.position.set(-edge, 0, -0.62); // neck and neck, then level at the line
      const lv = fin ? 1 - ramp(t, AT.line - 0.6, AT.line - 0.1) : 1; B.root.position.x *= lv; B2.root.position.x *= lv; const crouch = seated({ hip: [0.26, 0.86 + bounce, 0], lean: 0.52, nod: 0.04 + 0.03 * wave(t, 6), twist: 0.6 });
      R.rider.pose(crouch); R.rider2.pose({ ...crouch, turn: 0.35 * Math.max(0, wave(t, 2.4)) }); R.rider.root.position.x += B.root.position.x; R.rider.root.position.z += 0.62; R.rider2.root.position.x += B2.root.position.x; R.rider2.root.position.z -= 0.62;
      aim(R.sunF, [0, 0.6, 0], [-3.4, 6.2, 4.9], 3.6);
      if (fin) { R.finish.visible = true; R.finish.position.x = -0.86 + pos - posAt(AT.line); const x = mix(1.7, -1.32, ramp(t, from + 0.25, AT.line - 0.05)) - 0.9 * ramp(t, AT.line + 0.3, AT.line + 1); R.cock.pose({ at: [x, 0, 1.55], cycle: -(pos + (1.7 - x)) * 5.2, run: 1.1, pitch: 0.05 }); }
      break; }
    case "signs": { R.row.visible = true; R.row.position.x = pos - posAt(from) - 0.3; aim(R.sunF, [0, 1.6, -2], [-3.4, 7.5, 6.5], 6.5); R.shops.forEach((g, i) => { const near = land(t, from + 0.15 + i * 0.95, 0.5); (g.userData.sign as Group).scale.setScalar(Math.max(0.02, near)); });
      R.rider.pose(seated({ hip: [0.2, 0.865 + bounce, 0], nod: -0.2, turn: -0.95 - 0.25 * wave(t, 2.2) })); break; }
    case "oa": { R.lastG.visible = true; R.bike.root.visible = R.rider.root.visible = false; aim(R.sunF, [0, 2.4, -2.4], [-3.4, 7.5, 6.5], 4.2); R.balloon.set(1 - ramp(t, AT.deflate, AT.deflate + 1.5), t); R.balloon.root.rotation.x = -0.02; break; }
    case "throttle": { const tw = 0.6 * Math.max(0, Math.sin(s * 7.2)) ** 0.5; R.rider.pose(seated({ footL: FOOT, twist: tw, lean: 0.24 + 0.05 * tw, nod: 0.12, hip: [0.2 + 0.012 * tw, 0.865, 0] })); B.body.position.y = buzz - 0.006 * tw; B.body.rotation.z = -0.008 * tw;
      const hop = 0.03 * Math.abs(Math.sin(s * 7.2)); R.cock.pose({ at: [0.62, 0.8 + hop, 0], pitch: 0.06 * wave(t, 14.4), turn: 0.35, sit: 0.35, squash: hop * 6 }); trail(R.smoke, t, [1.0, 0.34, -0.12], 24, 0.45, 1.3, 0.42, 0.55, 0x8d8a86); break; }
    case "tyre": { const pump = ramp(s, 0.45, 1.65), flat = 1 - pump; R.rider.root.visible = false; B.front.set(0, flat); B.rear.set(0); B.body.rotation.z = 0.038 * flat - 0.012 * Math.max(0, Math.sin(clamp((s - 1.55) / 0.4) * Math.PI)); B.body.position.y = -0.0265 * flat; R.air.visible = true; R.air.position.set(-0.72, 0.13 - 0.03 * flat, 0.06); aim(R.sunF, [-0.5, 0.4, 0], [-3.4, 6.2, 4.9], 1.7);
      R.cock.pose({ at: [-0.12, 0, 0.48], turn: 0.5, pitch: 0.5 * Math.max(0, Math.sin(s * 3.4 - 0.6)) * (1 - ramp(s, 1.7, 2)) }); R.cock.root.scale.setScalar(1); break; }
    case "read": { const x = -0.75; B.root.position.set(0.95, 0, -0.25); B.body.rotation.set(0, 0, 0); R.book.fore.root.visible = true;
      R.rider.pose({ hip: [x, 0.9, 0.1], lean: 0.05, nod: 0.5 + 0.05 * wave(t, 2.4), turn: 0.08 * wave(t, 3.2), handL: [x - 0.3, 1.2, 0.24], handR: [x - 0.3, 1.2, -0.06], footL: [x + 0.02, 0, 0.21], footR: [x - 0.02, 0, -0.02], toeL: 0, toeR: 0, twist: 0, grip: 0.55 });
      const b = R.book.fore; b.set(0.86); b.root.scale.setScalar(0.72); b.root.position.set(x - 0.36, 1.3, 0.09); b.root.rotation.set(0, 0, 0); b.root.rotation.order = "YXZ"; b.root.rotation.y = Math.PI / 2; b.root.rotation.x = -0.5;
      const h = clamp((t - AT.hop) / 0.5), on: V3 = [1.39, 0.765, -0.25], start: V3 = [2.05, 0, 0.35], walk = mix(3.1, 1.95, ramp(s, 0.2, 2.1)), at = h > 0 ? mix3(start, on, h) : ([walk, 0, 0.35] as V3); at[1] += 0.42 * Math.sin(Math.PI * h) * (1 - 0.2 * h); R.cock.pose({ at, cycle: -(3.1 - walk) * 9, run: h > 0 ? 0 : 0.8 * (1 - ramp(s, 1.8, 2.1)), pitch: h > 0 && h < 1 ? -0.25 : 0.05 * wave(t, 6), sit: 0.35 * ramp(h, 0.7, 1), turn: 0 }); aim(R.sunF, [0.3, 0.7, 0], [-3.4, 6.2, 4.9], 3); break; }
    case "steal": { const get = 1.6 * ramp(s, 0.9, 4.4); B.root.position.x = -0.25 - 0.1 * wave(t, 1.9) - get * 0.25; const bx = B.root.position.x, crow = ramp(t, AT.crowEnd, AT.crowEnd + 0.15) * (1 - ramp(t, 99.2, 99.5));
      R.cock.pose({ at: [bx + 0.44, 0.765 + 0.01 * Math.abs(wave(t, 11)), 0], sit: 0.35, pitch: 0.12 - 0.5 * crow + 0.02 * wave(t, 40) * crow, turn: 0.12 * wave(t, 2.1), roll: 0.05 * wave(t, 1.8) }); R.rider.pose(running(t, 1.35 + get * 0.55, 0.32, ramp(s, 0.1, 0.5))); B.root.rotation.x = 0.03 * wave(t, 1.8); aim(R.sunF, [0.4, 0.7, 0], [-3.4, 6.2, 4.9], 3.2); break; }
    default:
  }
}
/** Tips a set of things back about the rear wheel's contact with the road. */
function wheelie(g: Object3D[], a: number) { for (const o of g) { const p = o.position, x = p.x - 0.674, y = p.y; o.position.x = 0.674 + x * Math.cos(a) + y * Math.sin(a); o.position.y = -x * Math.sin(a) + y * Math.cos(a); o.rotateOnWorldAxis(new Vector3(0, 0, 1), -a); } }
const tip = (x: number, y: number, z: number, a: number): V3 => { const X = x - 0.674; return [0.674 + X * Math.cos(a) + y * Math.sin(a), -X * Math.sin(a) + y * Math.cos(a), z]; };

function inside(R: Rig, t: number, id: ShotId, from: number) {
  const s = t - from, lit = (at: V3, span: number) => aim(R.key, at, [-span * 1.6, span * 3.1, span * 2.6], span); lit([0, 0.3, 0], 0.9);
  switch (id) {
    case "jars": R.jars.forEach((j, i) => { const go = from + [0.3, 1.3, 2.65][i], up = land(t, go - 0.18, 0.4), fill = ramp(t, go, go + 0.75), x = (i - 1) * 0.27; j.root.visible = up > 0.01; j.root.position.set(x, 0, 0); j.root.scale.setScalar(Math.max(0.01, up)); j.set(fill, fill > 0 && fill < 1 ? 1 : 0); const z = R.nozzles[i]; z.visible = true; z.position.set(x, 0.43 + 0.25 * (1 - ramp(t, go - 0.3, go)) + 0.3 * ramp(t, go + 0.85, go + 1.2), 0); z.rotation.set(0, -0.9, 0); }); break;
    case "tower": { lit([0, 1, 0], 1.6); R.tower.root.visible = true; const j = R.jars[1], d = AT.drop, fall = clamp((t - (d - 0.32)) / 0.32), hit = t - d; j.root.visible = true; j.root.scale.setScalar(1); j.set(1, 0); const b = hit > 0 ? 0.05 * Math.abs(Math.sin(hit * 11)) * Math.exp(-hit * 5) : 0; j.root.position.set(0, 0.196 + 0.62 * (1 - fall * fall) + b, 0.42);
      const u = clamp(hit / 0.62); R.tower.set(hit < 0 ? 0 : 0.13 * 4 * u * (1 - u)); R.cockS.pose({ at: [0.72, 0, 0.35], turn: 0.35, pitch: -0.15 + 0.35 * ramp(t, d + 0.15, d + 0.45), roll: 0.25 * ramp(t, d + 0.3, d + 0.7) }); break; }
    case "press": { lit([0, 0.4, 0], 1); const pop = [AT.pop91, AT.pop95, 1e9]; R.presses.forEach((p, i) => { p.root.visible = true; p.root.position.set((i - 1) * 0.33, 0, 0); const sq = ramp(t, 14.4, 17.6), gone = t - pop[i], bang = gone > 0 ? Math.exp(-gone * 2.6) : 0, gap = mix(0.58, 0.115, sq) + (gone > 0 ? 0.3 * (1 - Math.exp(-gone * 9)) - 0.12 * ramp(gone, 0.3, 1.2) : 0) + 0.004 * sq * wave(t, 50 + i * 7) * (gone > 0 ? 0 : 1); p.set(gap, t, gone > 0 ? 0.9 * bang : 0.16 * sq * sq, gone > 0 ? ramp(gone, 0, 0.12) : 0);
        if (gone > 0) { const q = rnd(i + 9); for (let k = 0; k < 44; k++) { const a = q() * 6.28, rr = 0.085 * Math.sqrt(q()), u = q(); R.fireS.put([(i - 1) * 0.33 + Math.cos(a) * rr + 0.006 * Math.sin(t * 29 + k), 0.15 + (gap - 0.03) * u, Math.sin(a) * rr], 0.13 * (0.6 + q() * 0.6), fireColor(u * 0.8 + 0.2 * q()), 0.8 * bang + 0.12); } R.glowS.position.set((i - 1) * 0.33, 0.3, 0.32); R.glowS.intensity = Math.max(R.glowS.intensity, 0.9 * bang); } }); break; }
    case "squeeze": case "early": {
      lit([0, 0.95, 0], 0.95); const E = R.engine; E.root.visible = true; const th = crankAt(t); let burn = (_x: number, _y: number) => 0; const intake = id === "squeeze" ? Math.sin(Math.PI * clamp((t - from) / 1.7)) : 0, cyc = id === "squeeze" ? ramp(t, from + 0.1, from + 1.2) : 1;
      const py = Engine.pistonY(th) + 0.56;
      if (id === "squeeze") {
        const sp = t - AT.spark, b = t - AT.boom; if (sp > 0 && b < 0) { const fl = 0.55 + 0.45 * wave(t, 90); for (let i = 0; i < 5; i++) R.engFire.put([0.03 * Math.sin(i * 9 + t * 77), 3.82 - i * 0.035, 0.35], 0.16 + 0.1 * fl, 0xbfd8ff, 0.9 * fl); R.engFire.put([0, 3.76, 0.36], 0.75, 0x7fb0ff, 0.45 * fl); }
        if (b > -0.25) { const sp2 = 0.12 + 1.5 * ramp(b, -0.25, 0.22), pw = ramp(b, -0.25, -0.1) * (1 - 0.65 * ramp(b, 0.25, 0.65)); burn = (x, y) => (Math.hypot(x, y - 3.8) < sp2 ? 1 : 0); E.flame(R.engFire, t, 0, 3.75, sp2, pw, py); E.flame(R.engFire, t + 9, 0, 3.4, sp2 * 0.9, pw * (b > 0 ? 1 : 0), py, 7); E.light.intensity = 0.9 * pw; }
        const m = E.set(th, t, cyc, 0, intake, burn); void m;
      } else {
        const k = knockAt(t, AT.knocks), on = t > AT.knocks[0] ? 1 : 0, w = 0.3 + 0.35 * (1 - k); burn = (x, y) => (on && Math.hypot(x - 0.62, y - 3.62) < 0.45 + 0.28 * Math.min(1, (t - AT.knocks[0]) / 2.5) ? 1 : 0); const m = E.set(th, t, cyc, k, 0, burn); void m;
        if (on) { AT.knocks.forEach((a, i) => { const u = t - a; if (u < 0 || u > 0.55) return; const side = i % 2 ? -0.6 : 0.6; E.flame(R.engFire, t, side, 3.66, w * (0.5 + u), Math.exp(-u * 4.5), py, 3 + i); for (let j = 0; j < 3; j++) R.engFire.put([side * (1 - u * 2.2), 3.62, 0.4], 0.35 + u * 2.6, 0xfff0c0, 0.35 * Math.exp(-u * 9)); }); E.light.position.x = 0.4; E.light.intensity = 0.75 * k; }
      } break; }
    case "door": { lit([0, 0.5, 0], 1.3); const D = R.door; D.root.visible = true; const op = land(t, AT.open, 0.42), rap = knockAt(t, AT.rap, 0.14); D.leaf.rotation.y = -1.75 * op - 0.012 * rap * wave(t, 120); D.leaf.position.z = 0.02 + 0.006 * rap; const inn = ramp(t, AT.open + 0.05, AT.open + 0.45);
      if (op > 0) { R.cockS.pose({ at: [0.02, 0.03, mix(-0.42, -0.02, inn)], turn: Math.PI / 2 - 0.4 - 0.4 * ramp(t, 37.3, 37.6), cycle: t * 12, run: inn < 1 ? 0.6 : 0, pitch: -0.12 * Math.max(0, wave(t, 13)) * ramp(t, 36.55, 36.65) * (1 - ramp(t, 37.5, 37.6)) + 0.05 }); R.glowS.position.set(0, 0.6, -0.5); R.glowS.intensity = 0.8; trail(R.smokeS, t, [0, 0.05, -0.1], 14, 0.5, 0, 0.35, 0.3 * op, 0xe8ddd0); } break; }
    case "book91": case "book95": { lit([0, 0.1, 0], 0.62); const a = id === "book91", b = a ? R.book.n91 : R.book.n95; b.root.visible = true; b.root.position.set(-0.01, 0.012, 0.1); b.root.rotation.set(-Math.PI / 2, 0, 0); b.set(ramp(t, from + 0.05, from + 0.75)); const at = a ? 39.55 : 52.2, peck = Math.max(0, Math.sin(clamp((t - at) / 0.7) * Math.PI * 2)) + (a ? 0 : Math.max(0, Math.sin(clamp((t - 53.9) / 0.35) * Math.PI)));
      R.cockS.pose({ at: [0.17, 0, -0.33], turn: Math.PI / 2 - 0.0, pitch: 0.16 + 0.62 * peck }); break; }
    case "wallet": { lit([0, 0.25, 0], 0.7); R.wallet.root.visible = true; R.wallet.set(s); R.wallet.root.position.set(0, 0.012 + 0.1 * ramp(s, 0.7, 1.8) + 0.008 * wave(t, 6), 0); R.wallet.root.rotation.z = 0.06 * wave(t, 5) * ramp(s, 0.6, 1.2); break; }
    case "tight": R.presses.slice(0, 2).forEach((p, i) => { p.root.visible = true; p.root.position.set(i ? 0.21 : -0.21, 0, 0); const q = ramp(t, from + 0.25, from + 1.5); p.set(mix(0.56, i ? 0.055 : 0.17, q) + 0.0025 * q * wave(t, 60 + i * 9), t, (i ? 0.34 : 0.08) * q, 0); }); break;
    case "same": R.same.forEach((j, i) => { const x = (i - 1) * 0.27, fill = ramp(t, from + 0.12, from + 1.0), st = land(t, AT.stamp, 0.22); j.root.visible = true; j.root.position.set(x, 0, 0); j.root.scale.setScalar(1); j.set(fill, fill > 0 && fill < 1 ? 1 : 0); j.label.visible = true; j.seal.visible = t >= AT.stamp; j.seal.scale.setScalar(1 + 0.12 * (1 - st)); const z = R.sameN[i]; z.visible = true; z.position.set(x, 0.43 + 0.3 * ramp(t, from + 1.05, from + 1.45), 0); z.rotation.set(0, -0.9, 0); }); break;
    case "additive": { lit([0, 0.2, 0], 0.6); const j = R.same[1]; j.root.visible = true; j.root.position.set(0, 0, 0); j.root.scale.setScalar(1); j.seal.visible = j.label.visible = false; j.set(0.96, 0); j.root.rotation.y = Math.PI * 0.85; R.drop.visible = false; const hit = from + 0.62; for (let k = 0; k < 3; k++) { const a = hit + k * 0.3, u = t - a; if (u < 0 && u > -0.32) { const d = 0.215 + 0.42 * (1 - ((u + 0.32) / 0.32) ** 2); R.blue.put([0, d, 0], 0.04, 0x1f6fe0, 1); R.blue.put([0, d, 0.002], 0.026, 0x4d92ff, 1); } }
      const q = rnd(6); for (let i = 0; i < 40; i++) { const b = q(), u = t - hit - b * 0.7; if (u < 0) continue; const a = q() * 6.28, sp = Math.min(0.074, 0.012 + 0.075 * u * (0.4 + q())); R.blue.put([Math.cos(a) * sp, Math.max(0.03, 0.2 - 0.2 * u * (0.4 + 0.8 * q()) + 0.012 * wave(t, 4, i)), Math.sin(a) * sp + 0.02], 0.03 + 0.055 * Math.min(1, u), 0x1c62d6, 0.55, a + t * 0.6); } break; }
    case "scrub": { const V = R.valves[0]; lit([0, 0.4, 0], 0.95); V.root.visible = true; V.root.position.set(0, 0.012, 0); V.root.scale.setScalar(0.85); V.root.rotation.y = t * 1.4; V.set(0.62 * (1 - ramp(s, 0.25, 1.75))); R.brush.visible = true; const m = wave(t, 21); R.brush.position.set(0.1 + 0.045 * m, 0.3 + 0.075 * wave(t, 5.2), 0.15); R.brush.rotation.set(1.15, 0.1, 0.55 + 0.06 * m);
      const q = rnd(8); for (let i = 0; i < 34; i++) { const a = q() * 6.28, h = q(), u = ((t * (0.5 + q()) + q()) % 1), rr = 0.05 + 0.1 * (1 - h); R.smokeS.put([Math.cos(a) * rr, 0.08 + 0.33 * h - 0.05 * u, Math.sin(a) * rr + 0.05], 0.09 * Math.sin(Math.PI * u) * ramp(s, 0.1, 0.6), 0xf4fbff, 0.8, a); } break; }
    case "crud": { lit([0, 0.4, 0], 1); R.valves.forEach((V, i) => { V.root.visible = true; V.root.scale.setScalar(0.85); V.root.position.set(i ? 0.24 : -0.24, 0.012, 0); V.root.rotation.y = 0.5 * t + i; V.set(i ? ramp(t, 67.7, 71.2) : 0.035); }); if (t > 69) { const q = rnd(2); for (let i = 0; i < 16; i++) { const u = (t * 0.7 + q()) % 1, x = 0.24 + (q() - 0.5) * 0.3; R.smokeS.put([x, 0.35 - 0.33 * u * u, 0.17 * q()], 0.018, 0x14110f, 0.9); } } break; }
    case "tank": case "glass": { lit([0, 0.2, 0], 0.75); const T = R.tank, g = id === "glass", l = g ? 1 : ramp(t, 75.7, 76.1), up = g ? 0 : 0.1 * land(t, 76.6, 0.7) + 0.004 * wave(t, 3) * ramp(t, 76.6, 77); T.root.visible = true; T.root.position.set(g ? -0.13 : 0, 0.012, g ? -0.12 : 0); T.set(g ? 0 : l * (0.75 + 0.25 * wave(t, 6)), up); T.slice.visible = !g;
      if (g) { R.tumbler.root.visible = true; R.tumbler.root.scale.setScalar(1.5); /* a 250 ml glass beside a 5.5 litre tank */ R.tumbler.root.position.set(0.235, 0.0, 0.12); const k = ramp(s, 0.25, 1.35); R.tumbler.set(0.72 * k); R.pour.visible = k > 0 && k < 1; R.pour.position.set(0.18, 0.21, 0.12); R.cockS.pose({ at: [0.47, 0, -0.02], turn: 0.55, pitch: 0.12 + 0.3 * ramp(t, 81.0, 81.3), roll: 0.2 * ramp(t, 81.2, 81.6) }); } break; }
    default:
  }
}

const BACKDROP: Partial<Record<ShotId, [string, string]>> = {
  jars: ["#f6e7c6", "#d9a14b"], tower: ["#cfe7ee", "#4c8ea6"], press: ["#e3ded6", "#8d8374"], squeeze: ["#d5dde3", "#6b7d8a"], early: ["#efc6a6", "#a3492b"], door: ["#e9e2d6", "#8f8170"], book91: ["#d9ecd9", "#6fa587"], wallet: ["#f7dfd2", "#cc7a5c"],
  book95: ["#f6d9d4", "#bf6157"], tight: ["#e3ded6", "#8d8374"], same: ["#dcebf4", "#6d9ab8"], additive: ["#fbeccb", "#dba83c"], scrub: ["#d8eef5", "#5fa3bd"], crud: ["#e6dccd", "#94775a"], tank: ["#dfe6ea", "#8fa3ad"], glass: ["#dfe6ea", "#8fa3ad"],
};

export function Reel({ step = 1, at, sound = false, plain = false }: { step?: number; at?: number[]; sound?: boolean; plain?: boolean }) {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig(), t = at ? at[Math.min(at.length - 1, frame)] : (frame * step) / FPS;
  const front = useRef<HTMLCanvasElement>(null), back = useRef<HTMLCanvasElement>(null), state = useRef<{ r: WebGLRenderer; rig: Rig } | null>(null);
  const [assets, setAssets] = useState<Loaded | null>(null), [handle] = useState(() => delayRender("models", { timeoutInMilliseconds: 120000 }));
  useEffect(() => { load().then(setAssets).catch((e) => { throw e; }); }, []);
  useLayoutEffect(() => {
    if (!assets) return;
    if (!state.current) {
      const r = new WebGLRenderer({ canvas: front.current!, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(Math.round(width * SS), Math.round(height * SS), false); r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap;
      state.current = { r, rig: build(r, assets, width, height) };
    }
    draw(state.current.rig, state.current.r, back.current!, t); continueRender(handle);
  }, [assets, t, width, height, handle]);
  const { id } = shotAt(t), smear = STREET[id], out = smear !== undefined, bg = BACKDROP[id] ?? ["#ddd", "#999"], bx = out ? 8 + speedAt(t) * 3.1 * smear : 0;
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
  const c = CAPTIONS.find((x) => t >= x.from && t < x.to); if (!c) return null; const k = clamp((t - c.from) / 0.1), pop = 0.9 + 0.1 * (1 - (1 - k) ** 3);
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1420, display: "flex", justifyContent: "center", transform: `scale(${pop})` }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 78, lineHeight: 1.08, textAlign: "center", textWrap: "balance", color: "#fff", letterSpacing: "-0.015em", WebkitTextStroke: "14px #101114", paintOrder: "stroke fill", textShadow: "0 8px 22px rgba(0,0,0,.45)" }}>
        {c.text.split(/(\*[^*]+\*)/).map((s, i) => s.startsWith("*") ? <span key={i} style={{ color: "#ffd21f" }}>{s.slice(1, -1)}</span> : s)}
      </div>
    </div>
  );
}
