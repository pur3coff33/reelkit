// "Ginawang torotot ang tambutso" — loud mufflers at New Year. Tagalog, 9:16, 30 fps.
// Two layers a frame: the street (blurred by CSS: depth of field and motion blur) and, sharp in front of it, whoever is
// acting; or a studio with props. Vehicles, rooster: scans and models (CC BY); props: props.ts; the cutaway: engine.ts.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ACESFilmicToneMapping, type BufferAttribute, CanvasTexture, Color, CylinderGeometry, type DataTexture, DirectionalLight, EquirectangularReflectionMapping, Euler, FrontSide, Group, HemisphereLight, Mesh, type MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, type Object3D, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Quaternion, Scene, ShadowMaterial, SRGBColorSpace, type Texture, TextureLoader, TorusGeometry, Vector3, WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, loadNunito } from "../../src/kit/remotion/base";
import { CAPTIONS } from "./captions";
import { AT, CUTS, SECONDS, type ShotId, shotAt } from "./cues";
import { Engine } from "./engine";
import { Bed, box, CAN, Checkpoint, Confetti, cyl, loudness, makeBilao, makeBill, makeCan, makeCard, makeDrum, makeFlag, makeGlassCan, makeHook, makeTape, makeTorotot, makeVinegar, Motor, Rig as PipeRig, Rings, Roller, SoundMeter, Timer, Wardrobe } from "./props";
import { type Pose, Rider } from "./rider";
import { brighten, Rooster } from "./rooster";
import { LOOP, makeEnd, makeLamps, makeRoad, makeStreet } from "./street";
import { clamp, fireColor, gritTex, land, mix, mix3, Puffs, ramp, rnd, std, type V3, wave } from "./util";

export { SECONDS };
export { aim, build, DOWN, load, MIRROR, ride, stand }; // for the page art (apps/brand/moto.tsx)
export const FPS = 30;
const SS = 1.35;
const drift = (t: number, amp: number): V3 => [amp * (wave(t, 1.1) + 0.5 * wave(t, 2.7, 1)), amp * (wave(t, 1.4, 2) + 0.4 * wave(t, 3.1)), 0];
/** The street shots, and how far sideways each smears with speed (side-on shots most). */
const STREET: Partial<Record<ShotId, number>> = { horn: 0, baryo: 0, daw: 0.5, romania: 0, incar: 0.7, ikaw: 0.8, ha: 0, lto: 0, fine: 0, roll: 0, rev: 0, hot: 0, alt: 0 };
const NIGHT = new Set<ShotId>(["baryo", "alt"]);
/** Metres a second; minus when the motorcycle faces +x. */
function speedAt(t: number) { const { id } = shotAt(t); return id === "daw" ? 9 : id === "incar" ? 10 : id === "ikaw" ? -9 : 0; }
/** Where along the street a shot stands. */
const PLACE: Partial<Record<ShotId, number>> = { ha: 13, lto: 5, fine: 26, roll: 9, rev: 19, hot: 19, alt: 2 };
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

// ---- the motorcycles ----
type Spec = { file: "pulsar" | "sniper" | "gixxer" | "mio"; grip: V3; hip: V3; foot: V3; lean: number; /** the open end of its pipe */ pipe: V3; built?: { front: [number, number]; rear: [number, number]; r: number; rim: number } };
const SPEC: Record<Spec["file"], Spec> = {
  pulsar: { file: "pulsar", grip: [-0.31, 1.03, 0.32], hip: [0.21, 0.87, 0], foot: [0.1, 0.31, 0.19], lean: 0.28, pipe: [0.77, 0.56, -0.165] },
  sniper: { file: "sniper", grip: [-0.353, 1.003, 0.3], hip: [0.17, 0.9, 0], foot: [0.1, 0.3, 0.19], lean: 0.3, pipe: [0.75, 0.42, -0.16] },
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

/** The night sky over the street, lighter near the roofs. */
function nightSky() { const c = document.createElement("canvas"); c.width = 540; c.height = 960; const g = c.getContext("2d")!, l = g.createLinearGradient(0, 0, 0, 960), q = rnd(6); l.addColorStop(0, "#050a1f"); l.addColorStop(0.55, "#16224d"); l.addColorStop(1, "#4a3a63"); g.fillStyle = l; g.fillRect(0, 0, 540, 960); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.25 + 0.6 * q()})`; const s = 1.2 + 1.8 * q(); g.fillRect(q() * 540, q() * 560, s, s); } const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; }

type Rig = ReturnType<typeof build>;
function build(r: WebGLRenderer, A: Loaded, w: number, h: number) {
  const pm = new PMREMGenerator(r), townEnv = pm.fromEquirectangular(A.town).texture, studioEnv = pm.fromEquirectangular(A.studio).texture; A.town.mapping = EquirectangularReflectionMapping;
  const sun = (i: number, color = 0xfff1dc) => { const l = new DirectionalLight(color, i); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0004; l.shadow.radius = 3; return l; };
  // Behind: the street, by day and by night.
  const back = new Scene(), night = nightSky(), day = A.town; back.environment = townEnv;
  const sunB = sun(2.6); aim(sunB, [0, 0, 0], [-6, 12, 9], 16); sunB.shadow.normalBias = 0.05; back.add(sunB);
  const street = makeStreet(), road = makeRoad(A.asphalt, A.asphaltN), end = makeEnd(), lamps = makeLamps(); street.traverse((o) => { const m = o as Mesh; if (m.isMesh) m.castShadow = m.receiveShadow = true; }); street.add(lamps.root); const sky = new Puffs(420, true), beam = new PointLight(0xffe2b0, 0, 9, 1.4); back.add(street, road, end, sky.root, beam);
  // In front: motorcycles, the car, the rider, the rooster, and sharp props.
  const fore = new Scene(); fore.environment = townEnv; fore.environmentRotation = new Euler(0, 1.2, 0);
  const sunF = sun(2.7), hemi = new HemisphereLight(0xdfeaff, 0x6b6257, 0.35), warm = new PointLight(0xffa850, 0, 8, 1.5); fore.add(sunF, sunF.target, hemi, warm);
  const shadowFloor = (o: number) => { const f = new Mesh(new PlaneGeometry(60, 30), new ShadowMaterial({ opacity: o, color: 0x0b0d12 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; return f; };
  const floorS = shadowFloor(0.34); fore.add(shadowFloor(0.5));
  const F = <T extends Object3D>(x: T) => { fore.add(x); return x; }, card = (a: string, b: string, c: number, w?: number) => makeCard(a, b, c, w);
  const bikes = { pulsar: new Bike(A.pulsar, SPEC.pulsar), sniper: new Bike(A.sniper, SPEC.sniper), gix: new Bike(A.gixxer, SPEC.gixxer), mio: new Bike(A.mio, SPEC.mio) }; for (const b of Object.values(bikes)) F(b.root);
  const car = F(new Group()); { const c = A.car; car.add(c); car.updateMatrixWorld(true); c.traverse((o) => { const m = o as Mesh; if (!m.isMesh) return; const mt = m.material as MeshStandardMaterial; m.castShadow = !mt.transparent; m.receiveShadow = true; if (/License/.test(mt.name)) { mt.map = null; mt.color.set(0xf2f0e8); } if (/PARTS_GLASS/.test(mt.name)) { mt.color.set(0xcfe6ee); mt.opacity = 0.14; mt.depthWrite = false; mt.envMapIntensity = 0.5; m.castShadow = false; } if (/Pearl/.test(mt.name)) { mt.color.set(0x1d5fc4); mt.metalness = 0.35; } if (/Interior/.test(mt.name)) mt.color.set(0x6b6660); if (/WHEEL_BLACK_MAT/.test(mt.name)) mt.color.set(0x15161a); }); }
  brighten(A.rooster); const cock = new Rooster(A.rooster), cockS = new Rooster(A.rooster), wear = new Wardrobe(cock.tilt), wearS = new Wardrobe(cockS.tilt); F(cock.root);
  const rider = new Rider(A.rider, A.helmet, A.denim); F(rider.root);
  const bigHorn = F(makeTorotot(1.15, 0.37)), hand = F(new Group()), smallHorn = makeTorotot(0.5, 0.1); hand.add(smallHorn);
  const rings = new Rings(60, 0.03); F(rings.root); const fire = new Puffs(120, true), smoke = new Puffs(150, false); fore.add(fire.root, smoke.root); const confetti = new Confetti(420); F(confetti.root);
  const tape = F(makeTape(12.6)), far = F(card("15 METRO", "", 0x2a2c30, 0.95)), flag = F(makeFlag()), barrier = new Checkpoint(), drumA = F(makeDrum()), sign = F(card("LTO", "CHECKPOINT", 0x1b4fa0, 0.8)), bills = [0, 1, 2, 3, 4].map(() => F(makeBill())), hook = F(makeHook()), roller = new Roller(); F(barrier.root); F(roller.root);
  const PAINT = [0xb9bec4, 0x2a2c30, 0xc9a24a, 0x4d6fb0, 0xb9bec4, 0xa8432e, 0x2a2c30, 0xb9bec4], cans = PAINT.map((c) => F(makeCan(c))), heap = [0, 1, 2, 3, 4].map((i) => F(makeCan(PAINT[(i * 3 + 1) % 8]))), inBike = new Motor("air"); F(inBike.root); inBike.wire.visible = false;
  // The studio.
  const stage = new Scene(); stage.environment = studioEnv;
  const key = sun(3.0), rim = new DirectionalLight(0x9cc4ff, 1.3), hemiS = new HemisphereLight(0xffffff, 0x8a8f99, 0.35); rim.position.set(5, 3, -5); stage.add(key, key.target, rim, hemiS, floorS, cockS.root);
  const S = <T extends { root: Object3D }>(x: T) => { stage.add(x.root); return x; }, G = <T extends Object3D>(x: T) => { stage.add(x); return x; };
  const engine = S(new Engine(A.moving, A.still)), engFire = new Puffs(90, true); engine.root.add(engFire.root);
  const glassCan = G(makeGlassCan()), rests = [-0.3, 0.3].map((x) => { const g = new Group(); g.add(box(0.05, 0.03, 0.26, std(0x2a2c30, 0.5), 0, 0.015, 0, 0.008), cyl(0.012, 0.012, 0.26, std(0x2a2c30, 0.5), 0, 0.14, 0), box(0.03, 0.02, 0.2, std(0x2a2c30, 0.5), 0, 0.262, 0, 0.006)); g.userData.x = x; g.traverse((o) => { o.castShadow = true; }); return G(g); });
  const pipeRig = S(new PipeRig()), can = G(makeCan()), bench = G(box(0.5, 0.32, 0.36, std(0x39404a, 0.6), 0, 0.16, 0, 0.012)); bench.castShadow = bench.receiveShadow = true;
  const meter = S(new SoundMeter()), timer = S(new Timer()), okCard = G(card("PUWEDE", "99 dB PABABA", 0x1f9d4c, 0.62)), noCard = G(card("BAWAL", "OPEN PIPE", 0xd9281f, 0.62)), plinth = G(cyl(0.17, 0.19, 0.5, std(0xe9b23a, 0.5), 0, 0.25, 0, 72)); plinth.castShadow = plinth.receiveShadow = true;
  const bilao = G(makeBilao()), vinegar = G(makeVinegar()), dried = [0xc2a878, 0xa8895c, 0xb99a68, 0x9c7d55].map((c) => G(makeCan(c))), bed = S(new Bed());
  const ringsS = S(new Rings(60, 0.055)), fireS = new Puffs(80, true), smokeS = new Puffs(110, false), glowS = new PointLight(0xff3a20, 0, 3, 1.6); stage.add(fireS.root, smokeS.root, glowS);
  const cam = new PerspectiveCamera(40, w / h, 0.02, 120);
  const foreAll: Object3D[] = [...Object.values(bikes).map((b) => b.root), car, cock.root, rider.root, bigHorn, hand, confetti.root, tape, far, flag, barrier.root, drumA, sign, ...bills, hook, roller.root, ...cans, ...heap, inBike.root];
  const stageAll: Object3D[] = [cockS.root, engine.root, glassCan, ...rests, pipeRig.root, can, bench, meter.root, timer.root, okCard, noCard, plinth, bilao, vinegar, ...dried, bed.root];
  return { back, day, night, street, lamps, road, end, sunB, sky, beam, fore, sunF, hemi, warm, bikes, car, cock, cockS, wear, wearS, rider, bigHorn, hand, rings, fire, smoke, confetti, tape, far, flag, barrier, drumA, sign, bills, hook, roller, cans, heap, inBike, stage, key, rim, hemiS, floorS, engine, engFire, glassCan, rests, pipeRig, can, bench, meter, timer, okCard, noCard, plinth, bilao, vinegar, dried, bed, ringsS, fireS, smokeS, glowS, cam, foreAll, stageAll };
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
/** Standing at `at`, facing -x turned by `turn`. */
function stand(R: Rider, at: V3, turn: number, over: Partial<Pose> = {}) {
  R.root.rotation.set(0, -Math.PI / 2, 0); R.root.visible = true;
  R.pose({ hip: [0, 0.9, 0], lean: 0.02, nod: 0, turn: 0, handL: [-0.06, 0.86, 0.3], handR: [-0.06, 0.86, -0.3], footL: [0.0, 0, 0.12], footR: [0.02, 0, -0.12], toeL: 0, toeR: 0, twist: 0, grip: 0.3, ...over });
  const p = R.root.position, x = p.x, z = p.z; p.x = x * Math.cos(turn) + z * Math.sin(turn) + at[0]; p.z = -x * Math.sin(turn) + z * Math.cos(turn) + at[2]; p.y += at[1]; R.root.rotation.y += turn;
}

type Loaded = { town: DataTexture; studio: DataTexture; asphalt: Texture; asphaltN: Texture; denim: Texture } & Record<"pulsar" | "sniper" | "gixxer" | "mio" | "car" | "rider" | "helmet" | "rooster" | "moving" | "still", Object3D>;
async function load(): Promise<Loaded> {
  const gltf = new GLTFLoader(), hdr = new HDRLoader(), tex = new TextureLoader(), f = (n: string) => staticFile(`assets/${n}`);
  const [town, studio, asphalt, asphaltN, denim, ...g] = await Promise.all([hdr.loadAsync(f("pretville_street.hdr")), hdr.loadAsync(f("photo_studio_01.hdr")), tex.loadAsync(f("asphalt_02_Diffuse.jpg")), tex.loadAsync(f("asphalt_02_nor_gl.jpg")), tex.loadAsync(f("denim_fabric_nor_gl.jpg")), ...["pulsar", "sniper", "gixxer", "mio", "car", "rider", "helmet", "rooster", "engine_moving", "engine_static"].map((n) => gltf.loadAsync(f(`${n}.glb`)))] as const) as [DataTexture, DataTexture, Texture, Texture, Texture, ...{ scene: Object3D }[]];
  await loadNunito(); await document.fonts.load("900 40px 'Arial Black'");
  const [pulsar, sniper, gixxer, mio, car, rider, helmet, rooster, moving, still] = g.map((x) => x.scene); return { town, studio, asphalt, asphaltN, denim, pulsar, sniper, gixxer, mio, car, rider, helmet, rooster, moving, still };
}

/** 0..1 right after each moment in `list`, dying away. */
const kick = (t: number, list: readonly number[], fall = 5) => list.reduce((m, a) => (t >= a ? Math.max(m, Math.exp(-(t - a) * fall)) : m), 0);

// ---- the camera, shot by shot ----
type Cam = { pos: V3; look: V3; fov: number };
function camera(t: number): Cam {
  const { id, k, from } = shotAt(t), e = k * k * (3 - 2 * k);
  const go = (p0: V3, p1: V3, l0: V3, l1: V3, fov: number, amp = 0.006, q = e, shake = 0): Cam => { const d = drift(t, amp); return { pos: mix3(p0, p1, q).map((v, i) => v + d[i] + shake * Math.sin(t * (83 + i * 17) + i)) as V3, look: mix3(l0, l1, q).map((v, i) => v + shake * 0.7 * Math.sin(t * (71 + i * 23))) as V3, fov }; };
  switch (id) {
    case "horn": return go([-4.3, 0.9, 2.7], [-5.6, 1.7, 3.0], [-2.05, 0.55, 0.15], [-1.2, 0.72, 0], 39, 0.006, ramp(t, 1.9, 3.6), 0.012 * kick(t, AT.blasts, 6));
    case "pulse": return go([1.3, 1.15, 3.7], [1.6, 1.15, 3.5], [0.11, 0.72, 0], [0.13, 0.73, 0], 36, 0.003, k);
    case "inside": return go([2.3, 1.0, 2.9], [1.75, 0.92, 2.95], [0.19, 0.36, 0], [0.17, 0.37, 0], 36, 0.003, k);
    case "openpipe": return go([2.5, 1.05, 3.6], [2.7, 1.05, 3.8], [0.42, 0.46, 0], [0.46, 0.5, 0], 38, 0.003, k, 0.012 * kick(t, [AT.pop], 2));
    case "baryo": return go([-7.7, 2.9, 4.0], [-7.3, 3.1, 3.8], [3.0, 1.0, -2.4], [3.0, 1.35, -2.6], 46, 0.008);
    case "daw": return go([-6.7, 2.5, 2.2], [-6.2, 2.35, 2.3], [1.1, 0.8, 0.5], [1.1, 0.82, 0.5], 38, 0.012);
    case "romania": return go([-9.0, 3.0, 2.3], [-8.4, 3.3, 2.0], [2.0, 0.72, 0.1], [3.0, 0.7, 0.05], 25, 0.006);
    case "incar": return go([-4.4, 2.3, 1.7], [-4.1, 2.2, 1.45], [1.4, 1.05, 0.1], [1.6, 1.08, 0.0], 34, 0.012, k);
    case "ikaw": return go([2.3, 1.35, 3.6], [1.25, 1.5, 1.75], [-0.2, 0.92, 0], [0.02, 1.5, 0], 38, 0.01, ramp(t, 39.6, AT.ikaw + 0.15));
    case "timer": return go([-0.1, 0.85, 3.6], [0.1, 0.8, 3.45], [-0.05, 0.4, 0], [-0.04, 0.4, 0], 36, 0.003, k, 0.004 * kick(t, [AT.ring], 2));
    case "ha": return go([-0.9, 1.3, 4.5], [-0.75, 1.27, 4.3], [-0.06, 1.02, 0], [-0.06, 1.04, 0], 40, 0.008, k);
    case "lto": return go([-5.4, 1.5, 2.0], [-5.1, 1.35, 1.7], [-0.1, 0.78, 0.1], [-0.1, 0.8, 0.1], 38, 0.008);
    case "meter": return go([0.1, 1.0, 5.1], [0.2, 0.95, 4.9], [0.15, 0.42, 0], [0.15, 0.42, 0], 38, 0.003, k, 0.006 * kick(t, [AT.off], 1.2));
    case "fine": return go([-1.4, 1.3, 4.7], [-1.7, 1.25, 4.9], [0, 0.95, 0], [0, 1.25, 0], 40, 0.008, ramp(t, 60.7, 62.4));
    case "roll": return go([-3.5, 1.15, 3.0], [-3.9, 1.0, 2.7], [0.0, 0.62, 0], [-0.5, 0.6, 0], 40, 0.006, k, 0.004);
    case "tuyo": return go([-0.3, 1.7, 2.2], [0.05, 1.5, 2.1], [0.1, 0.19, -0.06], [0.1, 0.2, -0.06], 38, 0.003, k);
    case "rev": return go([-1.9, 0.95, 3.6], [-1.5, 0.95, 3.4], [-0.05, 0.82, 0], [-0.05, 0.8, 0], 40, 0.008, k, 0.006 * kick(t, AT.revs, 6));
    case "hot": return go([-1.5, 0.95, 3.4], [0.1, 0.95, 3.3], [-0.05, 0.8, 0], [0.12, 0.8, 0], 40, 0.006, ramp(t, AT.ghost, AT.ghost + 1.6));
    case "alt": return go([-4.7, 0.9, 2.5], [-4.4, 0.95, 2.3], [0.3, 1.6, -0.05], [0.3, 1.62, -0.05], 44, 0.01, k);
    case "bed": { const b = t - AT.crow; return go([-3.5, 1.9, 2.0], [-3.3, 1.7, 1.95], [0.1, 0.72, 0], [0.12, 0.8, 0], 46, 0.004, 0.55 * k + 0.45 * ramp(t, AT.wake, AT.crow), b > 0 ? 0.012 * Math.exp(-b * 2) : 0); }
  }
}

function draw(R: Rig, r: WebGLRenderer, backCv: HTMLCanvasElement, t: number) {
  const f = Math.min(FRAMES - 1, Math.max(0, Math.round(t * FPS))), { id, from } = shotAt(t), pos = POS[f] + (PLACE[id] ?? 0), cam = R.cam, c = camera(t), out = id in STREET, dark = NIGHT.has(id);
  cam.fov = c.fov; cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(new Vector3(...c.look)); cam.setViewOffset(1080, 1920, 0, out ? 50 : 110, 1080, 1920); // the captions sit low: lift the picture
  R.back.background = dark ? R.night : R.day; R.back.backgroundRotation.y = c.pos[0] < -4.6 ? -0.2 : 1.2; R.back.environmentIntensity = dark ? 0.07 : 0.75; R.sunB.intensity = dark ? 0.55 : 2.6; R.sunB.color.set(dark ? 0x7f9dff : 0xfff1dc); (R.end.material as MeshBasicMaterial).color.setScalar(dark ? 0.07 : 1); R.lamps.root.visible = dark; R.beam.intensity = 0; R.sky.begin();
  R.fore.environmentIntensity = dark ? 0.2 : 0.85; R.sunF.intensity = dark ? 1.1 : 2.7; R.sunF.color.set(dark ? 0x9db4ff : 0xfff1dc); R.hemi.intensity = dark ? 0.25 : 0.35; R.warm.intensity = 0;
  const abed = id === "bed"; R.stage.environmentIntensity = abed ? 0.16 : 0.62; R.key.intensity = abed ? 1.35 : 3; R.key.color.set(abed ? 0xa9bdff : 0xfff1dc); R.rim.intensity = abed ? 0.7 : 1.3; R.hemiS.intensity = abed ? 0.2 : 0.35;
  r.setClearColor(0x000000, 0); for (const o of R.foreAll) o.visible = false; for (const o of R.stageAll) o.visible = false;
  const here = out ? R.fore : R.stage; if (R.rider.root.parent !== here) here.add(R.rider.root);
  for (const p of [R.fire, R.smoke, R.fireS, R.smokeS, R.engFire, R.rings, R.ringsS]) p.begin(); R.glowS.intensity = R.engine.light.intensity = 0; R.wear.wear(); R.wearS.wear();
  for (const k of [R.cock, R.cockS]) k.root.scale.setScalar(1); for (const b of Object.values(R.bikes)) b.ghost(0);
  if (out) { outside(R, t, id, from, pos); const v = pos % LOOP; R.street.position.x = v; R.road.position.x = v; r.render(R.back, cam); backCv.getContext("2d")!.drawImage(r.domElement, 0, 0, backCv.width, backCv.height); r.render(R.fore, cam); }
  else { inside(R, t, id, from); r.render(R.stage, cam); }
}

/** Smoke that hangs behind something moving forward. */
function trail(p: Puffs, t: number, at: V3, n: number, rise: number, drag: number, size: number, op: number, color: number, seed = 4) {
  const q = rnd(seed); for (let i = 0; i < n; i++) { const life = 0.9 + q() * 0.7, u = ((t + q() * 5) % life) / life; p.put([at[0] + drag * u * life + (q() - 0.5) * 0.12, at[1] + rise * u + (q() - 0.5) * 0.08, at[2] + (q() - 0.5) * 0.18], size * (0.35 + u), color, op * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05)), q() * 6 + u); }
}


/** Heat shimmer you can see: thin pale wisps going up. */
const steam = (p: Puffs, t: number, at: V3, n: number, w: number, rise: number, size: number, op: number, seed = 3, color = 0xffffff) => { const q = rnd(seed); for (let i = 0; i < n; i++) { const u = (t * (0.45 + 0.3 * q()) + q()) % 1, x = (q() - 0.5) * w, z = (q() - 0.5) * w; p.put([at[0] + x + 0.05 * wave(t, 2.2, i) * u, at[1] + rise * u, at[2] + z], size * (0.4 + u), color, op * Math.sin(Math.PI * u), q() * 6 + u); } };
/** A clap of sound: a handful of rings leaving `at` along `dir`, `age` seconds after the bang; `k` how loud. */
function clap(p: Rings, age: number, at: V3, dir: V3, reach: number, r0: number, r1: number, k: number, n = 4, life = 0.75, gap = 0.06) {
  const L = Math.hypot(...dir); for (let i = 0; i < n; i++) { const a = (age - i * gap) / life; if (a <= 0 || a >= 1) continue; const d = (reach * (1 - (1 - a) ** 1.7)) / L; p.put([at[0] + dir[0] * d, at[1] + dir[1] * d, at[2] + dir[2] * d], dir, mix(r0, r1, a ** 0.8), loudness(k * (1 - 0.35 * a)), 0.9 * (1 - a) ** 0.8); }
}
/** The same, over and over. */
const drone = (p: Rings, t: number, every: number, at: V3, dir: V3, reach: number, r0: number, r1: number, k: number, life = 1, start = -1e9) => { for (let j = Math.floor((t - life) / every); j <= t / every; j++) if (j * every >= start) clap(p, t - j * every, at, dir, reach, r0, r1, k, 1, life); };
/** The open end of a motorcycle's pipe, in the world. */
const pipeOf = (b: Bike): V3 => { b.root.updateMatrixWorld(true); const v = b.body.localToWorld(new Vector3(...b.spec.pipe)); return [v.x, v.y, v.z]; };
/** One firework, `age` seconds after it opens. */
function firework(p: Puffs, age: number, at: V3, size: number, color: number, seed: number) { if (age < 0 || age > 1.9) return; const q = rnd(seed), k = 1 - Math.exp(-age * 3.2); for (let i = 0; i < 64; i++) { const a = q() * 6.283, b = Math.acos(2 * q() - 1), v = size * (0.85 + 0.15 * q()); for (let j = 0; j < 2; j++) { const kk = k * (1 - j * 0.1); p.put([at[0] + Math.sin(b) * Math.cos(a) * v * kk, at[1] + Math.cos(b) * v * kk - 0.9 * age * age, at[2] + Math.sin(b) * Math.sin(a) * v * kk], 0.5 * (1 - 0.4 * j), i % 4 ? color : 0xfff3d0, (1 - age / 1.9) ** 1.2 * (1 - 0.5 * j)); } } p.put(at, size * 1.6, color, 0.5 * Math.exp(-age * 7)); }

function outside(R: Rig, t: number, id: ShotId, from: number, pos: number) {
  const s = t - from, B = R.bikes, C = R.cock, P = Math.PI, SEAT: V3 = [-0.2, 0.74, 0.06], cabin = () => { R.warm.position.set(-0.55, 1.25, 0.2); R.warm.intensity = 1.6; C.root.scale.setScalar(1.15); }; aim(R.sunF, [0, 0.6, 0], [-3.4, 6.2, 4.9], 2.6);
  const buzz = 0.0014 * wave(t, 72), hum = 0.003 * wave(t, 19), bob = 0.004 * wave(t, 13), on = (b: Bike): V3 => [b.spec.hip[0], b.spec.hip[1] + bob, 0], feet: Partial<Pose> = { footL: DOWN, footR: MIRROR(DOWN) };
  const put = (o: Object3D, at: V3, turn = 0, k = 1) => { o.visible = true; o.position.set(...at); o.rotation.set(0, turn, 0); o.scale.setScalar(Math.max(0.001, k)); };
  switch (id) {
    case "horn": { const N = B.pulsar, k = kick(t, AT.blasts, 3.5); N.set([0, 0, 0], P); N.body.position.y = buzz + 0.012 * k * Math.abs(wave(t, 61)); ride(R.rider, N, { ...feet, twist: 0.7 * k, nod: 0.05 - 0.2 * k, turn: -0.75 * ramp(t, 3.7, 4.1) * (1 - ramp(t, 5.0, 5.3)) - 0.9 * ramp(t, 6.3, 6.6) });
      const p = pipeOf(N), sw = 1 + 0.05 * k * wave(t, 47); put(R.bigHorn, [p[0] + 0.02, p[1], p[2]]); R.bigHorn.rotation.z = -0.1; R.bigHorn.scale.set(1, sw, sw); const bell: V3 = [p[0] - 1.13, p[1] + 0.115, p[2]], dir: V3 = [-1, 0.1, 0]; for (const a of AT.blasts) clap(R.rings, t - a, bell, dir, 1.9, 0.36, 0.95, 1, 5, 0.8, 0.09);
      const home: V3 = [-2.62, 0, 0.32], fly = t - AT.launch - 0.07; C.root.scale.setScalar(1.35);
      if (fly < 0) { const sh = kick(t, AT.blasts.slice(0, 2).map((a) => a + 0.08), 2.6), wary = ramp(t, 3.0, 3.4); C.pose({ at: [home[0] - 0.2 * sh, 0.05 * sh * Math.abs(wave(t, 29)), home[2]], turn: P - 0.35 + 0.2 * wary, pitch: -0.55 * sh + 0.05 * wave(t, 3) + 0.16 * wary * Math.abs(wave(t, 2.2)), roll: 0.15 * sh * wave(t, 33) }); if (sh > 0.1) trail(R.smoke, t, [home[0] - 0.2, 0.06, home[2]], 12, 0.2, -0.7, 0.3, 0.45 * sh, 0xd9cfc0); }
      else { C.pose({ at: [home[0] - 2.4 * fly, 0.1 + 3.4 * fly - 1.4 * fly * fly, home[2] + 0.4 * fly], turn: P + fly * 5, pitch: -fly * 13, run: 1, cycle: fly * 40 }); trail(R.smoke, t, [home[0] - 0.2, 0.15, home[2]], 26, 0.7, -1.2, 0.6, 0.7 * Math.exp(-fly * 1.6), 0xf0e8da); }
      if (t > AT.launch) R.confetti.burst(t - AT.launch, bell, [-0.8, 0.5, 0.35], 5.5); aim(R.sunF, [-1, 0.6, 0], [-3.4, 6.2, 4.9], 3.4); break; }
    case "baryo": { const N = B.pulsar, x = mix(-3.6, 9.0, s / 2.9); N.set([x, 0, -0.35], P, 12.6 * s / 2.9); N.body.position.y = hum; ride(R.rider, N, { hip: on(N), twist: 0.5 }); const p = pipeOf(N); drone(R.rings, t, 0.13, p, [-1, 0.32, -0.1], 3.6, 0.1, 1.35, 1, 0.8); R.fire.put([x - 0.93, 0.86, -0.35], 0.34, 0xff2a18, 0.9); R.fire.put([x + 0.7, 0.88, -0.35], 0.8, 0xffe6b8, 0.6); R.beam.position.set(x + 1.9, 0.9, -0.6); R.beam.intensity = 7; R.warm.position.set(x + 0.5, 2.6, -3.4); R.warm.intensity = 6; R.sunF.position.y = 6; aim(R.sunF, [x, 0.6, 0], [-4.6, 6.2, 3.6], 3);
      R.lamps.set((i, bx) => { const a = 20.1 + (bx + 2) * 0.05 + (i % 3) * 0.1; return t < a ? 0 : t < a + 0.07 ? 1 : t < a + 0.13 ? 0.25 : 1; }); break; }
    case "daw": { put(R.car, [0, 0.003 * wave(t, 23), 0.05]); const N = B.pulsar; N.set([3.35, 0, 1.15], 0, pos); N.body.position.y = hum; ride(R.rider, N, { hip: on(N), twist: 0.6, turn: 0 }); drone(R.rings, t, 0.24, [3.0, 0.85, 1.15], [-1, 0.1, -0.24], 4.2, 0.25, 1.35, 0.95, 1.1); cabin();
      const hear = ramp(t, 25.3, 25.6); C.pose({ at: SEAT, turn: 1.15 * hear, pitch: -0.05 - 0.2 * kick(t, [25.4], 3), sit: 0.5 }); aim(R.sunF, [1.2, 0.6, 0], [-3.4, 6.2, 4.9], 4); break; }
    case "romania": { put(R.car, [0, 0.0015 * wave(t, 61), 0]); cabin(); C.pose({ at: SEAT, sit: 0.5, roll: 0.06 * wave(t, 4) }); put(R.flag, [0.25, 1.35, -0.1], 0.95, 0.72); const N = B.pulsar; N.set([15.2, 0, 0], 0); N.body.position.y = buzz; ride(R.rider, N, { ...feet, twist: 0.8 }); const k = ramp(t, 29.6, 30.4); put(R.tape, [1.95, 0, 0.0]); R.tape.scale.set(Math.max(0.001, k), 1, 1); put(R.far, [5.6, 0, 0.55], -P / 2, 1.25 * land(t, 30.2, 0.35));
      drone(R.rings, t, 0.3, [14.4, 0.85, 0], [-1, 0, 0], 9.5, 0.3, 1.5, 0.9, 2.1); aim(R.sunF, [6, 0.6, 0], [-3.4, 6.2, 4.9], 11); break; }
    case "incar": { const loud = ramp(t, 34.9, 35.6); put(R.car, [0, 0.003 * wave(t, 23), 0.0]); cabin(); C.pose({ at: [SEAT[0], SEAT[1] + 0.012 * Math.abs(wave(t, 5.2)), SEAT[2]], sit: 0.5, roll: 0.13 * wave(t, 5.2), pitch: 0.05 * wave(t, 10.4) }); const N = B.pulsar; N.set([15.2, 0, -0.6], 0, pos); N.body.position.y = hum * (1 + 3 * loud); ride(R.rider, N, { hip: on(N), twist: 0.5 + 0.4 * loud, lean: 0.35, turn: 0, nod: 0.05 + 0.1 * loud * wave(t, 9) }); drone(R.rings, t, mix(0.36, 0.22, loud), [14.4, 0.9, -0.6], [-1, 0.02, 0.03], 9.5, 0.3, mix(1.3, 1.7, loud), 0.95, 2.1);
      aim(R.sunF, [6, 0.6, 0], [-3.4, 6.2, 4.9], 11); break; }
    case "ikaw": { const N = B.pulsar, me = ramp(t, AT.ikaw - 0.05, AT.ikaw + 0.2); N.set([0, 0, 0], P, -pos); N.body.position.y = hum; ride(R.rider, N, { hip: on(N), twist: 0.5, turn: -1.15 * me, nod: 0.02 - 0.1 * me }); const p = pipeOf(N); drone(R.rings, t, 0.2, p, [0.52, 0.72, -0.12], 1.75, 0.08, 0.62, 1, 1.0); break; }
    case "ha": { const N = B.sniper, call = ramp(t, AT.shout - 0.05, AT.shout + 0.1), wob = call * kick(t, [47.15, 47.9, 48.3], 2); N.set([0.35, 0, -0.95], 0.25); put(R.drumA, [-0.62, 0, 0.05]); C.root.scale.setScalar(1.3); R.wear.wear("megaphone"); C.pose({ at: [-0.62 - 0.03 * wob, 0.62, 0.05], turn: P, pitch: -0.42 * ramp(t, 46.6, 46.9) + 0.05 * wave(t, 34) * wob, squash: 0.4 * wob });
      stand(R.rider, [0.5 + 0.05 * wob, 0, 0.1], 0.35, { lean: 0.32 * (1 - ramp(t, AT.shout, AT.shout + 0.25)) - 0.2 * call, nod: 0.1 - 0.15 * call, turn: 0.35, handL: [mix(-0.22, -0.1, call), 1.53, 0.23], handR: [-0.05, 0.92, -0.32], grip: 0.05 }); for (const a of [47.13, 47.5, 47.88, 48.25]) clap(R.rings, t - a, [-0.25, 1.36, 0.05], [1, 0.12, 0.02], 1.15, 0.09, 0.42, 0.9, 3, 0.6, 0.07); break; }
    case "lto": { const N = B.sniper, go = ramp(t, 53.0, 54.4), x = mix(3.6, 0.15, 1 - (1 - clamp(s / (AT.stop - from))) ** 2) - 2.6 * go * go; N.set([x, 0, -0.05], 0, 3.6 - x); N.body.position.y = buzz; const moving = t < AT.stop - 0.15 || t > 53.05; ride(R.rider, N, { ...(moving ? {} : feet), nod: 0.05 + 0.18 * kick(t, [52.4], 2.4), turn: 0.45 * ramp(t, 50.5, 50.8) * (1 - ramp(t, 52.8, 53.1)), lean: 0.26 }); put(R.drumA, [-1.2, 0, 0.92]); C.root.scale.setScalar(1.25); R.wear.wear("cap"); const look = ramp(t, 50.6, 51.0);
      C.pose({ at: [-1.2, 0.62, 0.92], turn: mix(0.3, 2.35, look) - 1.9 * ramp(t, 52.5, 52.9), pitch: 0.16 * look * Math.abs(wave(t, 4.2)) * (t < 52.4 ? 1 : 0), roll: 0.12 * look * wave(t, 2.1) }); put(R.barrier.root, [-0.95, 0, 1.45]); R.barrier.set(land(t, AT.boom, 0.7)); put(R.sign, [1.2, 0, -1.4], -P / 2 + 0.25, 1.25); aim(R.sunF, [-0.3, 0.6, 0.1], [-4.6, 6.2, 3.6], 2.9); break; }
    case "fine": { const N = B.sniper, up = ramp(t, 61.35, 62.9), sw = up * 0.12 * wave(t, 3.1); N.set([0.12, 1.25 * up, -0.55], 0.15, 0); N.root.rotation.z = 0.1 * up + 0.05 * sw; N.body.rotation.x = sw; const hy = mix(3.4, 0.9, ramp(t, 60.75, 61.3)) + 1.25 * up; put(R.hook, [0.16, hy, -0.55]); const sad = ramp(t, 61.2, 61.6); stand(R.rider, [0.5, 0, 0.28], 0.75, { handL: [-0.36, mix(1.12, 1.0, sad), 0.14], handR: [-0.32, mix(1.06, 1.45, sad), -0.2], grip: 0.25, lean: 0.06 - 0.12 * sad, nod: 0.25 - 0.6 * sad, turn: -0.75 * sad });
      put(R.drumA, [-0.62, 0, 0.35]); C.root.scale.setScalar(1.3); R.wear.wear("cap"); const caught = AT.bills[0] + 0.55; const n = Math.sin(clamp((t - caught) / 1.0) * P * 5) ** 2 * (t < caught + 1 ? 1 : 0); C.pose({ at: [-0.62, 0.62, 0.35], turn: P - 0.5 - 0.9 * sad, pitch: 0.2 * n - 0.2 * sad });
      R.bills.forEach((b, i) => { const a = AT.bills[0] + i * AT.bills[1], u = clamp((t - a) / 0.62), h: V3 = [0.3, 1.18, 0.62], to: V3 = [-0.62 + 0.06 * (i - 2), 0.655 + i * 0.006, 0.62]; b.visible = true; b.position.set(mix(h[0], to[0], u), mix(h[1], to[1], u) + 0.62 * Math.sin(P * u), mix(h[2] + 0.004 * i, to[2], u)); const land1 = u >= 1; b.rotation.set(land1 ? -P / 2 + 0.25 : -0.5 + u * 5, land1 ? 0.3 * (i - 2) * 0.4 : u * 4, land1 ? 0.2 * (i - 2) : 0.15 * (i - 2) + u * 2); }); break; }
    case "roll": { const x = mix(2.75, -1.35, clamp(s / 4.1)), drum = x - 0.62; R.roller.root.visible = true; R.roller.root.position.set(x, 0.004 * Math.abs(wave(t, 27)), 0); R.roller.set(2.75 - x); C.root.scale.setScalar(1.35); R.wear.wear("cap"); C.pose({ at: [x + 0.32, 0.925 + 0.006 * wave(t, 27), 0], sit: 0.35, pitch: -0.08 + 0.05 * wave(t, 6), roll: 0.06 * wave(t, 3) });
      R.cans.forEach((c, i) => { const cx = 1.25 - i * 0.42, k = clamp((cx + 0.14 - drum) / 0.24), y = mix(1, 0.13, k); c.visible = true; c.scale.set(1.18, y, mix(1, 1.42, k)); c.position.set(cx + 0.05 * k, CAN * y + 0.004, 0.44); c.rotation.set(0, P / 2 + 0.05 * (i % 3 - 1), 0); if (k > 0 && k < 1) for (let j = 0; j < 6; j++) R.fire.put([cx + 0.02 * wave(t, 90, j), 0.06 + 0.06 * j * (k), -0.4 + j * 0.16], 0.07, fireColor(0.3), 0.8 * (1 - k)); });
      R.heap.forEach((c, i) => { const row = i < 3 ? 0 : 1; c.visible = true; c.scale.setScalar(1.05); c.position.set(-1.75 + (i % 3) * 0.27 + row * 0.13, CAN + row * 0.205, -1.05); c.rotation.set(0, P / 2 + 0.12 * (i - 2), 0); }); trail(R.smoke, t, [x + 0.6, 1.0, -0.2], 14, 0.9, 0.6, 0.35, 0.4, 0x77736e); aim(R.sunF, [0, 0.6, 0], [-3.4, 6.2, 4.9], 3.2); break; }
    case "rev": case "hot": { const N = B.pulsar, k = id === "rev" ? kick(t, AT.revs, 3.6) : 0.55 * (1 - ramp(t, 75.2, 75.8)), gh = 0.72 * ramp(t, AT.ghost, AT.ghost + 0.8), heat = ramp(t, 72.4, 74.8); N.set([0, 0, 0], P); N.body.position.y = buzz * 1.5 + 0.008 * k * Math.abs(wave(t, 57)); N.ghost(gh); ride(R.rider, N, { ...feet, twist: 0.8 * k, nod: 0.03 + 0.3 * ramp(t, 74.0, 74.4), turn: -0.55 * ramp(t, 73.9, 74.3) }); const p = pipeOf(N);
      if (id === "rev") for (const a of AT.revs) clap(R.rings, t - a, p, [-1, 0.3, 0.1], 1.5, 0.08, 0.7, 1, 3, 0.55, 0.07); else drone(R.rings, t, 0.5, p, [-1, 0.3, 0.1], 1.2, 0.08, 0.45, 0.8, 0.7); trail(R.smoke, t, p, 22, 0.35, -1.0, 0.4, 0.5, 0x8d8a86);
      if (gh > 0) { const e = R.inBike; put(e.root, [0.05, 0.2, 0.02], P, 0.8); e.set(heat); steam(R.smoke, t, [0.05, 0.62, 0.05], 26, 0.3, 0.9, 0.34, 0.6 * heat); R.warm.position.set(0.05, 0.5, 0.6); R.warm.intensity = 2.2 * heat; for (let i = 0; i < 14; i++) { const u = (t * 1.3 + i * 0.37) % 1; R.fire.put([0.05 + 0.16 * wave(i, 2.4), 0.52 + 0.4 * u, 0.12 * wave(i, 5.1)], 0.05, 0xff7a20, heat * (1 - u)); } }
      C.root.scale.setScalar(1.15); if (id === "hot") { R.wear.wear("stick"); C.pose({ at: [mix(1.25, 0.56, ramp(t, 72.2, 73.2)), 0, 0.42], turn: 0.12, pitch: 0.06 + 0.04 * wave(t, 5), cycle: t * 16, run: ramp(t, 72.2, 72.3) * (1 - ramp(t, 73.0, 73.2)) }); } else C.root.visible = false; break; }
    case "alt": { R.lamps.set((i) => (i % 4 === 3 ? 0.3 : 0.9)); const toot = kick(t, AT.toot, 1.6), puff = AT.toot.some((a) => t > a && t < a + 0.75) ? 1 : 0, at: V3 = [0.36, 0, 0], turn = -0.3, hop = Math.abs(wave(t, 6.4)); stand(R.rider, at, turn, { hip: [0, 0.9 + 0.012 * hop, 0], handL: [-0.36, 1.5 + 0.03 * wave(t, 6.4), 0.05], handR: [-0.1, mix(1.0, 1.95, ramp(t, 79.3, 79.7)), -0.36], nod: -0.12 - 0.12 * puff, lean: -0.05 - 0.05 * puff, grip: 0.8, turn: 0 });
      R.hand.visible = true; R.hand.position.set(...at); R.hand.rotation.set(0, turn, 0); const h = R.hand.children[0]; h.position.set(-0.27, 1.53 + 0.012 * hop, 0); h.rotation.z = -0.22 - 0.08 * puff; h.scale.set(1, 1 + 0.06 * puff * wave(t, 50), 1 + 0.06 * puff * wave(t, 50));
      const c = Math.cos(turn), sn = Math.sin(turn), d: V3 = [-c, 0.26, sn], tip: V3 = [at[0] - 0.77 * c, 1.66, at[2] + 0.77 * sn]; for (const a of AT.toot) for (let j = 0; j < 3; j++) clap(R.rings, t - a - j * 0.24, tip, d, 0.75, 0.1, 0.3, 0.33, 2, 0.6, 0.1);
      put(R.drumA, [-0.5, 0, -0.45]); C.root.scale.setScalar(1.35); R.wear.wear("hat"); C.pose({ at: [-0.5, 0.62 + 0.07 * hop, -0.45], turn: 1.0 + 0.25 * wave(t, 3.2), pitch: -0.2 - 0.12 * toot, run: 0.5 * hop, cycle: t * 13 }); R.confetti.rain(t, 5, 4.2, 4);
      const sh: [number, V3, number, number][] = [[76.2, [17.8, 10, -11.3], 2.6, 0xff5a3a], [76.75, [20.1, 11.5, -6.8], 3, 0x59b8ff], [77.4, [18.8, 12.6, -9.4], 3.1, 0xffd23a], [78.1, [17.6, 11.8, -11.9], 2.8, 0x6dff8a], [78.6, [20.3, 9.8, -6.5], 2.6, 0xff6fd0], [79.3, [19.2, 12.2, -8.6], 3.2, 0xff8a3a], [79.85, [17.7, 10.4, -11.5], 2.8, 0x59b8ff], [80.4, [20.2, 12.2, -6.7], 3, 0xffd23a], [80.95, [18.7, 11, -9.5], 2.8, 0xff5a7a]]; sh.forEach(([a, w, z, col], i) => firework(R.sky, t - a, w, z * 1.3, col, 30 + i));
      R.warm.position.set(-2.2, 2.4, 1.6); R.warm.intensity = 6 + 3 * kick(t, sh.map((x) => x[0]), 3); aim(R.sunF, [0, 0.8, 0], [-3.4, 6.2, 4.9], 2.6); break; }
    default:
  }
}

function inside(R: Rig, t: number, id: ShotId, from: number) {
  const s = t - from, P = Math.PI, C = R.cockS, lit = (at: V3, span: number) => aim(R.key, at, [-span * 1.6, span * 3.1, span * 2.6], span); lit([0, 0.3, 0], 0.9);
  const show = (o: Object3D, at: V3, scale = 1, turn = 0) => { o.visible = true; o.position.set(...at); o.scale.setScalar(Math.max(0.001, scale)); o.rotation.set(0, turn, 0); };
  switch (id) {
    case "pulse": { lit([0, 0.6, 0], 1.15); const [a0, per] = AT.bang, ph = (((t - a0) / per) % 1 + 1) % 1, th = ph * 4 * P, E = R.engine, py = Engine.pistonY(th) + 0.56, burst = ph < 0.25 ? Math.exp(-ph * 9) : 0; show(E.root, [-0.3, 0.36, 0], 0.15); E.set(th, t, ph > 0.52 ? ramp(ph, 0.52, 0.7) : 0, 0, ph > 0.5 && ph < 0.75 ? Math.sin((ph - 0.5) * 4 * P) : 0, () => (ph < 0.25 ? 1 : 0));
      if (burst > 0.04) { E.flame(R.engFire, t, 0, Math.min(3.65, py + 0.4), 0.7, burst, py - 0.3); R.engFire.put([0, 3.5, 0.45], 2.2, 0xffb050, 0.9 * burst); E.light.position.set(0, 3.3, 0.8); E.light.intensity = 1.6 * burst; }
      const mouth: V3 = [0.12, 0.94, 0]; let hit = 0; for (let n = 0; n < 12; n++) { const a = a0 + n * per + 0.12; clap(R.ringsS, t - a, mouth, [1, -0.02, 0], 0.75, 0.05, 0.24, 0.85, 2, 0.72, 0.09); if (t > a + 0.2) hit = Math.max(hit, Math.exp(-(t - a - 0.2) * 7)); }
      show(R.plinth, [0.52, 0.25, 0]); C.pose({ at: [0.55 + 0.05 * hit, 0.5, 0], pitch: -0.4 * hit + 0.04, squash: 0.5 * hit, turn: 0.15 }); break; }
    case "inside": { lit([0, 0.4, 0], 0.95); const X = -0.5, Y = 0.445; show(R.glassCan, [X, Y, 0]); R.rests.forEach((r) => show(r, [r.userData.x as number, 0, 0]));
      const K: [number, number, number][] = [[0, -0.34, 0.03], [0.12, 0.1, 0.036], [0.2, 0.325, 0.15], [0.28, 0.12, 0.145], [0.36, 0.32, 0.13], [0.42, 0.4, 0.034], [0.5, 0.605, 0.14], [0.58, 0.37, 0.125], [0.66, 0.6, 0.1], [0.72, 0.68, 0.032], [0.79, 0.85, 0.085], [0.86, 0.95, 0.026], [1, 1.2, 0.045]], life = 2.5, every = 0.27;
      for (let j = Math.floor((t - life) / every); j <= t / every; j++) { const u = (t - j * every) / life; if (u <= 0 || u >= 1) continue; let i = 0; while (u > K[i + 1][0]) i++; const [a, x0, r0] = K[i], [b, x1, r1] = K[i + 1], k = (u - a) / (b - a); R.ringsS.put([X + mix(x0, x1, k), Y, 0], [1, 0, 0], mix(r0, r1, Math.sin((k * P) / 2)), loudness(1.05 - 1.1 * u), 0.95 - 0.6 * u); const hit = Math.min(...[0.2, 0.28, 0.36, 0.5, 0.58, 0.66].map((h) => Math.abs(u - h))); if (hit < 0.02) { const q = rnd(j + 99); for (let m = 0; m < 5; m++) { const g = q() * 6.28; R.fireS.put([X + mix(x0, x1, k), Y + 0.13 * Math.sin(g), 0.13 * Math.cos(g)], 0.05, 0xffd98a, 0.7 * (1 - hit / 0.02)); } } }
      if (t > AT.meet - 0.35) { const c = ((t - AT.meet + 0.35) / 0.7) % 1, g = clamp(c / 0.5); if (c < 0.5) { R.ringsS.put([X + mix(0.37, 0.487, g), Y, 0], [1, 0, 0], 0.13, 0xff4a1a, 0.9); R.ringsS.put([X + mix(0.61, 0.493, g), Y, 0], [1, 0, 0], 0.13, 0x4fb4ee, 0.9); } else { const f = (c - 0.5) / 0.5; R.fireS.put([X + 0.49, Y, 0.05], 0.42 * (0.6 + f), 0xffffff, 0.85 * (1 - f) ** 2); } }
      C.pose({ at: [0.74, 0.0, 0.02], turn: 0.25, pitch: 0.03 * wave(t, 2.2), sit: 0.2, roll: 0.03 * wave(t, 1.7) }); show(R.plinth, [0, -5, 0]); R.plinth.visible = false; break; }
    case "openpipe": { lit([0.1, 0.5, 0], 1.25); const y = 0.36, b = t - AT.pop; show(R.pipeRig.root, [-0.15, y, 0]); show(R.bench, [-0.77, 0.16, 0]); R.can.visible = true; R.can.scale.setScalar(1); if (b < 0) { const sh = ramp(t, 18.3, AT.pop) * 0.006; R.can.position.set(-0.17, y + sh * wave(t, 77), sh * wave(t, 91)); R.can.rotation.set(0, 0, 0); drone(R.ringsS, t, 0.3, [0.58, y, 0], [1, 0, 0], 0.3, 0.03, 0.06, 0.05, 0.7); C.pose({ at: [0.98, 0, 0.04], turn: 0.15, sit: 0.3, pitch: 0.03 }); }
      else { R.can.position.set(-0.17 + 1.6 * b, y + 3.3 * b - 1.3 * b * b, 0.9 * b); R.can.rotation.set(b * 4, 0, b * 9); drone(R.ringsS, t, 0.11, [-0.13, y, 0], [1, 0.12, 0], 2.0, 0.06, 0.78, 1, 0.75, AT.pop); const w = clamp((b - 0.18) / 0.9); C.pose({ at: [0.98 + 0.95 * w * w, 0.5 * Math.sin(P * Math.min(1, w * 0.8)), 0.04 + 0.2 * w], turn: 0.15, pitch: -0.5 * ramp(b, 0.12, 0.25) - 5 * w, run: 1.2, cycle: b * 40 }); const q = rnd(5); for (let i = 0; i < 30; i++) { const u = (t * 2.2 + q()) % 1; R.smokeS.put([-0.1 + 1.1 * u, y + 0.12 * (q() - 0.5) * (1 + 3 * u), 0.12 * (q() - 0.5)], 0.08 + 0.3 * u, 0x9a948c, 0.5 * (1 - u) * (u < b * 3 ? 1 : 0)); } R.fireS.put([-0.1, y, 0.02], 0.3 + 0.12 * wave(t, 50), 0xff8a2a, 0.9); } break; }
    case "timer": { lit([0, 0.3, 0], 0.8); show(R.meter.root, [-0.42, 0, -0.05], 1, 0.12); R.meter.set(mix(62, 100, ramp(t, 41.2, 42.1)) + (t > 42.1 ? 0.4 * wave(t, 9) : 0), t > 41.75); const ring = t > AT.ring ? Math.exp(-(t - AT.ring) * 0.9) : 0; show(R.timer.root, [0.38 + 0.008 * ring * wave(t, 95), 0.012 * ring * Math.abs(wave(t, 71)), 0], 1.15, -0.16); R.timer.root.rotation.z = 0.07 * ring * wave(t, 88); R.timer.set(15 * (1 - ramp(t, 43.3, AT.ring))); drone(R.ringsS, t, 0.24, [-0.95, 0.5, 0.1], [1, -0.02, 0.05], 0.85, 0.12, 0.3, 0.85, 0.75);
      const jump = kick(t, [AT.ring + 0.05], 3); R.wearS.wear("muffs"); C.root.scale.setScalar(1.15); C.pose({ at: [0.0, 0.09 * jump * Math.abs(wave(t, 18)), 0.22], turn: P / 2 - 0.35 + 0.75 * ramp(t, 43.3, 43.7) , pitch: -0.05 - 0.2 * jump + 0.03 * wave(t, 3), roll: 0.03 * wave(t, 2.3) }); break; }
    case "meter": { lit([0.1, 0.4, 0], 1.35); const y = 0.36, b = t - AT.off; show(R.pipeRig.root, [-0.28, y, -0.08]); show(R.bench, [-0.9, 0.16, -0.08]); R.can.visible = true; R.can.scale.setScalar(1); const p0: V3 = [-0.3, y, -0.08]; if (b < 0) { R.can.position.set(...p0); R.can.rotation.set(0, 0, 0); drone(R.ringsS, t, 0.26, [0.45, y, -0.08], [1, 0.05, 0], 0.55, 0.035, 0.13, 0.3, 0.8); } else { R.can.position.set(p0[0] + 0.3 * b, p0[1] + 3.6 * b - 1.0 * b * b, p0[2] + 1.0 * b); R.can.rotation.set(b * 5, 0, b * 8); drone(R.ringsS, t, 0.12, [-0.26, y, -0.08], [1, 0.1, 0], 1.7, 0.06, 0.62, 1, 0.75, AT.off); R.fireS.put([-0.23, y, -0.06], 0.28 + 0.1 * wave(t, 50), 0xff8a2a, 0.9); }
      const bad = b > 0.12; show(R.meter.root, [0.88 + (bad ? 0.008 * wave(t, 83) : 0), 0, -0.05], 1.05, -0.2); R.meter.root.rotation.z = bad ? -0.13 + 0.03 * wave(t, 61) : 0; R.meter.set(bad ? 99 + 21 * ramp(b, 0.12, 0.6) + wave(t, 40) : mix(58, 99, ramp(t, 54.3, 55.5)), bad); if (bad) steam(R.smokeS, t, [0.88, 0.72, -0.05], 24, 0.1, 0.55, 0.26, 0.7 * ramp(b, 0.3, 0.8), 5, 0x55524e);
      R.wearS.wear("cap"); C.root.scale.setScalar(1.2); C.pose({ at: [0.52, 0, 0.5], turn: P - 0.55, pitch: bad ? -0.35 + 0.05 * wave(t, 31) : 0.14 * Math.sin(clamp((t - 55.6) / 0.7) * P * 2) ** 2 - 0.1, squash: bad ? 0.3 * kick(t, [AT.off + 0.12], 3) : 0 }); const ok = land(t, 54.75, 0.3) * (bad ? 0 : 1), no = land(t, AT.off + 0.2, 0.3); if (ok > 0.01) show(R.okCard, [-0.3, 0, 0.6], ok, 0.1); if (no > 0.01 && bad) show(R.noCard, [-0.3, 0, 0.6], no * 1.08, 0.1); break; }
    case "tuyo": { lit([0, 0.1, 0], 0.85); show(R.bilao, [0, 0, 0]); show(R.vinegar, [0.27, 0.015, 0.33], 1.05); R.dried.forEach((c, i) => { c.visible = true; c.scale.set(0.95, 0.15, 1.3); c.position.set(-0.36 + 0.03 * (i % 2), 0.034 + CAN * 0.15 * 0.6, -0.36 + i * 0.205); c.rotation.set(0.02 * (i % 2 ? 1 : -1), 0.09 * (i - 1.5) + 0.06, 0); }); const dip = Math.sin(clamp((t - 67.75) / 0.45) * P) + Math.sin(clamp((t - 68.4) / 0.4) * P); C.root.scale.setScalar(1.15); C.pose({ at: [0.5, 0, -0.42], turn: -0.55, pitch: 0.12 + 0.75 * dip }); break; }
    case "bed": { lit([0, 0.6, 0], 1.5); const b = t - AT.crow, up = ramp(t, AT.crow + 0.03, AT.crow + 0.2), over = b > 0 ? Math.exp(-b * 5) * Math.sin(b * 20) : 0; R.bed.root.visible = true; R.bed.set(t, up); R.glowS.position.set(0.2, 0.62, 1.05); R.glowS.intensity = 0.55; R.rider.root.rotation.set(0, -P / 2, 0); R.rider.root.visible = true;
      R.rider.pose({ hip: [0.08, 0.6 + 0.05 * up, 0], lean: mix(-1.5, 0.02, up) - 0.16 * over, nod: mix(-1.35, 0.05, up) - 0.1 * over, turn: -0.9 * ramp(b, 0.9, 1.15), handL: [mix(0.0, -0.3, up), mix(0.66, 1.18, up) + 0.05 * over, mix(0.3, 0.42, up)], handR: [mix(0.0, -0.32, up), mix(0.66, 0.98, up) - 0.05 * over, -mix(0.3, 0.3, up)], footL: [-0.76, 0.56, 0.1], footR: [-0.76, 0.56, -0.1], toeL: -1.35, toeR: -1.35, twist: 0, grip: 0.1 });
      const rise = land(t, AT.wake, 0.5), crow = b > 0 ? 1 - ramp(b, 1.75, 2.0) : 0, inh = ramp(t, AT.crow - 0.35, AT.crow - 0.05); R.wearS.wear("megaphone"); C.root.scale.setScalar(1.4); C.root.visible = t > AT.wake; if (C.root.visible) C.pose({ at: [-0.1, mix(-0.2, 0.5, rise), -0.72], turn: P - 0.75, pitch: 0.12 * inh * (b < 0 ? 1 : 0) - 0.3 * crow + 0.03 * crow * wave(t, 43), squash: 0.6 * inh * (b < 0 ? 1 : 0) });
      if (b > 0) { const at: V3 = [0.24, 1.26, -0.4]; for (let j = 0; j < 8; j++) clap(R.ringsS, b - j * 0.2, at, [0.73, 0.1, 0.68], 0.95, 0.1, 0.5, 1, 1, 0.65); } void s; break; }
    default:
  }
  R.floorS.visible = true;
}

const BACKDROP: Partial<Record<ShotId, [string, string]>> = {
  pulse: ["#f7dcc0", "#c4663a"], inside: ["#dbe9f3", "#5c86ab"], openpipe: ["#f6d3c8", "#b2443a"], timer: ["#fbe9c0", "#d59a34"], meter: ["#e2ebe4", "#6f9480"], tuyo: ["#f4e3c4", "#b98b4a"], bed: ["#2b3a6b", "#0b1026"],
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
  const { id } = shotAt(t), soft = NIGHT.has(id) ? 0.4 : 1, smear = STREET[id], out = smear !== undefined, bg = BACKDROP[id] ?? ["#ddd", "#999"], bx = out ? 8 + Math.abs(speedAt(t)) * 3.1 * smear : 0;
  return (
    <AbsoluteFill style={{ background: out ? (NIGHT.has(id) ? "#0a1024" : "#9fb4c4") : `radial-gradient(ellipse 85% 60% at 50% 46%, ${bg[0]} 0%, ${bg[1]} 100%)` }}>
      <svg width="0" height="0" style={{ position: "absolute" }}><filter id="street" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={`${(bx * soft).toFixed(1)} ${(8 * soft).toFixed(1)}`} edgeMode="duplicate" /></filter></svg>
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
