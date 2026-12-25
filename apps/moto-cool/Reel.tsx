// "Air, oil, o liquid-cooled? Alin ang motor mo?" — Tagalog, 9:16, 30 fps.
// Two layers a frame: the street (blurred by CSS: depth of field and motion blur) and, sharp in front of it, whoever is
// acting; or a studio with props. Motorcycles, rooster: scans and models (CC BY); props: props.ts; the cutaway: engine.ts.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ACESFilmicToneMapping, type BufferAttribute, Color, CylinderGeometry, type DataTexture, DirectionalLight, EquirectangularReflectionMapping, Euler, FrontSide, Group, HemisphereLight, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, type Object3D, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Scene, ShadowMaterial, type Texture, TextureLoader, TorusGeometry, Vector3, WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, loadNunito } from "../../src/kit/remotion/base";
import { CAPTIONS } from "./captions";
import { AT, CUTS, SECONDS, type ShotId, shotAt } from "./cues";
import { Engine } from "./engine";
import { Bottle, Egg, Flow, makeCard, makeFan, makeJug, makePan, makePlinth, makeTap, makeTrivet, Melt, Motor, Radiator, Streaks, tube, Volcano } from "./props";
import { type Pose, Rider } from "./rider";
import { brighten, Rooster } from "./rooster";
import { LOOP, makeEnd, makeRoad, makeStreet } from "./street";
import { clamp, fireColor, gritTex, jet, land, mix, mix3, Puffs, ramp, rnd, std, type V3, wave } from "./util";

export { SECONDS };
export const FPS = 30;
const SS = 1.35;
const drift = (t: number, amp: number): V3 => [amp * (wave(t, 1.1) + 0.5 * wave(t, 2.7, 1)), amp * (wave(t, 1.4, 2) + 0.4 * wave(t, 3.1)), 0];
/** The street shots, and how far sideways each smears with speed (side-on shots most). */
const STREET: Partial<Record<ShotId, number>> = { melt: 0, who: 0, air: 0.8, jam: 0, mio: 0.9, gix: 0.6, bros: 0, snip: 0, fly: 0, check: 0 };
function speedAt(t: number) { const { id, from } = shotAt(t), s = t - from; if (id === "air") return 9; if (id === "mio") return 8 - 2 * ramp(s, 0.8, 1.6); if (id === "gix") return mix(7, 14, ramp(s, 0, 1.2)); return 0; }
const FRAMES = Math.ceil(SECONDS * FPS) + 2;
const POS = (() => { const p = new Float64Array(FRAMES); for (let f = 1; f < FRAMES; f++) p[f] = p[f - 1] + speedAt(f / FPS) / FPS; return p; })();

// ---- wheels the scooter's scan can't turn ----
const WHEEL_R = 0.222;
class Wheel {
  root = new Group(); private spin = new Group(); private tyre: Mesh; private base: Float32Array;
  constructor(rim = 0x2b2d31) {
    const rubber = new MeshStandardMaterial({ color: 0x1c1d1f, roughness: 0.82, bumpMap: gritTex(), bumpScale: 1 }), alloy = std(rim, 0.38, rim === 0x2b2d31 ? 0.8 : 0.1), lip = std(0xb9bdc4, 0.22, 1);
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

// ---- the four motorcycles ----
type Spec = { file: "sniper" | "tmx" | "gixxer" | "mio"; grip: V3; hip: V3; foot: V3; lean: number; pipe: V3; built?: { front: [number, number]; rear: [number, number]; r: number; rim: number } };
const SPEC: Record<Spec["file"], Spec> = {
  sniper: { file: "sniper", grip: [-0.353, 1.003, 0.3], hip: [0.17, 0.9, 0], foot: [0.1, 0.3, 0.19], lean: 0.3, pipe: [0.75, 0.42, -0.16] },
  tmx: { file: "tmx", grip: [-0.206, 1.03, 0.3], hip: [0.27, 0.88, 0], foot: [0.06, 0.28, 0.19], lean: 0.16, pipe: [0.8, 0.32, -0.16] },
  gixxer: { file: "gixxer", grip: [-0.327, 0.95, 0.315], hip: [0.3, 0.87, 0], foot: [0.2, 0.31, 0.19], lean: 0.36, pipe: [0.7, 0.35, -0.18] },
  mio: { file: "mio", grip: [-0.21, 0.985, 0.31], hip: [0.17, 0.865, 0], foot: [-0.14, 0.3, 0.12], lean: 0.12, pipe: [0.8, 0.35, -0.14], built: { front: [-0.63, 0.254], rear: [0.63, 0.239], r: 0.235, rim: 0xe0a512 } },
};
const MIRROR = ([x, y, z]: V3): V3 => [x, y, -z];
class Bike {
  root = new Group(); body = new Group(); mats: MeshStandardMaterial[] = []; private wheels: Group[] = []; private built: Wheel[] = [];
  constructor(scan: Object3D, public spec: Spec, paint: Record<string, number> = {}) {
    const s = scan.clone(true); s.rotation.y = Math.PI; this.body.add(s); this.root.add(this.body); this.root.updateMatrixWorld(true); const made = new Map<string, MeshStandardMaterial>();
    s.traverse((o) => {
      const m = o as Mesh; if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; const old = m.material as MeshStandardMaterial; let n = made.get(old.uuid);
      if (!n) { n = spec.built ? new MeshStandardMaterial({ map: old.map, color: old.color, roughness: 0.42, metalness: 0.05, side: 2 }) : old.clone(); if (paint[old.name] !== undefined) n.color.set(paint[old.name]); if (/gloss|paint|white|stripe/.test(old.name)) n.roughness = 0.24; made.set(old.uuid, n); this.mats.push(n); } m.material = n;
    });
    if (spec.built) { const b = spec.built; for (const [x, y] of [b.front, b.rear]) { const w = new Wheel(b.rim); w.root.scale.setScalar(b.r / WHEEL_R); w.root.position.set(x, y, 0); this.body.add(w.root); this.built.push(w); } }
    else for (const name of ["wheelF", "wheelR"]) { const w = s.getObjectByName(name)!, g = new Group(); w.getWorldPosition(g.position); this.body.add(g); g.updateMatrixWorld(true); g.attach(w); this.wheels.push(g); }
  }
  /** Stand it somewhere, wheels turned by the distance covered. */
  set(at: V3, turn: number, travel = 0, lean = 0) { this.root.visible = true; this.root.position.set(...at); this.root.rotation.set(lean, turn, 0, "YXZ"); this.body.position.set(0, 0, 0); this.body.rotation.set(0, 0, 0); for (const w of this.wheels) w.rotation.z = travel / 0.295; for (const w of this.built) w.set(travel / 0.235); }
  ghost(k: number) { for (const m of this.mats) { const on = k > 0.01; if (m.transparent !== on) { m.transparent = on; m.side = on ? FrontSide : 2; m.needsUpdate = true; } m.opacity = 1 - k; m.depthWrite = !on; } this.body.children[0].traverse((o) => { o.castShadow = k < 0.5; }); }
}

type Rig = ReturnType<typeof build>;
function build(r: WebGLRenderer, A: Loaded, w: number, h: number) {
  const pm = new PMREMGenerator(r), townEnv = pm.fromEquirectangular(A.town).texture, studioEnv = pm.fromEquirectangular(A.studio).texture; A.town.mapping = EquirectangularReflectionMapping;
  const sun = (i: number, color = 0xfff1dc) => { const l = new DirectionalLight(color, i); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0004; l.shadow.radius = 3; return l; };
  // Behind: the street.
  const back = new Scene(); back.background = A.town; back.backgroundRotation = new Euler(0, 1.2, 0); back.environment = townEnv; back.environmentIntensity = 0.75;
  const sunB = sun(2.6); aim(sunB, [0, 0, 0], [-6, 12, 9], 16); sunB.shadow.normalBias = 0.05; back.add(sunB);
  const street = makeStreet(), road = makeRoad(A.asphalt, A.asphaltN); const end = makeEnd(); back.add(street, road, end); street.traverse((o) => { const m = o as Mesh; if (m.isMesh) m.castShadow = m.receiveShadow = true; });
  // In front: motorcycles, riders, the rooster, and sharp props.
  const fore = new Scene(); fore.environment = townEnv; fore.environmentIntensity = 0.85; fore.environmentRotation = new Euler(0, 1.2, 0);
  const sunF = sun(2.7); fore.add(sunF, sunF.target, new HemisphereLight(0xdfeaff, 0x6b6257, 0.35));
  const shadowFloor = (o: number) => { const f = new Mesh(new PlaneGeometry(60, 30), new ShadowMaterial({ opacity: o, color: 0x0b0d12 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; return f; };
  const floorS = shadowFloor(0.34); fore.add(shadowFloor(0.5));
  const RED = { paint: 0xa81016, stripe: 0x141518, fork: 0x33363b, white: 0x1b1c20 };
  const bikes = { sniper: new Bike(A.sniper, SPEC.sniper), tmx: new Bike(A.tmx, SPEC.tmx), gix: new Bike(A.gixxer, SPEC.gixxer), gix2: new Bike(A.gixxer, SPEC.gixxer, RED), mio: new Bike(A.mio, SPEC.mio) }, melty = new Bike(A.sniper, SPEC.sniper); for (const b of [...Object.values(bikes), melty]) fore.add(b.root);
  const melt = new Melt(melty.root), puddle = new Mesh(new CylinderGeometry(1, 1.04, 0.012, 80), std(0x6a070b, 0.85)); { const p = puddle.geometry.attributes.position as BufferAttribute; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.1 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 7) + 0.03 * Math.sin(a * 13); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } } puddle.receiveShadow = true; fore.add(puddle);
  const rider2 = new Rider(cloneSkinned(A.rider), A.helmet.clone(true), A.denim, { shirt: 0x2b3038, helmet: 0x1c62d6, shoes: 0xf0f0ee }), rider = new Rider(A.rider, A.helmet, A.denim); fore.add(rider.root, rider2.root);
  brighten(A.rooster); const cock = new Rooster(A.rooster), cockS = new Rooster(A.rooster); fore.add(cock.root);
  const AIR = 0x2f86c9, OIL = 0xd08a12, COOL = 0x1f9d4c, card = (a: string, b: string, c: number, w?: number) => makeCard(a, b, c, w);
  const three = [card("HANGIN", "", AIR), card("LANGIS", "", OIL), card("COOLANT", "", COOL)], brosC = [card("155", "HANGIN", AIR), card("250", "LANGIS", OIL)], twins = [card("SNIPER", "COOLANT", COOL), card("AEROX", "COOLANT", COOL)]; fore.add(...three, ...brosC, ...twins);
  const inMio = new Motor("air", true); fore.add(inMio.root);
  const fire = new Puffs(150, true), smoke = new Puffs(110, false), glowF = new PointLight(0xff8a30, 0, 6, 1.6); fore.add(fire.root, smoke.root, glowF);
  // The studio.
  const stage = new Scene(); stage.environment = studioEnv; stage.environmentIntensity = 0.62;
  const key = sun(3.0), rim = new DirectionalLight(0x9cc4ff, 1.3); rim.position.set(5, 3, -5); stage.add(key, key.target, rim, new HemisphereLight(0xffffff, 0x8a8f99, 0.35), floorS, cockS.root);
  const S = <T extends { root: Group }>(x: T) => { stage.add(x.root); return x; }, G = <T extends Object3D>(x: T) => { stage.add(x); return x; };
  const volcano = S(new Volcano()), temps = [G(card("LAVA", "1,200°C", 0xd2491c, 0.5)), G(card("APOY", "2,500°C", 0xd2491c, 0.5))];
  const engine = S(new Engine(A.moving, A.still)), engFire = new Puffs(150, true); engine.root.add(engFire.root);
  const air = S(new Motor("air")), fanned = S(new Motor("air", true)), oiled = S(new Motor("oil")), wet = S(new Motor("liquid")), streaks = new Streaks(); stage.add(streaks.root);
  const pan = G(makePan());
  const hot = new Color(0xff4a12), warm = new Color(0xd97a14), amber = new Color(0xe8b233), green = new Color(0x18b04c), teal = new Color(0x19c3b0), shift = (a: Color, b: Color, c: Color) => (u: number) => (u < 0.5 ? a.clone().lerp(b, u * 2) : b.clone().lerp(c, u * 2 - 1));
  const cooler = S(new Radiator(0.24, 0.17, true)), rad = S(new Radiator(0.34, 0.42)), fan = G(makeFan(0.13));
  const oilOut = S(new Flow([[-0.02, 0.45, 0.11], [-0.1, 0.5, 0.2], [-0.28, 0.52, 0.16], [-0.42, 0.45, 0.06], [-0.44, 0.33, 0.02]], 0.016, shift(hot, hot, warm))), oilIn = S(new Flow([[-0.68, 0.33, 0.02], [-0.7, 0.18, 0.06], [-0.6, 0.06, 0.14], [-0.3, 0.05, 0.2], [-0.12, 0.09, 0.14]], 0.016, shift(amber, amber, amber)));
  const wetOut = S(new Flow([[-0.1, 0.36, 0.08], [-0.2, 0.44, 0.15], [-0.36, 0.5, 0.12], [-0.44, 0.44, 0.05]], 0.022, shift(hot, warm, warm))), wetIn = S(new Flow([[-0.44, 0.09, 0.05], [-0.36, 0.04, 0.14], [-0.22, 0.12, 0.17], [-0.1, 0.2, 0.08]], 0.022, shift(teal, green, green)));
  const oldRad = S(new Radiator(0.5, 0.36)), tap = G(makeTap()), jug = G(makeJug()), pour = G(tube([[0, 0, 0], [0.001, -0.08, 0], [0, -0.2, 0]], 0.0095, new MeshPhysicalMaterial({ color: 0xcfe9f5, transparent: true, opacity: 0.6, roughness: 0.05, clearcoat: 1 }) as MeshStandardMaterial));
  const drink = [S(new Bottle("TUBIG", 0x9fd6ee, 0x1f6fb5)), S(new Bottle("COOLANT", 0x25c75c, 0x14733a))], stands = [G(makeTrivet()), G(makeTrivet())];
  const bigRad = S(new Radiator(0.78, 0.5)), podium = [makePlinth(0.21, 0.5, 0x2f86c9), makePlinth(0.21, 0.5, 0xd08a12), makePlinth(0.21, 0.5, 0x1f9d4c)].map(G), signs = [card("HANGIN", "MURA", AIR, 0.36), card("LANGIS", "GITNA", OIL, 0.36), card("COOLANT", "MALAMIG", COOL, 0.36)].map(G), smalls = [new Motor("air"), new Motor("oil"), new Motor("liquid")].map(S);
  const fried = S(new Egg(0.115)); for (const m of [air, inMio]) m.wire.visible = false;
  const fireS = new Puffs(260, true), smokeS = new Puffs(150, false), glowS = new PointLight(0xff8a30, 0, 4, 1.6); stage.add(fireS.root, smokeS.root, glowS);
  const cam = new PerspectiveCamera(40, w / h, 0.02, 120);
  const foreAll: Object3D[] = [...Object.values(bikes).map((b) => b.root), melty.root, puddle, rider.root, rider2.root, cock.root, ...three, ...brosC, ...twins, inMio.root];
  const stageAll: Object3D[] = [cockS.root, volcano.root, ...temps, engine.root, air.root, fanned.root, oiled.root, wet.root, streaks.root, pan, cooler.root, rad.root, fan, oilOut.root, oilIn.root, wetOut.root, wetIn.root, oldRad.root, tap, jug, pour, ...drink.map((d) => d.root), ...stands, bigRad.root, ...podium, ...signs, ...smalls.map((m) => m.root), fried.root];
  return { back, street, road, fore, sunF, bikes, melty, melt, puddle, rider, rider2, cock, cockS, three, brosC, twins, inMio, fire, smoke, glowF, stage, key, floorS, volcano, temps, engine, engFire, air, fanned, oiled, wet, streaks, pan, cooler, rad, fan, oilOut, oilIn, wetOut, wetIn, oldRad, tap, jug, pour, drink, stands, bigRad, podium, signs, smalls, fried, fireS, smokeS, glowS, cam, foreAll, stageAll };
}
/** Points a light at `at` and fits its shadow to `span` metres round it. */
function aim(l: DirectionalLight, at: V3, from: V3, span: number) {
  l.position.set(at[0] + from[0], at[1] + from[1], at[2] + from[2]); l.target.position.set(...at); l.target.updateMatrixWorld();
  Object.assign(l.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.1, far: Math.hypot(...from) * 2 + span }); l.shadow.camera.updateProjectionMatrix(); l.shadow.normalBias = 0.005 * span;
}


// ---- the rider's poses ----
/** Sitting on `b`, wherever and however it stands. */
function ride(R: Rider, b: Bike, over: Partial<Pose> = {}) {
  const s = b.spec; R.root.rotation.set(0, -Math.PI / 2, 0); R.root.visible = true;
  R.pose({ hip: s.hip, lean: s.lean, nod: 0.02, turn: 0, handL: s.grip, handR: MIRROR(s.grip), footL: s.foot, footR: MIRROR(s.foot), toeL: 0, toeR: 0, twist: 0, grip: 1, ...over });
  const p = R.root.position, a = b.root.rotation.y, x = p.x, z = p.z; p.x = x * Math.cos(a) + z * Math.sin(a) + b.root.position.x; p.z = -x * Math.sin(a) + z * Math.cos(a) + b.root.position.z; p.y += b.root.position.y; R.root.rotation.y += a;
}
const DOWN: V3 = [0.05, 0, 0.36]; // a foot on the road

type Loaded = { town: DataTexture; studio: DataTexture; asphalt: Texture; asphaltN: Texture; denim: Texture; sniper: Object3D; tmx: Object3D; gixxer: Object3D; mio: Object3D; rider: Object3D; helmet: Object3D; rooster: Object3D; moving: Object3D; still: Object3D };
async function load(): Promise<Loaded> {
  const gltf = new GLTFLoader(), hdr = new HDRLoader(), tex = new TextureLoader(), f = (n: string) => staticFile(`assets/${n}`);
  const [town, studio, asphalt, asphaltN, denim, ...g] = await Promise.all([hdr.loadAsync(f("pretville_street.hdr")), hdr.loadAsync(f("photo_studio_01.hdr")), tex.loadAsync(f("asphalt_02_Diffuse.jpg")), tex.loadAsync(f("asphalt_02_nor_gl.jpg")), tex.loadAsync(f("denim_fabric_nor_gl.jpg")), ...["sniper", "tmx", "gixxer", "mio", "rider", "helmet", "rooster", "engine_moving", "engine_static"].map((n) => gltf.loadAsync(f(`${n}.glb`)))] as const) as [DataTexture, DataTexture, Texture, Texture, Texture, ...{ scene: Object3D }[]];
  await loadNunito(); await document.fonts.load("900 40px 'Arial Black'");
  const [sniper, tmx, gixxer, mio, rider, helmet, rooster, moving, still] = g.map((x) => x.scene); return { town, studio, asphalt, asphaltN, denim, sniper, tmx, gixxer, mio, rider, helmet, rooster, moving, still };
}

// ---- the camera, shot by shot ----
type Cam = { pos: V3; look: V3; fov: number };
function camera(t: number): Cam {
  const { id, k, from } = shotAt(t), e = k * k * (3 - 2 * k);
  const go = (p0: V3, p1: V3, l0: V3, l1: V3, fov: number, amp = 0.006, q = e, shake = 0): Cam => { const d = drift(t, amp); return { pos: mix3(p0, p1, q).map((v, i) => v + d[i] + shake * Math.sin(t * (83 + i * 17) + i)) as V3, look: mix3(l0, l1, q).map((v, i) => v + shake * 0.7 * Math.sin(t * (71 + i * 23))) as V3, fov }; };
  switch (id) {
    case "volcano": return go([-0.5, 1.0, 4.35], [0.3, 0.9, 3.9], [-0.03, 0.46, 0], [0.03, 0.46, 0], 36, 0.004, k);
    case "melt": return go([-2.7, 1.25, 3.2], [-2.35, 0.95, 2.75], [0.02, 0.85, 0], [0.05, 0.5, 0], 38, 0.005, ramp(t, from, AT.back - 0.3));
    case "who": return go([-8.6, 1.75, 1.0], [-8.3, 1.55, -0.35], [0, 0.42, 0], [0, 0.42, 0], 34, 0.01);
    case "air": return go([-2.9, 1.0, 3.7], [-3.6, 1.05, 3.3], [0.1, 0.8, 0], [0.05, 0.8, 0], 40, 0.012);
    case "fins": return go([-0.62, 0.62, 1.75], [0.34, 0.5, 1.6], [0.02, 0.3, 0], [0.05, 0.3, 0], 34, 0.003, k);
    case "jam": return go([-5.0, 1.55, 2.6], [-4.4, 1.3, 2.3], [0.1, 0.85, 0], [0.1, 0.9, 0], 38, 0.008);
    case "pan": return go([-1.6, 3.5, 6.4], [-0.5, 3.2, 6.7], [0.15, 0.5, 0], [0.2, 0.5, 0], 42, 0.008);
    case "mio": return go([-2.0, 0.95, 3.9], [-0.9, 0.85, 3.9], [0.05, 0.78, 0], [0.08, 0.66, 0], 40, 0.01, ramp(t, AT.ghost - 0.4, AT.ghost + 1.1));
    case "fan": return go([-0.75, 0.55, 2.7], [0.1, 0.52, 2.75], [0.1, 0.28, 0], [0.17, 0.28, 0], 36, 0.003);
    case "gix": return go([-3.6, 0.7, 2.1], [-4.0, 0.95, 2.5], [0, 0.8, 0], [0.05, 0.82, 0], 40, 0.012);
    case "oil": return go([-0.7, 0.95, 3.15], [-0.45, 0.5, 2.8], [-0.24, 0.3, 0], [-0.25, 0.29, 0], 36, 0.003);
    case "bros": return go([-7.0, 1.55, 0.6], [-6.5, 1.35, -0.25], [0, 0.55, 0], [0, 0.57, 0], 34, 0.008);
    case "snip": return go([-5.6, 1.35, 0.9], [-5.8, 1.2, 0.95], [0, 0.62, -0.42], [0, 0.5, 0.1], 35, 0.008, ramp(t, AT.aerox - 1.0, AT.aerox));
    case "loop": return go([0.25, 0.85, 3.65], [-0.45, 0.55, 3.4], [-0.27, 0.27, 0], [-0.27, 0.27, 0], 36, 0.003, k);
    case "rust": return go([-0.6, 0.8, 2.5], [-0.25, 0.6, 2.35], [0.03, 0.3, 0], [0.04, 0.28, 0], 36, 0.003);
    case "boil": return go([-0.3, 0.66, 2.3], [0.15, 0.55, 2.2], [0.02, 0.24, 0], [0.04, 0.25, 0], 36, 0.003, k);
    case "cap": { const b = t - AT.pop; return go([-0.95, 1.15, 2.75], [-0.6, 1.05, 4.1], [-0.05, 0.6, 0], [-0.12, 1.12, 0], 38, 0.003, 0.12 * ramp(t, from, AT.pop) + 0.88 * ramp(b, 0, 0.35), b > 0 ? 0.016 * Math.exp(-b * 2.2) : 0); }
    case "fly": return go([-2.0, 0.55, 3.3], [-2.1, 0.5, 3.35], [0.0, 1.6, -0.4], [0.0, 1.72, -0.4], 48, 0.006);
    case "best": return go([-0.5, 1.3, 5.0], [0.25, 1.1, 4.7], [0, 0.6, 0], [0, 0.62, 0], 36, 0.004, k);
    case "check": return go([-3.0, 1.25, 3.0], [-2.4, 1.05, 2.6], [-0.05, 0.7, 0.2], [-0.05, 0.62, 0.2], 38, 0.006);
    case "fry": return go([-0.5, 1.45, 1.55], [-0.2, 1.3, 1.85], [-0.05, 0.44, 0], [0.08, 0.42, 0], 36, 0.003, k);
    case "egg": { const q = ramp(t, AT.stare - 0.1, AT.stare + 0.35); return go([-0.05, 1.12, 2.15], [0.12, 0.8, 1.35], [0.1, 0.42, 0], [0.24, 0.53, 0], 38, 0.003, q); }
  }
}

function draw(R: Rig, r: WebGLRenderer, backCv: HTMLCanvasElement, t: number) {
  const f = Math.min(FRAMES - 1, Math.max(0, Math.round(t * FPS))), { id, from } = shotAt(t), pos = POS[f], cam = R.cam, c = camera(t), out = id in STREET;
  cam.fov = c.fov; cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(new Vector3(...c.look)); cam.setViewOffset(1080, 1920, 0, out ? 50 : 110, 1080, 1920); // the captions sit low: lift the picture
  R.back.backgroundRotation.y = c.pos[0] < -4.6 || id === "fly" ? -0.2 : 1.2; r.setClearColor(0x000000, 0);
  for (const o of R.foreAll) o.visible = false; for (const o of R.stageAll) o.visible = false;
  const here = out ? R.fore : R.stage; for (const o of [R.bikes.tmx.root, R.rider.root]) if (o.parent !== here) here.add(o); // these two also act in the studio
  for (const p of [R.fire, R.smoke, R.fireS, R.smokeS, R.engFire]) p.begin(); R.glowF.intensity = R.glowS.intensity = R.engine.light.intensity = 0;
  if (out) { outside(R, t, id, from, pos); const v = pos % LOOP; R.street.position.x = v; R.road.position.x = v; r.render(R.back, cam); backCv.getContext("2d")!.drawImage(r.domElement, 0, 0, backCv.width, backCv.height); r.render(R.fore, cam); }
  else { inside(R, t, id, from); r.render(R.stage, cam); }
}

/** Smoke that hangs behind something moving forward. */
function trail(p: Puffs, t: number, at: V3, n: number, rise: number, drag: number, size: number, op: number, color: number, seed = 4) {
  const q = rnd(seed); for (let i = 0; i < n; i++) { const life = 0.9 + q() * 0.7, u = ((t + q() * 5) % life) / life; p.put([at[0] + drag * u * life + (q() - 0.5) * 0.12, at[1] + rise * u + (q() - 0.5) * 0.08, at[2] + (q() - 0.5) * 0.18], size * (0.35 + u), color, op * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05)), q() * 6 + u); }
}


/** Heat shimmer you can see: thin pale wisps going up. */
const steam = (p: Puffs, t: number, at: V3, n: number, w: number, rise: number, size: number, op: number, seed = 3, color = 0xffffff) => { const q = rnd(seed); for (let i = 0; i < n; i++) { const u = (t * (0.45 + 0.3 * q()) + q()) % 1, x = (q() - 0.5) * w, z = (q() - 0.5) * w; p.put([at[0] + x + 0.05 * wave(t, 2.2, i) * u, at[1] + rise * u, at[2] + z], size * (0.4 + u), color, op * Math.sin(Math.PI * u), q() * 6 + u); } };

function outside(R: Rig, t: number, id: ShotId, from: number, pos: number) {
  const s = t - from, B = R.bikes; aim(R.sunF, [0, 0.6, 0], [-3.4, 6.2, 4.9], 2.6);
  const buzz = 0.0012 * wave(t, 72), hum = 0.003 * wave(t, 19), bob = 0.004 * wave(t, 13);
  const on = (b: Bike): V3 => [b.spec.hip[0], b.spec.hip[1] + bob, 0];
  switch (id) {
    case "melt": { // the whole motorcycle slumps, then he snaps out of it
      const k = ramp(t, AT.sag, AT.sag + 1.25) * (t < AT.back ? 1 : 0), again = land(t, AT.back, 0.35), b = t < AT.back ? R.melty : B.sniper; b.set([0, 0, 0], 0); b.body.position.y = buzz; if (t < AT.back) R.melt.set(k); else b.body.scale.set(1, 0.9 + 0.1 * again, 1);
      if (k > 0) { R.puddle.visible = true; R.puddle.position.set(0.02, 0.0065, 0); R.puddle.scale.set(0.35 + 0.72 * k, 1, 0.1 + 0.52 * k); }
      const y = mix(0.9, 0.2, k), hy = mix(1.003, 0.62, k); ride(R.rider, b, { hip: [mix(0.17, 0.25, k), y, 0], lean: mix(0.22, -0.1, k), nod: 0.1 + 0.45 * ramp(k, 0.2, 0.7) - 0.3 * ramp(t, 5.75, 6), turn: 0.55 * ramp(t, 5.65, 5.9) * (t < AT.back ? 1 : 0), handL: [mix(-0.353, -0.3, k), hy, mix(0.3, 0.36, k)], handR: [mix(-0.353, -0.3, k), hy, -mix(0.3, 0.36, k)], footL: [mix(0.1, -0.52, k), mix(0.3, 0.03, k), mix(0.19, 0.26, k)], footR: [mix(0.1, -0.5, k), mix(0.3, 0.03, k), -mix(0.19, 0.26, k)], toeL: -0.5 * k, toeR: -0.5 * k, grip: 1 - 0.6 * k });
      if (k > 0) steam(R.smoke, t, [0, 0.1, 0], 20, 1.2, 0.9, 0.45, 0.35 * k); break; }
    case "who": { const row = [B.tmx, B.gix, B.sniper]; row.forEach((b, i) => { b.set([0, 0, (1 - i) * 0.82], 0); b.body.position.y = buzz; const c = R.three[i], k = land(t, AT.cards[i], 0.3); c.visible = k > 0.01; c.position.set(-1.35, 0, (1 - i) * 0.82); c.rotation.y = -Math.PI / 2; c.scale.setScalar(Math.max(0.01, k)); });
      aim(R.sunF, [0, 0.6, 0], [-4.6, 6.2, 3.6], 3.2); const x = mix(1.75, -1.9, ramp(s, 0.5, 5.4)); R.cock.pose({ at: [-2.15, 0, -x], turn: -Math.PI / 2, cycle: (1.75 - x) * 8.5, run: 0.7, pitch: 0.05 }); break; }
    case "air": { const T = B.tmx, G2 = B.gix2, j = ramp(t, 14.9, 16.1); T.set([0.12 * j, 0, 0.35 * j], 0, pos); T.body.position.y = hum; ride(R.rider, T, { hip: on(T), turn: -0.75 * ramp(t, 15.5, 15.9) * (1 - ramp(t, 16.8, 17.1)) }); R.rider.root.position.y += hum;
      G2.set([mix(3.4, -0.5, j), 0, -0.75], 0, pos + 3.9 * j); G2.body.position.y = -hum; ride(R.rider2, G2, { hip: on(G2), turn: 0.6 * ramp(t, 16.2, 16.6) }); aim(R.sunF, [0, 0.6, 0], [-3.4, 6.2, 4.9], 3.6); break; }
    case "jam": { // nobody is moving
      const T = B.tmx; T.set([0, 0, 0.1], 0); T.body.position.y = buzz; ride(R.rider, T, { footL: DOWN, footR: MIRROR(DOWN), nod: 0.12, turn: 0.5 * wave(t, 2.6) }); B.mio.set([0.25, 0, -1.0], 0); B.mio.ghost(0); B.gix2.set([1.9, 0, 0.55], 0); ride(R.rider2, B.gix2, { footL: DOWN, footR: MIRROR(DOWN), nod: 0.3 }); B.sniper.set([-1.75, 0, -0.55], 0); aim(R.sunF, [0, 0.6, 0], [-3.4, 6.2, 4.9], 4);
      for (const [x, z] of [[0.85, 0.0], [-0.95, -0.7], [2.8, 0.4]] as const) trail(R.smoke, t + x, [x, 0.4, z], 16, 0.7, 0.35, 0.55, 0.4, 0x8d8a86, 5 + Math.round(x * 3)); steam(R.smoke, t, [-0.05, 0.6, 0.15], 16, 0.3, 0.8, 0.3, 0.45); break; }
    case "mio": { const M = B.mio, k = 0.66 * ramp(t, AT.ghost, AT.ghost + 0.7); M.set([0, 0, 0], 0, pos); M.body.position.y = hum; M.ghost(k); ride(R.rider, M, { hip: on(M), turn: 0 }); if (k > 0) { const e = R.inMio; e.root.visible = true; e.root.scale.setScalar(0.72); e.root.position.set(0.3, 0.2, 0.0); e.root.rotation.z = 0.35; e.set(0.35, t * 26); } break; }
    case "gix": { const G1 = B.gix, sway = 0.05 * wave(t, 1.9); G1.set([0, 0, 0], 0, pos); G1.body.position.y = hum; G1.body.rotation.x = sway; ride(R.rider, G1, { hip: on(G1), twist: 0.5, nod: 0.05 }); R.rider.root.rotation.x += 0; break; }
    case "bros": { const [a, b] = [B.gix2, B.gix]; a.set([0, 0, 0.54], 0); b.set([0, 0, -0.54], 0); const nod = (x: number) => 0.16 * Math.max(0, Math.sin(clamp((t - x) / 0.55) * Math.PI)), look = ramp(t, AT.meet[0], AT.meet[0] + 0.35) - ramp(t, 48.2, 48.5); a.body.position.y = b.body.position.y = buzz;
      ride(R.rider2, a, { footL: DOWN, footR: MIRROR(DOWN), lean: 0.2, turn: -0.95 * look, nod: nod(AT.meet[1]) }); ride(R.rider, b, { footL: DOWN, footR: MIRROR(DOWN), lean: 0.2, turn: 0.95 * look, nod: nod(AT.meet[1]) });
      R.brosC.forEach((c, i) => { const z = i ? -0.54 : 0.54, k = land(t, [46.0, 46.2][i], 0.3); c.visible = k > 0.01; c.position.set(-1.35, 0, z); c.rotation.y = -Math.PI / 2; c.scale.setScalar(Math.max(0.01, k)); }); aim(R.sunF, [0, 0.6, 0], [-4.6, 6.2, 3.6], 3); break; }
    case "snip": { const N = B.sniper; N.body.scale.set(1, 1, 1); N.set([0, 0, -0.5], 0); N.body.position.y = buzz; ride(R.rider, N, { footL: DOWN, footR: MIRROR(DOWN), lean: 0.2, turn: 0.95 * ramp(t, AT.aerox + 0.15, AT.aerox + 0.45), nod: 0.25 * ramp(t, AT.aerox + 0.15, AT.aerox + 0.45) });
      const a = land(t, 52.35, 0.3), b = land(t, 52.95, 0.3); R.twins.forEach((c, i) => { const k = i ? b : a; c.visible = k > 0.01; c.position.set(-1.35, 0, i ? 0.68 : -0.5); c.rotation.y = -Math.PI / 2; c.scale.setScalar(Math.max(0.01, k)); });
      const up = land(t, AT.aerox, 0.4); R.cock.pose({ at: [-1.12, mix(-0.6, 0.14, up), 0.68], pitch: -0.12 * up + 0.03 * wave(t, 6), turn: 0.12 * wave(t, 2.4), sit: 0.4 }); R.cock.root.visible = t > AT.aerox - 0.02; R.cock.root.scale.setScalar(1.15); aim(R.sunF, [-0.3, 0.6, 0.1], [-4.6, 6.2, 3.6], 2.8); break; }
    case "fly": { const N = B.sniper; N.body.scale.set(1, 1, 1); N.set([0.65, 0, -0.3], 0); const x = -0.28; R.rider.root.rotation.set(0, -Math.PI / 2, 0); R.rider.root.visible = true; R.rider.pose({ hip: [x, 0.9, 0.25], lean: -0.12, nod: -0.62 - 0.12 * ramp(s, 0, 2), turn: mix(-0.3, 0.35, ramp(s, 0, 2.6)), handL: [x - 0.42, 1.72, 0.5], handR: [x - 0.03, 0.88, -0.03], footL: [x + 0.02, 0, 0.37], footR: [x - 0.04, 0, 0.12], toeL: 0, toeR: 0, twist: 0, grip: 0.2 });
      const u = s / 2.7; R.cock.root.scale.setScalar(1); R.cock.pose({ at: [mix(1.15, -0.95, u), 1.95 + 2.6 * u - 2.0 * u * u, -0.75], pitch: -t * 6, run: 1, cycle: t * 30, turn: 0.5 }); trail(R.smoke, t, [mix(1.15, -0.95, u) + 0.2, 2.1 + 2.6 * u - 2.0 * u * u, -0.8], 18, -0.25, 1.0, 0.3, 0.6, 0xffffff); aim(R.sunF, [0, 1.4, -0.5], [-3.4, 6.2, 4.9], 3.4); break; }
    case "check": { const T = B.tmx, x = -0.16, d = ramp(s, 0.1, 0.8); T.set([0.12, 0, -0.35], 0); R.rider.root.rotation.set(0, -Math.PI / 2, 0); R.rider.root.visible = true; void x;
      // crouched on the near side, looking in at the engine
      R.rider.pose({ hip: [0.0, mix(0.9, 0.42, d), 0.0], lean: 0.32, nod: 0.45 + 0.12 * wave(t, 4), turn: 0, handL: [-0.42, 0.52, 0.24], handR: [-0.46, mix(0.8, 0.56, d) + 0.02 * wave(t, 5), -0.12], footL: [-0.06, 0, 0.19], footR: [0.1, 0.0, -0.15], toeL: 0, toeR: 0.4, twist: 0, grip: 0.4 });
      const p = R.rider.root.position, a = -Math.PI / 2; const X = p.x, Z = p.z; p.x = X * Math.cos(a) + Z * Math.sin(a) + 0.02; p.z = -X * Math.sin(a) + Z * Math.cos(a) + 0.62; R.rider.root.rotation.y += a;
      R.cock.root.scale.setScalar(1); R.cock.pose({ at: [-0.72, 0, 0.55], turn: Math.PI * 0.8, pitch: 0.3 * Math.max(0, wave(t, 3.4)), cycle: 0 }); break; }
    default:
  }
}

function inside(R: Rig, t: number, id: ShotId, from: number) {
  const s = t - from, lit = (at: V3, span: number) => aim(R.key, at, [-span * 1.6, span * 3.1, span * 2.6], span); lit([0, 0.3, 0], 0.9); R.cockS.root.scale.setScalar(1);
  const show = (o: Object3D, at: V3, scale = 1, turn = 0) => { o.visible = true; o.position.set(...at); o.scale.setScalar(scale); o.rotation.y = turn; };
  /** Little flames under something. */
  const burner = (x: number, y: number, z: number, w: number, h: number, seed: number) => { const q = rnd(seed); for (let i = 0; i < 26; i++) { const a = q() * 6.28, rr = w * Math.sqrt(q()), u = (t * (2.2 + q()) + q()) % 1; R.fireS.put([x + Math.cos(a) * rr * (1 - 0.5 * u), y + h * u, z + Math.sin(a) * rr * (1 - 0.5 * u)], h * 0.55 * (1 - 0.6 * u), u < 0.25 ? 0x4f8dff : fireColor(u), 0.75 * (1 - u)); } };
  switch (id) {
    case "volcano": { lit([0, 0.45, 0], 1.15); show(R.volcano.root, [-0.34, 0, 0], 1.2); R.volcano.set(t); show(R.temps[0], [-0.33, 0, 0.55], 0.86); show(R.temps[1], [0.3, 0, 0.55], 0.86 * Math.max(0.01, land(t, 1.75, 0.3)));
      const q = rnd(5); for (let i = 0; i < 22; i++) { const u = (t * (0.6 + 0.5 * q()) + q()) % 1, a = q() * 6.28, v = 0.1 + 0.16 * q(); R.fireS.put([-0.34 + Math.cos(a) * v * u, 0.45 + 0.75 * u - 0.85 * u * u, Math.sin(a) * v * u], 0.035, 0xffa040, 0.95 * (1 - u)); } steam(R.smokeS, t, [-0.34, 0.5, 0], 18, 0.06, 0.65, 0.28, 0.5, 8, 0x6a6460); R.fireS.put([-0.34, 0.46, 0.02], 0.36, 0xff6a1a, 0.5);
      const E = R.engine, burst = Math.exp(-((s * 1.15) % 1) * 2.6), py = Engine.pistonY(0.55) + 0.56; show(E.root, [0.3, 0.34, 0], 0.15); E.set(0.35 + 0.35 * (1 - burst), t, 0, 0, 0, () => 1); E.flame(R.engFire, t, 0, 3.65, 0.6 + 0.6 * burst, 0.5 + 0.5 * burst, py - 0.4); E.flame(R.engFire, t + 5, 0, 3.35, 0.7, 0.8, py - 0.4, 7); R.engFire.put([0, 3.4, 0.45], 1.7, 0xffb050, 0.35 + 0.3 * burst); E.light.position.set(0, 3.2, 0.7); E.light.intensity = 0.5 + 0.5 * burst;
      R.glowS.position.set(-0.34, 0.6, 0.2); R.glowS.intensity = 0.7; break; }
    case "fins": { lit([0, 0.35, 0], 0.7); const cool = ramp(t, 20.3, 23.2); show(R.air.root, [-0.05, 0, 0], 1, -0.25); R.air.set(mix(0.85, 0.1, cool)); R.streaks.root.position.set(0, 0.33, 0.02); R.streaks.set(t, 1.15, 0.3, 0.34, 0.75, ramp(t, 20.0, 21.2)); R.glowS.position.set(-0.05, 0.35, 0.3); R.glowS.intensity = 0.35 * (1 - cool);
      const look = ramp(t, 18.5, 18.8); R.cockS.pose({ at: [0.42, 0, -0.22], turn: 0.35 + 0.3 * look, pitch: -0.1 * look + 0.04 * wave(t, 5) - 0.12 * cool, roll: 0.12 * wave(t, 2.6) * (1 - cool) }); break; }
    case "pan": { lit([0, 0.7, 0], 2.7); show(R.pan, [0, 0.0, 0]); const jig = 0.018 * Math.abs(wave(t, 21)); const T = R.bikes.tmx; T.set([0.05, 0.015 + jig * 0.5, -0.1], 0.35); ride(R.rider, T, { footL: DOWN, footR: MIRROR(DOWN), nod: 0.15 + 0.1 * wave(t, 9), lean: 0.05, turn: 0.75 * ramp(t, 27.2, 27.6), handL: [-0.12, 1.42 + 0.1 * wave(t, 17), 0.22], handR: [-0.12, 1.42 - 0.1 * wave(t, 17), -0.22], grip: 0.3 }); // fanning himself
      R.cockS.pose({ at: [-0.75, 0.015 + 0.06 * Math.abs(wave(t, 11)), 0.72], turn: 0.7, cycle: t * 22, run: 0.8, pitch: -0.1 }); const q = rnd(4); for (let i = 0; i < 40; i++) { const a = q() * 6.28, rr = 1.35 * Math.sqrt(q()), u = (t * (1.6 + q()) + q()) % 1; R.smokeS.put([Math.cos(a) * rr, 0.03 + 0.24 * u * (1 - u) * 4 * q(), Math.sin(a) * rr], 0.035, 0xffe7a0, 0.9 * (1 - u)); } steam(R.smokeS, t, [0, 0.15, 0.2], 40, 2.4, 1.5, 0.75, 0.2, 9);
      for (let i = 0; i < 5; i++) { const a = 0.35 + i * 0.62; burner(Math.cos(a) * 1.15, -0.32, Math.sin(a) * 1.15, 0.2, 0.32, 20 + i); } R.floorS.visible = false; break; }
    case "fan": { lit([0, 0.35, 0], 0.8); const w = ramp(t, AT.spin, AT.spin + 0.9), th = 26 * Math.max(0, t - AT.spin) * w + (t - from) * 2; show(R.fanned.root, [-0.1, 0, 0], 1, 0.12); R.fanned.set(mix(0.75, 0.12, ramp(t, 33.2, 35)), th); R.streaks.root.position.set(0.05, 0.31, 0.05); R.streaks.set(t, 1.25, 0.3, 0.3, 0.6 + 0.9 * w, w); const blow = ramp(t, 33.7, 34.3); // the fan is stronger than it looks
      R.cockS.pose({ at: [0.4 + 0.12 * blow + 0.01 * blow * wave(t, 25), 0, 0.02], turn: 0, pitch: -0.42 * blow + 0.03 * wave(t, 31) * blow, cycle: t * 20 * blow, run: 0.5 * blow }); break; }
    case "oil": { lit([-0.2, 0.35, 0], 1); show(R.oiled.root, [0.05, 0, 0], 1, 0); const run = ramp(t, 41.0, 42.0), cold = ramp(t, 43.5, 45.4); R.oiled.set(mix(0.75, 0.2, cold)); show(R.cooler.root, [-0.56, 0.24, 0.02], 1.1, 0.12); R.oilOut.root.visible = R.oilIn.root.visible = true; R.oilOut.set(t, 0.34, ramp(t, 40.2, 41.6)); R.oilIn.set(t, 0.34, ramp(t, 41.6, 43)); void run;
      R.streaks.root.position.set(-0.56, 0.33, 0); R.streaks.set(t, 0.62, 0.16, 0.12, 0.8, ramp(t, 43.4, 44)); break; }
    case "loop": { lit([-0.25, 0.35, 0], 1); show(R.wet.root, [0.06, 0, 0], 1, 0); const cold = ramp(t, 56.4, 58.2); R.wet.set(mix(0.8, 0.12, cold)); R.wet.coolant!.color.set(0xff6a20).lerp(new Color(0x23c45a), cold); R.wet.coolant!.emissive.set(0x5a1500).lerp(new Color(0x0a4a1e), cold); show(R.rad.root, [-0.6, 0.02, 0.02], 1.05, 0.1); show(R.fan, [-0.6, 0.245, -0.06], 1, 0.1); (R.fan.userData.blades as Group).rotation.z = -t * 17;
      R.wetOut.root.visible = R.wetIn.root.visible = true; R.wetOut.set(t, 0.45, ramp(t, 53.9, 54.7)); R.wetIn.set(t, 0.45, ramp(t, 54.8, 55.6)); steam(R.smokeS, t, [-0.6, 0.42, 0.05], 14, 0.3, 0.3, 0.16, 0.25 * (1 - cold)); break; }
    case "rust": { lit([0, 0.3, 0], 0.8); const O = R.oldRad, rust = ramp(t, 59.9, 61.1), x = O.capAt()[0]; show(O.root, [0, 0, 0]); O.cap.visible = false; O.rust(rust); show(R.tap, [x, 0.56, 0]); R.pour.visible = true; R.pour.position.set(x, 0.56, 0); if (rust > 0) { const q = rnd(4); for (let i = 0; i < 20; i++) { const u = (t * 0.9 + q()) % 1; R.smokeS.put([(q() - 0.5) * 0.5, 0.3 * q() - 0.3 * u * u + 0.02, 0.035], 0.02, 0x7a3410, rust * (1 - u)); } }
      R.cockS.pose({ at: [0.42, 0, 0.26], turn: 0.35, pitch: 0.12 + 0.25 * ramp(t, 60.2, 60.5), roll: 0.25 * ramp(t, 60.3, 60.7) }); break; }
    case "boil": { lit([0, 0.3, 0], 0.75); R.drink.forEach((d, i) => { const x = i ? 0.17 : -0.17, wild = i ? 0 : ramp(t, AT.kettle, AT.kettle + 0.8); show(R.stands[i], [x, 0.13, 0]); show(d.root, [x + 0.004 * wild * wave(t, 61), 0.131 + 0.004 * wild * Math.abs(wave(t, 47)), 0]); burner(x, 0.03, 0, 0.045, 0.12, 30 + i); const q = rnd(6 + i); if (wild > 0) { for (let k = 0; k < 46; k++) { const u = (t * (1.1 + q()) + q()) % 1, a = q() * 6.28, rr = 0.082 * Math.sqrt(q()); R.smokeS.put([x + Math.cos(a) * rr, 0.145 + 0.2 * u, Math.sin(a) * rr + 0.012], 0.02 + 0.016 * u, 0xffffff, 0.8 * wild); } steam(R.smokeS, t, [x, 0.4, 0], 26, 0.12, 0.42, 0.24, 0.65 * wild, 7); } });
      show(R.jug, [0.4, 0, -0.18], 1, -0.25); break; }
    case "cap": { const P = R.bigRad; lit([0, 0.6, 0], 1.25); show(P.root, [0.22, 0, 0], 1, 0.0); P.cap.visible = true; P.cap.scale.setScalar(1.7); const [cx, cy] = P.capAt(), X = 0.22 + cx, b = t - AT.pop, peck = AT.pecks.reduce((m, a) => Math.max(m, Math.sin(clamp((t - a + 0.12) / 0.3) * Math.PI)), 0), swell = ramp(t, 67.6, AT.pop) * (b < 0 ? 1 : 0);
      if (b < 0) { P.cap.position.y = cy + 0.004 * swell * Math.abs(wave(t, 60)); P.cap.rotation.y = 0.5 * ramp(t, 66.9, 67.8); R.cockS.pose({ at: [X + 0.34, 0.5, 0], pitch: 0.12 + 0.72 * peck, turn: 0.05, sit: 0 }); if (swell) steam(R.smokeS, t, [X, 0.57, 0], 12, 0.05, 0.25, 0.1, 0.7 * swell); }
      else { const up = 1.05 * (1 - Math.exp(-b * 6)) + 0.05 * wave(t, 17) + 7 * Math.max(0, b - 0.95) ** 1.3; P.cap.position.y = cy + Math.min(6, 5 * b); P.cap.rotation.y = b * 30; R.cockS.pose({ at: [X + 0.03, 0.55 + up, 0], pitch: -0.15 + 0.3 * wave(t, 23), roll: 0.25 * wave(t, 15), run: 1.2, cycle: b * 42, turn: b * 7 }); const q = rnd(12), pw = 1 - 0.55 * ramp(b, 0.5, 1.3); for (let i = 0; i < 95; i++) { const u = (b * (2.6 + q()) + q()) % 1, seen = u < b * 3.2 ? 1 : 0, a = q() * 6.28, sp = (0.03 + 0.3 * u * u) * q(); R.smokeS.put([X + Math.cos(a) * sp, 0.55 + (1.25 * pw + 0.2) * u, Math.sin(a) * sp], 0.13 + 0.36 * u, i % 3 ? 0xffffff : 0xbdf5cf, seen * 0.85 * (1 - u) ** 0.6, q() * 6 + u * 2); } } break; }
    case "best": { lit([0, 0.8, 0], 1.7); const H = [0.42, 0.56, 0.86]; // left to right: air, oil (in the middle, as he says), liquid
      R.smalls.forEach((m, i) => { const x = (i - 1) * 0.47, k = land(t, AT.rise[i], 0.45), top = mix(0.12, H[i], k); show(R.podium[i], [x, 0, 0]); R.podium[i].scale.y = top / 0.5; show(m.root, [x, top, 0], 0.8, -0.35); m.set(0); const c = land(t, AT.rise[i] + 0.12, 0.3); if (c > 0.01) show(R.signs[i], [x, 0, 0.3], c); }); R.floorS.visible = true; if (t < AT.rise[0]) { const n = Math.floor((t - from) / 0.36) % 3; R.cockS.pose({ at: [0, 0, 0.78], turn: Math.PI / 2 + [-0.6, 0, 0.6][n] + Math.PI, pitch: -0.12 }); } else { const x = mix(0, 1.6, ramp(t, 74.8, 76)); if (x < 1.5) R.cockS.pose({ at: [x, 0, 0.78], turn: Math.PI, cycle: x * 8.5, run: 0.9 }); } break; }
    case "fry": case "egg": { lit([0.05, 0.45, 0], 0.85); const done = ramp(t, 84.4, 86.4), drop = clamp((t - 85.0) / 0.32); show(R.air.root, [-0.06, 0, 0], 1, -0.25); R.air.set(0.82 + 0.06 * wave(t, 6)); const E = R.fried; E.root.visible = true; E.root.position.set(-0.06, 0.524 + 0.5 * (1 - drop * drop), 0.0); E.root.visible = t > 85.0; E.set(ramp(t, 85.2, 86.6), t); void done; if (t > 85.3) steam(R.smokeS, t, [-0.06, 0.53, 0], 18, 0.12, 0.38, 0.16, 0.5); R.glowS.position.set(-0.06, 0.35, 0.32); R.glowS.intensity = 0.4;
      const fall = clamp((t - (AT.land - 0.35)) / 0.35), hit = t - AT.land; if (t > AT.land - 0.35) { const sq = hit > 0 ? Math.exp(-hit * 7) * Math.sin(Math.min(Math.PI, hit * 14)) : 0, st = ramp(t, 87.5, 87.9), glare = ramp(t, AT.stare, AT.stare + 0.3), crow = ramp(t, AT.crow, AT.crow + 0.15) * (1 - ramp(t, 91.45, 91.7)); R.cockS.pose({ at: [0.3, 1.7 * (1 - fall * fall), 0.06], squash: 1.4 * sq, turn: mix(0.1, 0.95, glare), pitch: mix(0.0, 0.3, st) * (1 - glare) - 0.45 * crow + 0.02 * wave(t, 40) * crow, roll: 0.2 * st * (1 - glare) }); if (hit > 0 && hit < 0.7) steam(R.smokeS, t, [0.3, 0.02, 0.06], 12, 0.4, 0.12, 0.2, 0.5 * (1 - hit / 0.7), 5, 0xd9cfc0); }
      break; }
    default:
  }
  if (id !== "pan") R.floorS.visible = true;
}

const BACKDROP: Partial<Record<ShotId, [string, string]>> = {
  volcano: ["#e9c9ab", "#8a3b22"], fins: ["#d9ebf5", "#5f96b8"], pan: ["#f6dcc0", "#c4663a"], fan: ["#fbeecb", "#d9a63a"], oil: ["#f1dfc0", "#a9762f"], loop: ["#dcefe2", "#5c9c78"], rust: ["#d8e4ea", "#6c8494"], boil: ["#dcefe2", "#5c9c78"],
  cap: ["#f6d9d0", "#bb5642"], best: ["#e6e3dc", "#8f8b83"], fry: ["#f7dfc4", "#c96f3d"], egg: ["#f7dfc4", "#c96f3d"],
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
