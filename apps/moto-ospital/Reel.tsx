// "Huling Patak" — the motor in the emergency room, played as a teleserye. Tagalog, 9:16, 30 fps.
// Two layers a frame: the place (blurred by CSS: depth of field) and, sharp in front of it, whoever is acting; then a soft
// glow and grain over both. The rider, rooster and street come from moto-muffler; the hospital is set.ts, the props props.ts.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ACESFilmicToneMapping, CapsuleGeometry, type DataTexture, DirectionalLight, EquirectangularReflectionMapping, Euler, Group, HemisphereLight, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, type MeshStandardMaterial, type Object3D, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Scene, ShadowMaterial, SphereGeometry, type Texture, TextureLoader, Vector3, WebGLRenderer } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, loadNunito } from "../../src/kit/remotion/base";
import { aim, ride, stand } from "../moto-muffler/Reel";
import { tube } from "../moto-muffler/props";
import { type Pose, Rider } from "../moto-muffler/rider";
import { brighten, Rooster } from "../moto-muffler/rooster";
import { makeRoad, makeStreet } from "../moto-muffler/street";
import { clamp, land, mix, mix3, Puffs, ramp, rnd, std, type V3, wave } from "../moto-muffler/util";
import { AT, CAPTIONS, CUTS, type Place, SECONDS, type ShotId, shotAt, VOICE, WHERE } from "./cues";
import { LEVELS } from "./lines.gen";
import { DECK, Doctor, Drip, makeBottle, makeFishball, makeKariton, makeKumot, makeMonobloc, makePalanggana, makePayong, makePhone, makePlug, makeRag, makeTimba, Monitor, NEW_OIL, OLD_OIL, Stream, Stretcher } from "./props";
import { contact, HALF, makeBay, makeCorridor, makeSunset, OUTLET } from "./set";
import { makeXray } from "./xray";

export { SECONDS };
export const FPS = 30;
const SS = 1.25, P = Math.PI, COCK = 1.5;
/** Where the headlight is on the motorcycle, and where oil goes in. */
const LAMP: V3 = [-0.62, 0.93, 0], FILLER: V3 = [0.12, 0.42, 0.15];
/** In the ward: how far along the bed the motorcycle is, and what ride() needs to know about it. */
const BX = 0.35, TMX = { grip: [-0.206, 1.03, 0.3] as V3, hip: [0.27, 0.88, 0] as V3, foot: [0.06, 0.28, 0.19] as V3, lean: 0.16 };

/** Blur of the place behind: sideways, up and down (px at 1080 wide). */
const SOFT: Record<ShotId, [number, number]> = { run: [3, 3], wipe: [6, 6], bath: [6, 6], side: [16, 3], drip: [22, 9], doors: [2, 2], ask: [9, 9], opo: [4, 4], kailan: [10, 10], zoom: [11, 11], rain: [5, 5], fish: [8, 8], sunset: [2, 2], stick: [6, 6], kape: [4, 4], dapat: [9, 9], xray: [0.4, 0.4], ex: [10, 10], focus: [9, 9], hope: [3, 3], yun: [9, 9], op1: [8, 8], nurse1: [5, 5], drain: [6, 6], op2: [9, 9], nurse2: [5, 5], pour: [8, 8], full: [7, 7], cheer: [4, 4], flat: [7, 7], hala: [7, 7], plug: [2, 2], sorry: [5, 5], start: [4, 4], exit: [4, 3], gate: [6, 6], zoom2: [9, 9], stare: [3, 3] };
const DREAM = new Set<ShotId>(["rain", "fish", "sunset", "ex"]), DAY = new Set<ShotId>(["wipe", "bath"]);
const lvl = (id: string, t: number) => { const v = VOICE.find((x) => x.id === id)!, i = (t - v.at + v.from) * 30, L = LEVELS[v.take]; return t < v.at || t > v.at + v.to - v.from ? 0 : mix(L[Math.floor(i)] ?? 0, L[Math.floor(i) + 1] ?? 0, i % 1); };

type Loaded = { town: DataTexture; studio: DataTexture; asphalt: Texture; asphaltN: Texture; denim: Texture; tmx: Object3D; rider: Object3D; helmet: Object3D; rooster: Object3D; moving: Object3D; still: Object3D };
async function load(): Promise<Loaded> {
  const gltf = new GLTFLoader(), hdr = new HDRLoader(), tex = new TextureLoader(), f = (n: string) => staticFile(`assets/${n}`);
  const [town, studio, asphalt, asphaltN, denim] = await Promise.all([hdr.loadAsync(f("pretville_street.hdr")), hdr.loadAsync(f("photo_studio_01.hdr")), tex.loadAsync(f("asphalt_02_Diffuse.jpg")), tex.loadAsync(f("asphalt_02_nor_gl.jpg")), tex.loadAsync(f("denim_fabric_nor_gl.jpg"))]);
  const [tmx, rider, helmet, rooster, moving, still] = (await Promise.all(["tmx", "rider", "helmet", "rooster", "engine_moving", "engine_static"].map((n) => gltf.loadAsync(f(`${n}.glb`))))).map((x) => x.scene as Object3D);
  await loadNunito(); await document.fonts.load("900 40px 'Arial Black'"); return { town, studio, asphalt, asphaltN, denim, tmx, rider, helmet, rooster, moving, still };
}

type Rig = ReturnType<typeof build>;
function build(r: WebGLRenderer, A: Loaded, w: number, h: number) {
  const pm = new PMREMGenerator(r), townEnv = pm.fromEquirectangular(A.town).texture, studioEnv = pm.fromEquirectangular(A.studio).texture; A.town.mapping = EquirectangularReflectionMapping;
  // The places.
  const place = (o: Object3D, env: number) => { const s = new Scene(); s.environment = studioEnv; s.environmentIntensity = env; s.add(o); return s; };
  const hall = makeCorridor(), hallS = place(hall.root, 0.35), bayS = place(makeBay(), 0.35), sunS = place(makeSunset(), 0.25), streetG = new Group(), kariton = makeKariton(), streetS = place(streetG, 0.7); const xray = makeXray(A.moving, A.still); streetS.environment = townEnv; streetS.background = A.town;
  const st = makeStreet(); st.traverse((o) => { const m = o as Mesh; if (m.isMesh) m.castShadow = m.receiveShadow = true; }); const sunB = new DirectionalLight(0xfff1dc, 2.0); aim(sunB, [0, 0, 0], [-6, 12, 9], 14); streetG.add(st, makeRoad(A.asphalt, A.asphaltN), kariton, sunB);
  // The actors.
  const fore = new Scene(), key = new DirectionalLight(0xffffff, 2.4), rim = new DirectionalLight(0xffffff, 0), hemi = new HemisphereLight(0xffffff, 0x8f988f, 0.8), warm = new PointLight(0xffc070, 0, 5, 1.6); fore.environment = studioEnv; key.castShadow = true; key.shadow.mapSize.set(1536, 1536); key.shadow.bias = -0.0004; key.shadow.radius = 6; fore.add(key, key.target, rim, rim.target, hemi, warm);
  const floor = new Mesh(new PlaneGeometry(50, 30), new ShadowMaterial({ opacity: 0.3, color: 0x0b1210 })); floor.rotation.x = -P / 2; floor.receiveShadow = true; fore.add(floor);
  const F = <T extends Object3D>(x: T) => { fore.add(x); return x; };
  const motor = F(new Group()), turn = new Group(), scan = A.tmx; scan.rotation.y = P; turn.add(scan); motor.add(turn); scan.traverse((o) => { const m = o as Mesh; if (m.isMesh) { m.castShadow = m.receiveShadow = true; (m.material as MeshStandardMaterial).side = 2; } });
  // Suds sit on the bodywork, in clumps; the wheels then come loose so that they can turn.
  motor.updateMatrixWorld(true); const sq = rnd(41), skin: [V3, V3][] = [], tri = [new Vector3(), new Vector3(), new Vector3()], nv = new Vector3(); scan.traverse((o) => { const m = o as Mesh; if (!m.isMesh) return; const p = m.geometry.attributes.position, ix = m.geometry.index, tn = (ix ? ix.count : p.count) / 3; for (let i = 0; i < tn; i++) { tri.forEach((v, j) => v.fromBufferAttribute(p, ix ? ix.getX(i * 3 + j) : i * 3 + j).applyMatrix4(m.matrixWorld)); const [u, v, w] = tri, area = nv.crossVectors(v.clone().sub(u), w.clone().sub(u)).length() / 2; if (u.y < 0.5 || u.x < -0.5 || sq() > area * 2500) continue; nv.normalize(); if (nv.y > -0.2) skin.push([u.clone().add(v).add(w).divideScalar(3).toArray() as V3, nv.toArray() as V3]); } });
  const suds = new InstancedMesh(new SphereGeometry(1, 14, 10), new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.25, clearcoat: 1 }), 2000), sm = new Matrix4(); suds.castShadow = suds.receiveShadow = true; for (let c = 0; c < 125; c++) { const [p, n] = skin[Math.floor(sq() * skin.length)]; for (let i = 0; i < 16; i++) { const r = 0.007 + 0.02 * sq() ** 2.5, d = 0.06 * Math.sqrt(sq()), a = sq() * 6.283; sm.makeScale(r, r, r); sm.setPosition(p[0] + d * Math.cos(a) + n[0] * 0.01, p[1] + d * Math.sin(a) * 0.8 + n[1] * 0.012, p[2] + n[2] * 0.012 + d * Math.sin(a * 3) * 0.25); suds.setMatrixAt(c * 16 + i, sm); } } turn.add(suds);
  const wheels = ["wheelF", "wheelR"].map((name) => { const w0 = scan.getObjectByName(name)!, g = new Group(); w0.getWorldPosition(g.position); turn.add(g); g.updateMatrixWorld(true); g.attach(w0); return g; });
  const basin = makePalanggana(), bottle = F(makeBottle()), oldOil = new Stream(OLD_OIL, 0.0095), newOil = new Stream(NEW_OIL, 0.0065), rag = F(makeRag()), timba = F(makeTimba()), motorShade = F(contact(2.1, 0.75, 0.7)); F(basin.root); F(oldOil.root); F(newOil.root);
  const bed = F(new Group()), stretcher = new Stretcher(), drip = new Drip([FILLER[0], FILLER[1] + DECK, FILLER[2]]), kumot = makeKumot((x) => DECK + 0.86 + 0.05 * Math.sin((x - 0.1) * 3.4), 0.12, 0.98, 0.44), shade1 = contact(2.9, 1.5, 0.75); bed.add(stretcher.root, drip.root, kumot, shade1);
  const plaster = new Group(); for (const a of [0.7, -0.7]) { const b = new Mesh(new CapsuleGeometry(0.018, 0.085, 6, 16), std(0xe2b48c, 0.85)); b.scale.z = 0.25; b.rotation.z = a; plaster.add(b); } plaster.traverse((o) => { o.castShadow = true; }); turn.add(plaster); plaster.position.set(-0.3, 0.86, 0.17); plaster.rotation.y = 0;
  brighten(A.rooster); const cock = new Rooster(A.rooster), doc = new Doctor(cock.tilt); F(cock.root); const rider = new Rider(A.rider, A.helmet, A.denim, { shirt: 0x6f9fc4, shoes: 0x2b2d33 }); F(rider.root);
  const cockShade = F(contact(0.75, 0.6, 0.7)), riderShade = F(contact(0.9, 0.7, 0.6)), monitor = new Monitor(), stool = F(makeMonobloc(0x3f8f5c)), chair = F(makeMonobloc(0xf0efe8)), payong = F(makePayong()), stick = F(makeFishball(3)), phone = F(makePhone()), plug = F(makePlug()), plug2 = F(makePlug()); F(monitor.root);
  const cord = F(tube([[-1.35, 0.6, -0.82], [-1.3, 0.12, -0.86], [-1.36, 0.02, -0.7], [-1.44, 0.015, -0.6], [-1.52, 0.03, -0.5]], 0.0075, std(0xe9e9e4, 0.6), 80)), cord2 = F(tube([[OUTLET[0], OUTLET[1], OUTLET[2] + 0.06], [-1.6, 0.2, -1.16], [-1.66, 0.04, -1.08], [-1.74, 0.012, -1.06], [-1.8, 0.02, -1.14]], 0.005, std(0xf4f4f0, 0.5), 80));
  const lamp = new Puffs(24, true); fore.add(lamp.root); const smoke = new Puffs(40, false); fore.add(smoke.root);
  const rain = new InstancedMesh(new CapsuleGeometry(0.0022, 0.075, 3, 6), new MeshBasicMaterial({ color: 0xe6f1f8, transparent: true, opacity: 0.5, depthWrite: false }), 700); rain.frustumCulled = false; fore.add(rain);
  return { suds, wheels, basin, bottle, oldOil, newOil, rag, timba, motorShade, hall, scenes: { hall: hallS, bay: bayS, street: streetS, sunset: sunS, xray: xray.scene } as Record<Place, Scene>, xray, sunB, kariton, fore, key, rim, hemi, warm, floor, motor, turn, plaster, bed, stretcher, drip, kumot, cock, doc, rider, cockShade, riderShade, monitor, stool, chair, payong, stick, phone, plug, plug2, cord, cord2, lamp, smoke, rain, townEnv, studioEnv, cam: new PerspectiveCamera(40, w / h, 0.02, 90) };
}

// ---- the camera ----
type Cam = { pos: V3; look: V3; fov: number; roll?: number };
/** The stretcher's dash down the corridor (a glimpse, then on to the doors), and the ride back out. */
const X = (t: number) => (t < CUTS.side ? 9.2 - 3.3 * t : 5.8 - 3.3 * (t - CUTS.side)), OUT = (t: number) => -7.5 + 3.7 * (t - CUTS.exit);
function camera(t: number): Cam {
  const { id, k, from } = shotAt(t), s = t - from, e = k * k * (3 - 2 * k), hand = (a: number, f = 1): V3 => [a * (wave(t, 1.3 * f) + 0.5 * wave(t, 3.1 * f, 1)), a * (wave(t, 1.7 * f, 2) + 0.5 * wave(t, 4.3 * f)), a * wave(t, 1.1 * f, 4)];
  const go = (p0: V3, p1: V3, l0: V3, l1: V3, f0: number, f1 = f0, a = 0.005, q = e, f = 1): Cam => { const h = hand(a, f); return { pos: mix3(p0, p1, q).map((v, i) => v + h[i]) as V3, look: mix3(l0, l1, q).map((v, i) => v - h[(i + 1) % 3] * 0.6) as V3, fov: mix(f0, f1, q) }; };
  const x = X(t);
  switch (id) {
    case "run": return go([x - 3.7, 0.72, 0.42], [x - 2.55, 0.85, 0.5], [x, 0.98, 0.22], [x, 1.08, 0.24], 44, 42, 0.02, k, 5);
    case "side": return go([x - 2.0, 1.25, 2.6], [x - 1.75, 1.3, 2.35], [x - 0.05, 0.98, 0.12], [x - 0.1, 1.05, 0.12], 42, 40, 0.016, k, 4);
    case "drip": return go([x + 0.34, 1.66, 0.4], [x + 0.32, 1.6, 0.32], [x + 0.18, 1.45, -0.39], [x + 0.18, 1.39, -0.39], 36, 34, 0.005, e, 3);
    case "doors": return go([-10.9, 0.34, 0.3], [-11.3, 0.42, 0.24], [-HALF, 0.98, 0], [-HALF + 0.3, 0.72, 0], 43, 38, 0.003);
    case "wipe": return go([-2.0, 1.2, 2.75], [-1.7, 1.18, 2.45], [-0.06, 0.98, -0.1], [-0.06, 1.0, -0.1], 42, 40, 0.004, k);
    case "bath": return go([1.5, 1.0, 3.1], [1.25, 1.02, 2.85], [0.06, 0.88, -0.1], [0.06, 0.9, -0.1], 44, 42, 0.004, k);
    case "ask": return go([-11.4, 0.62, 0.62], [-11.5, 0.64, 0.56], [-12.39, 0.62, 0.03], [-12.39, 0.64, 0.03], 38, 35, 0.0025);
    case "opo": return go([-11.62, 0.92, 3.1], [-11.62, 0.94, 2.9], [-11.68, 0.86, 0], [-11.68, 0.88, 0], 42, 41, 0.004);
    case "kailan": return go([-11.42, 0.6, 0.55], [-11.62, 0.64, 0.42], [-12.39, 0.64, 0.03], [-12.37, 0.68, 0.03], 34, 27, 0.002, k);
    case "zoom": case "zoom2": { const S = id === "zoom" ? AT.sting : AT.sting2, n = t < S[1] ? 0 : t < S[2] ? 1 : 2, f = [34, 21, 13][n], j = Math.exp(-(t - S[n]) * 14) * 0.02, w = mix(13, 19, ramp(t, S[2] + 0.35, S[2] + 1.6)), c = id === "zoom" ? go([-12.25, 1.5, 0.62], [-12.25, 1.5, 0.62], [-11.22, 1.61, 0], [-11.22, 1.61, 0], n === 2 ? w : f, undefined, 0.002) : go([12.1, 1.5, 0.45], [12.1, 1.5, 0.45], [10.99, 1.56, -0.35], [10.99, 1.56, -0.35], n === 2 ? w : f, undefined, 0.002); c.look[1] += j * wave(t, 90); c.look[0] += j * wave(t, 77); return c; }
    case "rain": return go([-1.75, 1.05, 3.55], [-1.5, 1.08, 3.3], [-0.12, 1.03, 0], [-0.12, 1.05, 0], 38, 37, 0.003, k);
    case "fish": return go([-1.15, 1.15, 3.3], [-1.05, 1.13, 3.05], [-0.86, 1.02, 0], [-0.83, 1.0, 0], 42, 41, 0.003, k);
    case "sunset": return go([3.7, 1.02, -0.02], [4.15, 1.12, -0.02], [-2, 1.08, 0], [-2, 1.18, 0], 32, 33, 0.002, k);
    case "stick": return go([-2.0, 1.12, 2.25], [-1.85, 1.12, 1.95], [-0.72, 0.96, 0.62], [-0.74, 0.98, 0.62], 33, 30, 0.002, k);
    case "kape": return go([-1.3, 1.15, 3.75], [-1.28, 1.16, 3.45], [-1.24, 1.08, 0.72], [-1.24, 1.1, 0.72], 40, 39, 0.003);
    case "dapat": return go([-1.75, 1.0, 1.85], [-1.68, 1.0, 1.72], [-0.82, 0.99, 0.66], [-0.755, 1.0, 0.66], 27, 23, 0.0015, k);
    case "xray": { const n = ramp(t, AT.old - 0.15, AT.old + 0.5), r = ramp(t, AT.rub - 0.1, AT.rub + 0.4); return go([0, 2.0, mix(mix(19, 14.5, ramp(s, 0, 2.6)), 9.6, r)], [0, 2.0, mix(mix(19, 14.5, ramp(s, 0, 2.6)), 9.6, r)], [0, 1.95 + 0.55 * r, 0], [0, 1.95 + 0.55 * r, 0], 40, 40, 0.01 + 0.02 * r + 0 * n); }
    case "ex": return go([-0.78, 1.5, 1.55], [-0.86, 1.52, 1.45], [-1.68, 1.57, 0.72], [-1.7, 1.59, 0.72], 34, 29, 0.002, k);
    case "focus": return go([-1.55, 1.0, 1.7], [-1.55, 1.0, 1.7], [-0.79, 1.0, 0.68], [-0.79, 1.0, 0.68], 25, 25, 0.0015);
    case "hope": return go([-0.8, 1.2, 4.3], [-0.78, 1.2, 3.95], [-0.47, 1.08, 0.4], [-0.47, 1.1, 0.4], 45, 44, 0.004, k);
    case "yun": return go([-0.3, 1.6, 1.35], [-0.34, 1.6, 1.3], [-0.92, 1.6, 0.1], [-0.92, 1.62, 0.1], 32, 29, 0.002);
    case "op1": return go([-1.35, 0.72, 1.85], [-1.38, 0.74, 1.72], [-0.86, 0.98, 0.7], [-0.86, 0.99, 0.7], 31, 29, 0.002, k);
    case "op2": return go([-1.85, 1.08, 1.45], [-1.8, 1.06, 1.4], [-0.86, 0.98, 0.7], [-0.86, 0.98, 0.7], 27, 25, 0.002, k);
    case "nurse1": case "nurse2": return go([-1.2, 1.3, 3.1], [-1.2, 1.3, 2.95], [-1.2, 1.28, 0.5], [-1.2, 1.28, 0.5], 40, 39, 0.004);
    case "drain": return go([-0.3, 0.3, 1.25], [-0.2, 0.33, 1.1], [BX + 0.03, 0.16, 0.04], [BX + 0.03, 0.15, 0.04], 37, 35, 0.0015, k);
    case "pour": return go([-0.2, 0.66, 0.85], [-0.1, 0.64, 0.78], [BX + 0.1, 0.52, 0.18], [BX + 0.1, 0.51, 0.18], 38, 35, 0.0015, k);
    case "cheer": return go([-1.2, 1.25, 3.4], [-1.2, 1.25, 3.3], [-1.2, 1.38, 0.5], [-1.2, 1.38, 0.5], 43, 42, 0.004);
    case "full": return go([-1.05, 1.22, 0.95], [-1.1, 1.215, 0.78], [-1.35, 1.2, -0.78], [-1.35, 1.2, -0.78], 33, 31, 0.001, k);
    case "flat": return go([-1.1, 1.215, 0.6], [-1.12, 1.215, 0.45], [-1.35, 1.2, -0.78], [-1.35, 1.2, -0.78], 29, 27, 0.001, k);
    case "hala": return go([-1.2, 1.4, 2.35], [-1.2, 1.5, 1.95], [-1.2, 1.52, 0.5], [-1.2, 1.56, 0.5], 40, 36, 0.006, k, 4);
    case "sorry": return go([-1.35, 1.3, 2.75], [-1.33, 1.32, 2.6], [-1.3, 1.36, 0.5], [-1.3, 1.38, 0.5], 40, 38, 0.003);
    case "start": return go([-1.75, 0.8, 1.6], [-1.6, 0.86, 1.45], [0.0, 0.88, -0.1], [0.0, 0.92, -0.1], 45, 43, 0.004, k);
    case "exit": { const o = OUT(t); return go([o + 3.1, 0.8, 0.85], [o + 2.5, 0.95, 0.95], [o - 0.3, 0.98, 0.02], [o - 0.3, 1.0, 0.02], 44, 43, 0.012, k, 4); }
    case "gate": return go([11.62, 0.6, 1.35], [11.72, 0.62, 1.2], [12.34, 0.62, 0.36], [12.42, 0.64, 0.36], 38, 32, 0.002, k);
    case "stare": return go([11.55, 1.05, 3.3], [11.55, 1.05, 3.2], [11.6, 0.92, 0], [11.6, 0.92, 0], 53, 52, 0.003);
    default: return go([-1.3, 0.5, 1.2], [-1.34, 0.45, 1.05], [-1.5, 0.36, -1.0], [-1.46, 0.36, -1.0], 42, 42, 0.002, e);
  }
}

/** One leg of a run: where the foot is at phase `a`. */
function step(a: number, z: number): { at: V3; toe: number } { const u = ((a / (2 * P)) % 1 + 1) % 1; if (u < 0.42) { const k = u / 0.42; return { at: [-0.3 + 0.66 * k, 0, z], toe: 0.7 * Math.max(0, k - 0.6) }; } const k = (u - 0.42) / 0.58; return { at: [0.36 - 0.66 * k, 0.34 * Math.sin(P * k ** 0.8), z], toe: 1.1 * Math.sin(P * Math.min(1, k * 1.1)) }; }

function act(R: Rig, t: number) {
  const { id, from, k } = shotAt(t), s = t - from, H = R.hall, x = X(t), C = R.cock;
  for (const o of [R.bed, R.motor, C.root, R.rider.root, R.cockShade, R.riderShade, R.monitor.root, R.stool, R.chair, R.payong, R.stick, R.phone, R.plug, R.plug2, R.cord, R.cord2, R.rain, R.suds, R.basin.root, R.bottle, R.oldOil.root, R.newOil.root, R.rag, R.timba, R.motorShade]) o.visible = false;
  for (const w of R.wheels) w.rotation.z = 0; R.plaster.visible = WHERE[id] !== "street" && id !== "sunset"; if (WHERE[id] === "xray") { R.xray.set(t); return; } R.lamp.begin(); R.smoke.begin(); R.warm.intensity = 0; R.rim.intensity = 0; H.near.visible = true; H.nearMirror.visible = true; C.root.scale.setScalar(COCK); R.doc.set(1, 0);
  const light = (at: V3, from2: V3, span: number, i: number, c: number, amb: number, sky = 0xf2fff8, env = 0.4) => { aim(R.key, at, from2, span); R.key.intensity = i; R.key.color.set(c); R.hemi.intensity = amb; R.hemi.color.set(sky); R.fore.environmentIntensity = env; R.fore.environment = WHERE[id] === "street" ? R.townEnv : R.studioEnv; R.fore.environmentRotation = new Euler(0, 1.2, 0); };
  /** The motorcycle: on its stretcher at `bx`, or on its wheels. `life` lights its headlamp. */
  const patient = (bx: number, life: number, shake = 0) => { R.bed.visible = true; R.bed.position.set(bx, 0.004 * shake * Math.abs(wave(t, 31)), 0.004 * shake * wave(t, 23)); R.stretcher.roll(-bx); motorAt([bx, DECK + R.bed.position.y, R.bed.position.z], 0, life); R.turn.rotation.x = 0.012 * shake * wave(t, 19); };
  const motorAt = (at: V3, turn: number, life: number, glow = 0.34) => { R.motor.visible = true; R.motor.position.set(...at); R.motor.rotation.set(0, turn, 0); R.turn.rotation.set(0, 0, 0); R.turn.position.y = 0; const c = Math.cos(turn), n = Math.sin(turn), p: V3 = [at[0] + (LAMP[0] + 0.07) * c + LAMP[2] * n, at[1] + LAMP[1], at[2] - (LAMP[0] + 0.07) * n + LAMP[2] * c]; if (life > 0.01) { R.lamp.put(p, glow, 0xffe2a8, 0.75 * life); R.lamp.put(p, glow * 0.45, 0xfff6dc, 0.9 * life); } };
  const shadeAt = (o: Object3D, a: number, z: number) => { o.visible = true; o.position.x = a; o.position.z = z; };
  /** A point given the way a pose is (the rider's own metres), in the room. */
  const near = (at: V3, turn: number, p: V3): V3 => [at[0] + p[0] * Math.cos(turn) + p[2] * Math.sin(turn), at[1] + p[1], at[2] - p[0] * Math.sin(turn) + p[2] * Math.cos(turn)];
  const put = (o: Object3D, at: V3, rot: V3 = [0, 0, 0]) => { o.visible = true; o.position.set(...at); o.rotation.set(...rot); };
  const hall = (at: V3) => light(at, [1.2, 5.2, 2.2], 1.9, 2.1, 0xf6fff4, 1.05);
  switch (id) {
    case "run": case "side": {
      hall([x, 0.7, 0.3]); if (id === "side") { H.near.visible = false; H.nearMirror.visible = false; } patient(x, 0.5 + 0.3 * wave(t, 21) * wave(t, 5.3), 1); R.drip.set(0.32, (t * 1.6) % 1, 0.13 * wave(t, 6.1)); H.open(0);
      const a = t * 10.4, l = step(a, 0.1), r = step(a + P, -0.1); stand(R.rider, [x - 0.12, 0, 0.82], 0, { hip: [0, 0.845 + 0.028 * Math.abs(wave(t, 10.4, 0.6)), 0], lean: 0.26, nod: 0.02, turn: -0.75 + 0.5 * ramp(t, 1.0, 1.4) * (1 - ramp(t, 1.7, 2.0)), footL: l.at, footR: r.at, toeL: l.toe, toeR: r.toe, handR: [-0.3, 1.16, -0.4], handL: [-0.24 + 0.24 * wave(t, 10.4, 0.4), 1.08 + 0.1 * wave(t, 10.4, 0.4), 0.27], grip: 0.8 }); shadeAt(R.riderShade, x - 0.05, 0.82); break; }
    case "drip": { hall([x, 1.3, 0]); patient(x, 0.35, 0.4); const u = t < AT.drop ? clamp((t - from) / (AT.drop - from)) * 0.6 : 0.6 + clamp((t - AT.drop) / 0.35) * 0.4; R.drip.set(mix(0.07, 0.0, ramp(t, 4.7, 5.6)), t > AT.drop + 0.35 ? -1 : u, 0.05 * wave(t, 5)); H.open(0); break; }
    case "doors": { light([-13, 0.4, 0], [-1.4, 4.4, 2.0], 1.6, 2.0, 0xf2fff8, 0.8); H.open(land(s, 0, 0.55)); const u = clamp(s / 1.0), a = -HALF - 0.55 + 1.55 * u; C.pose({ at: [a, 0, 0], turn: P, run: 0.62 * (1 - ramp(u, 0.86, 1)), cycle: s * 13, pitch: 0.02 }); shadeAt(R.cockShade, a, 0); R.rim.intensity = 2.4; aim(R.rim, [a, 0.5, 0], [-3, 2, 0], 1); R.doc.set(0, 0); break; }
    case "wipe": case "bath": {
      light([0, 0.8, 0], [-3, 6, 4.4], 2.2, 2.6, 0xfff0d2, 0.9, 0xe6f2ff, 0.75); motorAt([0, 0, 0], 0, 0); const wash = id === "bath", at: V3 = wash ? [0.3, 0, -0.62] : [0.16, 0, -0.62], T = P / 2 - (wash ? -0.25 : 0.3), u = t * (wash ? 11 : 15), hand: V3 = wash ? [-0.5, 0.99 + 0.02 * wave(u, 1, 1), 0.02 + 0.13 * wave(u, 1)] : [-0.47, 1.04, -0.04 + 0.12 * wave(u, 1)];
      stand(R.rider, at, T, { hip: [0.02, 0.88, 0], lean: 0.2 + 0.02 * wave(u, 1), nod: 0.24 + 0.05 * wave(t, 6), turn: 0.18 * wave(t, 3), handR: hand, handL: wash ? [-0.42, 1.0, 0.36] : [-0.4, 1.06, 0.34], grip: 0.5 }); shadeAt(R.riderShade, at[0], at[2]); const h = near(at, T, hand);
      put(R.rag, [h[0], h[1] - 0.045, h[2] + 0.06], [-P / 2 + 0.25, 0, 0.4 + 0.1 * wave(u, 1)]); if (wash) { R.suds.visible = true; put(R.timba, [-0.62, 0, 0.62]); } break; }
    case "ask": case "kailan": { light([-12.6, 0.5, 0], [2.2, 3.4, 2.6], 1.2, 2.3, 0xfffaf0, 0.75); R.rim.intensity = 1.5; aim(R.rim, [-12.6, 0.5, 0], [-3, 2, -1.4], 1); H.open(0); const v = lvl(id === "ask" ? "d1" : "d2", t); C.pose({ at: [-12.6, 0, 0], turn: P + 0.25 - 0.1 * (id === "kailan" ? k : 0), pitch: 0.1 - 0.17 * v + 0.03 * wave(t, 1.7) - (id === "kailan" ? 0.05 : 0), squash: 0.08 * v, roll: 0.02 * wave(t, 1.3) }); shadeAt(R.cockShade, -12.6, 0); R.doc.set(id === "ask" ? ramp(s, 0.0, 0.32) : 1, 0); break; }
    case "opo": { H.near.visible = false; H.nearMirror.visible = false; hall([-11.6, 0.8, 0]); H.open(0); const v = lvl("r1", t); stand(R.rider, [-11.22, 0, 0], 0, { hip: [0.1, 0.88, 0], lean: 0.3 + 0.05 * v, nod: 0.5 - 0.22 * v + 0.04 * wave(t, 7), handL: [-0.3, 1.13 + 0.03 * v, 0.045], handR: [-0.3, 1.11 + 0.03 * v, -0.045], grip: 0.9, footL: [-0.02, 0, 0.12], footR: [0.14, 0, -0.12] }); shadeAt(R.riderShade, -11.2, 0); C.pose({ at: [-12.02, 0, 0], turn: P, pitch: -0.32 + 0.02 * wave(t, 2) }); shadeAt(R.cockShade, -12.02, 0); break; }
    case "zoom": { light([-11.2, 1.4, 0], [-2.6, 2.6, 2.4], 1.3, 2.2, 0xfffaf0, 0.7); R.rim.intensity = 1.6; aim(R.rim, [-11.2, 1.5, 0], [3, 2, -2], 1); H.open(0); const v = lvl("ganun", t), aw = ramp(t, AT.away, AT.away + 0.7), back = ramp(t, CUTS.rain - 1.25, CUTS.rain - 0.9); stand(R.rider, [-11.22, 0, 0], 0, { lean: 0.04, nod: 0.06 + 0.16 * aw + 0.1 * v, turn: 0.35 - 1.15 * aw + 0.55 * back, handL: [-0.25, 1.1, 0.05], handR: [-0.25, 1.08, -0.05], grip: 0.9 }); break; }
    case "rain": { light([0, 0.8, 0], [-3, 7, 3.4], 2.2, 0.9, 0xcfe0ee, 1.0, 0xcfe0f2, 0.75); motorAt([0.02, 0, 0], 0, 0.75, 0.4); R.payong.visible = true; R.payong.position.set(-0.1, 1.72, 0.0); R.payong.rotation.set(0.1 + 0.02 * wave(t, 2), 0.3, 0.06); stand(R.rider, [0.2, 0, -0.62], P / 2 - 0.35, { nod: 0.28, turn: 0.25, lean: 0.05, handR: [-0.42, 1.17, -0.02], handL: [-0.12, 0.88, 0.26], grip: 1.1 }); shadeAt(R.riderShade, 0.2, -0.62); break; }
    case "fish": { light([-0.9, 0.9, 0], [-2.4, 3.8, 3.4], 1.8, 2.3, 0xffcf98, 0.85, 0xffe2c0, 0.6); const near = 0.05 * wave(s, 5.4) * ramp(s, 0.2, 0.6); motorAt([0.12, 0, 0], 0, 0.8, 0.3); stand(R.rider, [-1.42, 0, 0.02], P, { lean: 0.1, nod: 0.3, handR: [-0.56 - near, 0.99, -0.02], handL: [-0.26, 1.0, 0.2], hip: [0.02, 0.87, 0], footL: [-0.1, 0, 0.13], footR: [0.14, 0, -0.12], grip: 1.2 }); R.stick.visible = true; R.stick.position.set(-0.74 + near, 0.98, 0.03); R.stick.rotation.set(0, P, 0.1); shadeAt(R.riderShade, -1.42, 0); break; }
    case "sunset": { light([0, 0.7, 0], [-7, 1.9, 0.2], 2.2, 3.2, 0xffa050, 0.55, 0xd58aa0, 0.3); R.floor.visible = true; motorAt([0.0, 0, 0.42], 0, 0.6, 0.4); R.chair.visible = true; R.chair.position.set(0.1, 0, -0.36); R.chair.rotation.set(0, -P / 2, 0); stand(R.rider, [0.12, 0, -0.36], 0, { hip: [0, 0.56, 0], lean: 0.02, nod: 0.04, turn: 0.4 * ramp(s, 0.4, 1.6), handL: [0.16, 0.98, 0.62], handR: [-0.3, 0.62, -0.16], footL: [-0.5, 0, 0.14], footR: [-0.46, 0, -0.14], grip: 0.4 }); break; }
    case "exit": { const o = OUT(t), g = o - 1.55 - 0.1 * s; hall([o - 0.4, 0.7, 0]); H.open(0); motorAt([o, 0, 0], P, 1, 0.42); for (const w of R.wheels) w.rotation.z = (o + 8) / 0.295; shadeAt(R.motorShade, o, 0); R.turn.rotation.x = 0.03 * wave(t, 2.6); R.turn.position.y = 0.004 * wave(t, 37); ride(R.rider, { spec: TMX, root: R.motor } as never, { turn: 0.12 * wave(t, 2.4), nod: -0.02 }); C.pose({ at: [g, 0, 0.5], turn: P, run: 0.9, cycle: s * 15, pitch: 0.06 }); shadeAt(R.cockShade, g, 0.5); for (let i = 0; i < 9; i++) { const u = (t * 1.5 + i / 9) % 1; R.smoke.put([o - 0.85 - 1.0 * u, 0.32 + 0.25 * u, 0.16 + 0.1 * Math.sin(i * 2)], 0.08 + 0.36 * u, 0xe8ecec, 0.16 * (1 - u)); } break; }
    case "gate": case "zoom2": case "stare": {
      light([11.6, 0.8, 0], [2.8, 3.4, 3.0], 1.7, 2.4, 0xfff6e6, 0.85); R.rim.intensity = 1.2; aim(R.rim, [11.6, 0.8, 0], [3, 2, -2], 2); H.open(0); if (id === "stare") { H.near.visible = false; H.nearMirror.visible = false; } motorAt([11.2, 0, -0.3], P, id === "stare" ? 0 : 0.9, 0.36); shadeAt(R.motorShade, 11.2, -0.3); R.turn.rotation.x = 0.006 * wave(t, 41); const v = lvl("d11", t), w = lvl("r12", t), aw = ramp(t, AT.sting2[2] + 0.1, AT.sting2[2] + 0.55) * (1 - ramp(t, CUTS.stare - 1.0, CUTS.stare - 0.75)), slow = id === "stare" ? ramp(s, 0.25, 0.75) : 0;
      ride(R.rider, { spec: TMX, root: R.motor } as never, { footR: [0.05, 0, -0.34], nod: 0.06 + 0.12 * aw + 0.1 * w + 0.22 * slow, turn: -0.3 + 0.9 * aw - 0.25 * slow });
      const eye = id === "stare" ? ramp(s, 0.15, 0.35) : 0; const gx = id === "stare" ? 12.16 : 12.34; C.pose({ at: [gx, 0, 0.4], turn: mix(id === "gate" ? 0.75 : 0.35, 1.45, eye), pitch: (id === "gate" ? 0.06 : -0.12 + 0.12 * eye) - 0.16 * v, squash: 0.08 * v, roll: 0.02 * wave(t, 1.3) + (id === "gate" ? 0.13 * ramp(t, VOICE.find((x) => x.id === "d11")!.at + 1.1, VOICE.find((x) => x.id === "d11")!.at + 1.4) : 0) }); shadeAt(R.cockShade, gx, 0.4); break; }
    default: { // the ward. Until the operation she is on the bed; after it, on the floor.
      const op = t >= CUTS.op1, dead = t - AT.flat, plugged = t >= CUTS.plug - 1.2; light([-0.7, 0.8, 0.3], [-1.2, 5.0, 3.0], 2.0, 2.0, 0xf6fff4, 1.0);
      if (!op) { patient(BX, 0.3 + 0.12 * wave(t, 6.8)); R.drip.set(0, -1); } else { const on = t >= CUTS.start ? (t < AT.crank ? 0 : t < AT.crank + 0.5 ? 0.5 + 0.5 * Math.sign(wave(t, 47)) : 1) : 0, sh = t >= AT.crank ? 1 : 0; motorAt([BX, 0.003 * sh * Math.abs(wave(t, 53)), 0], 0, on, 0.5); R.turn.rotation.x = 0.008 * sh * wave(t, 44); shadeAt(R.motorShade, BX, 0); }
      R.monitor.root.visible = true; R.monitor.root.position.set(-1.35, 0, -0.85); R.monitor.root.rotation.y = 0.12; const f = clamp((t - AT.fill[0]) / (AT.fill[1] - AT.fill[0])), fe = f * f * (3 - 2 * f); R.monitor.draw(t, op ? dead : -1, Math.round(mix(38, 72, fe)), Math.round(100 * fe));
      const stool = (scale = 1.28) => { R.stool.visible = true; R.stool.position.set(-0.85, 0, 0.72); R.stool.rotation.y = -0.4; C.root.scale.setScalar(scale); };
      if (id === "stick" || id === "kape" || id === "dapat" || id === "focus") {
        stool(); const v = lvl(id === "stick" ? "d3" : id === "dapat" ? "d4" : id === "focus" ? "d7" : "d1", t), d4 = VOICE.find((x) => x.id === "d4")!.at, half = ramp(t, d4 + 1.35, d4 + 1.6); C.pose({ at: [-0.85, 0.44, 0.72], turn: id === "kape" ? 0.45 : id === "dapat" ? mix(0.55, 0.98, half) : 0.97, pitch: (id === "kape" ? -0.1 : 0.05) - 0.17 * v, squash: 0.08 * v, roll: id === "dapat" ? 0.1 * half : id === "focus" ? 0.04 : 0 }); R.doc.set(1, id === "stick" ? land(s, 0.05, 0.4) : id === "focus" ? 0 : 1); R.rim.intensity = 1.2; aim(R.rim, [-0.8, 0.9, 0.7], [2, 2, -2], 1);
      }
      if (id === "kape" || id === "ex") { const v = lvl(id === "kape" ? "r3" : "r4", t), inn = ramp(s, 0.0, 0.4), sniff = id === "kape" ? 0.03 * wave(t, 17) * (1 - ramp(s, 0.35, 0.5)) : 0; stand(R.rider, [-1.72, 0, 0.72], P, id === "kape" ? { hip: [0.06, 0.88, 0], lean: 0.1 + 0.42 * inn, nod: 0.1 + 0.2 * inn + sniff - 0.16 * v, turn: -0.15, handL: [-0.06, 0.84, 0.28], handR: [-0.2, 0.9, -0.24] } : { lean: 0.02, nod: 0.12 - 0.3 * ramp(s, 0, 0.9) + 0.06 * v, turn: 0.1 + 0.25 * ramp(s, 0, 1.0), handR: [-0.24, 1.22, -0.02], handL: [-0.06, 0.86, 0.28], grip: 0.6 }); shadeAt(R.riderShade, -1.7, 0.72); if (id === "ex") { stool(); C.root.visible = false; R.stool.visible = false; light([-1.5, 1.4, 0.7], [1.6, 2.0, 2.4], 1.2, 2.5, 0xffc98a, 0.75, 0xffd8e0, 0.4); } }
      if (id === "hope" || id === "yun") { const v = lvl(id === "hope" ? "r5" : "r6", t), d = lvl("d8", t), up = id === "yun" ? land(s, 0.1, 0.4) : 0; stand(R.rider, [-0.92, 0, 0.1], P, { hip: [0.05, 0.89, 0], lean: 0.2 - 0.16 * up, nod: 0.34 - 0.42 * up - 0.14 * v, turn: id === "yun" ? -0.55 * up : -0.35 * ramp(s, 0.2, 0.6) + 0.1 * wave(t, 3) * v, handL: [-0.68, 1.3, 0.13], handR: [-0.68, 1.34, -0.13], grip: 0.35 }); shadeAt(R.riderShade, -0.92, 0.1); if (id === "hope") { stool(); R.stool.position.set(-0.12, 0, 1.0); C.pose({ at: [-0.12, 0.44, 1.0], turn: 0.4, pitch: -0.14 - 0.16 * d, squash: 0.08 * d, roll: 0.02 * wave(t, 1.6) }); } }
      if (id === "op1" || id === "op2") { stool(); const v = lvl(id === "op1" ? "d9" : "d10", t); C.pose({ at: [-0.85, 0.44, 0.72], turn: id === "op1" ? 1.1 : 0.75, pitch: 0.1 - 0.22 * v, squash: 0.1 * v }); R.doc.set(0, 0); R.rim.intensity = 1.8; aim(R.rim, [-0.8, 0.9, 0.7], [2, 2, -2], 1); }
      const FRONT: V3 = [-1.2, 0, 0.5];
      if (id === "nurse1" || id === "nurse2") { const v = lvl(id === "nurse1" ? "r7" : "r8", t), th = 0.2 * land(s, 0, 0.32), one = id === "nurse1"; stand(R.rider, FRONT, P / 2, { lean: 0.1 + 0.5 * th, nod: 0.05 - 0.14 * v, handL: one ? [-0.36 - th, 1.1, 0.215] : [-0.38 - th, 1.12, 0.06], handR: one ? [-0.36 - th, 1.1, -0.215] : [-0.38 - th, 1.2, -0.06], grip: one ? 0.8 : 0.95, footL: [-0.12, 0, 0.12] }); shadeAt(R.riderShade, -1.2, 0.5); if (one) { put(R.basin.root, near(FRONT, P / 2, [-0.42 - th, 1.08, 0]), [0.75, 0, 0]); R.basin.fill(0); } else { put(R.bottle, near(FRONT, P / 2, [-0.41 - th, 1.05, 0]), [0.06, 0.12, 0.05]); R.bottle.scale.setScalar(1.25); } }
      if (id === "drain") { const inn = land(s, 0, 0.3); put(R.basin.root, [mix(-0.5, BX + 0.05, inn), 0, 0.05]); R.basin.fill(0.12 + 0.8 * ramp(s, 0.4, 1.6)); R.oldOil.set([BX + 0.05, 0.27, 0.05], [BX + 0.05, 0.03, 0.05], 0, clamp((s - 0.3) / 0.12), t); if (s < 0.3) R.basin.fill(0); }
      if (id === "pour") { const n: V3 = [BX + FILLER[0], FILLER[1], FILLER[2]], tip: V3 = [n[0] + 0.035, n[1] + 0.17, n[2] + 0.05]; const ang = mix(1.2, 2.05, ramp(s, 0, 0.25)); R.bottle.scale.setScalar(1.15); const L = 0.25 * 1.15; put(R.bottle, [tip[0] + L * Math.sin(ang), tip[1] - L * Math.cos(ang), tip[2] + 0.01], [0, 0, ang]); R.newOil.set(tip, n, 0, clamp((s - 0.18) / 0.12), t); const H2: V3 = [R.bottle.position.x - 0.06, R.bottle.position.y - 0.02, R.bottle.position.z + 0.03], at: V3 = [1.2, 0, 0.72], tn = 0.18; const c = Math.cos(tn), z = Math.sin(tn), dx = H2[0] - at[0], dz = H2[2] - at[2]; stand(R.rider, at, tn, { hip: [0.05, 0.5, 0], lean: 0.35, nod: 0.35, handL: [dx * c - dz * z, H2[1], dx * z + dz * c], handR: [-0.2, 0.55, -0.2], footL: [-0.12, 0, 0.14], footR: [0.24, 0.02, -0.12], toeR: 1.1, grip: 1 }); shadeAt(R.riderShade, 1.2, 0.72); }
      if (id === "cheer") { const u = ramp(s, 0, 0.18), fr = ramp(t, AT.flat + 0.12, AT.flat + 0.45), j = (1 - fr) * Math.abs(wave(s, 11)); stand(R.rider, FRONT, P / 2, { hip: [0, 0.88 + 0.03 * j, 0], lean: -0.04, nod: -0.12 + 0.2 * fr, turn: 0.55 * fr, handL: [-0.08, mix(1.1, 1.94, u) + 0.05 * j - 0.18 * fr, 0.32], handR: [-0.08, mix(1.1, 1.94, u) + 0.05 * j - 0.18 * fr, -0.32], grip: 1.2 }); shadeAt(R.riderShade, -1.2, 0.5); }
      if (id === "hala") { const v = lvl("r9", t), u = ramp(s, 0, 0.12); stand(R.rider, FRONT, P / 2, { lean: 0.06, nod: 0.02 - 0.12 * v, turn: 0.42 * wave(t, 13), handL: [-0.03, mix(1.2, 1.63, u), 0.2], handR: [-0.03, mix(1.2, 1.63, u), -0.2], grip: 0.15 }); shadeAt(R.riderShade, -1.2, 0.5); }
      if (id === "sorry") { const v = lvl("r10", t), at: V3 = [-1.3, 0, 0.5], ph: V3 = [-0.36, 1.2, 0.12]; stand(R.rider, at, P / 2 - 0.15, { lean: 0.05, nod: 0.24 - 0.12 * v + 0.05 * wave(t, 5), turn: 0.25 * wave(t, 2.1), handL: ph, handR: [0.02 + 0.03 * wave(t, 17), 1.66, -0.17 + 0.02 * wave(t, 17, 1)], grip: 0.5 }); put(R.phone, near(at, P / 2 - 0.15, [-0.42, 1.26, 0.1]), [-0.12, 0.1, 0.06]); R.phone.scale.setScalar(0.85); shadeAt(R.riderShade, -1.3, 0.5); }
      if (id === "start") { const u = ramp(t, AT.crank + 0.55, AT.crank + 0.85), j = u * Math.abs(wave(t, 10)); stand(R.rider, [0.42, 0, -0.72], P / 2 - 0.3, { hip: [0, 0.88 + 0.04 * j, 0], lean: 0.12 - 0.14 * u, nod: 0.3 - 0.36 * u, handL: [mix(-0.35, -0.06, u), mix(1.0, 1.93, u) + 0.04 * j, 0.33], handR: [mix(-0.35, -0.06, u), mix(1.0, 1.93, u) + 0.04 * j, -0.33], grip: 1.1 }); shadeAt(R.riderShade, 0.42, -0.72); }
      if (plugged && id === "plug") { R.cord.visible = R.cord2.visible = R.phone.visible = R.plug.visible = R.plug2.visible = true; R.plug.position.set(-1.52, 0.03, -0.5); R.plug.rotation.set(0.1, -0.9, 0.2); R.plug2.position.set(OUTLET[0], OUTLET[1], OUTLET[2] + 0.02); R.plug2.rotation.set(0, 0, 0); R.phone.scale.setScalar(1.5); R.phone.position.set(-1.8, 0.125, -1.2); R.phone.rotation.set(-0.25, 0.25, 0); const lk = ramp(t, AT.look, AT.look + 0.22); C.root.scale.setScalar(1.3); C.pose({ at: [mix(-1.22, -1.32, lk), 0, -0.72], turn: mix(0.12, 1.25, lk), pitch: mix(0.12 + 0.12 * Math.max(0, wave(t, 11)) * (1 - ramp(t, AT.look - 0.3, AT.look - 0.1)), -0.03, lk), roll: 0.1 * lk }); shadeAt(R.cockShade, -1.22, -0.72); }
    }
  }
  R.stretcher.root.visible = true; R.kumot.visible = true;
}

const m4 = new Matrix4();
function draw(R: Rig, r: WebGLRenderer, back: HTMLCanvasElement, glow: HTMLCanvasElement, t: number) {
  const { id } = shotAt(t), pl = WHERE[id], c = camera(t), cam = R.cam; act(R, t);
  cam.fov = c.fov; cam.position.set(...c.pos); cam.lookAt(...c.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  if (id === "rain") { const q = rnd(5); R.rain.visible = true; for (let i = 0; i < 700; i++) { const x = -2.6 + q() * 4.6, z = -2.2 + q() * 4.6, v = 1.5 + 0.5 * q(), y = 3.1 - ((t * v + q() * 3.1) % 3.1), dry = Math.hypot(x + 0.1, z) < 0.6 && y < 1.75; m4.makeScale(1, 0.7 + q() * 0.8, 1); m4.setPosition(x, dry ? -9 : y, z); R.rain.setMatrixAt(i, m4); } R.rain.instanceMatrix.needsUpdate = true; }
  R.scenes.street.backgroundIntensity = id === "rain" ? 0.42 : 0.85; R.sunB.intensity = id === "rain" ? 0.25 : 1.9; R.sunB.color.set(id === "rain" ? 0xbfd0e0 : 0xffc890); R.scenes.street.environmentIntensity = id === "rain" ? 0.42 : 0.6; R.scenes.street.backgroundRotation.y = 1.2; R.kariton.visible = id === "fish"; R.kariton.position.set(-1.25, 0, -2.1);
  r.setClearColor(0xdfe9e4, 1); r.shadowMap.autoUpdate = true; const st = pl === "street"; R.sunB.castShadow = st; r.render(R.scenes[pl], cam); const g = back.getContext("2d")!; g.drawImage(r.domElement, 0, 0, back.width, back.height);
  r.setClearColor(0, 0); if (pl === "xray") r.clear(); else r.render(R.fore, cam); const b = glow.getContext("2d")!; b.drawImage(back, 0, 0, glow.width, glow.height); b.drawImage(r.domElement, 0, 0, glow.width, glow.height);
}

/** Film grain: a few noise tiles, a different one each frame. */
let tiles: string[] | undefined;
const grain = (i: number) => { tiles ??= [1, 2, 3, 4, 5].map((s) => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!, d = g.createImageData(256, 256), q = rnd(s * 77); for (let k = 0; k < d.data.length; k += 4) { const v = 128 + (q() + q() - 1) * 120; d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = 255; } g.putImageData(d, 0, 0); return c.toDataURL(); }); return tiles[i % 5]; };

export function Reel({ step: every = 1, at, sound = false }: { step?: number; at?: number[]; sound?: boolean }) {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig(), t = at ? at[Math.min(at.length - 1, frame)] : (frame * every) / FPS;
  const front = useRef<HTMLCanvasElement>(null), back = useRef<HTMLCanvasElement>(null), glow = useRef<HTMLCanvasElement>(null), state = useRef<{ r: WebGLRenderer; rig: Rig } | null>(null);
  const [assets, setAssets] = useState<Loaded | null>(null), [handle] = useState(() => delayRender("models", { timeoutInMilliseconds: 120000 }));
  useEffect(() => { load().then(setAssets); }, []);
  useLayoutEffect(() => {
    if (!assets) return;
    if (!state.current) { const r = new WebGLRenderer({ canvas: front.current!, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(Math.round(width * SS), Math.round(height * SS), false); r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.0; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; state.current = { r, rig: build(r, assets, width, height) }; }
    draw(state.current.rig, state.current.r, back.current!, glow.current!, t); continueRender(handle);
  }, [assets, t, width, height, handle]);
  const { id, from } = shotAt(t), dream = DREAM.has(id), [bx, by] = SOFT[id], white = id === "rain" ? 1 - ramp(t, from, from + 0.35) : DAY.has(id) ? 0.4 * (1 - ramp(t, from, from + 0.25)) : dream ? 0.55 * (1 - ramp(t, from, from + 0.3)) : 0, grade = dream ? "saturate(1.12) contrast(.94) brightness(1.06) sepia(.12)" : DAY.has(id) ? "saturate(1.08) contrast(1.02) brightness(1.03)" : "saturate(.95) contrast(1.06)";
  return (
    <AbsoluteFill style={{ background: "#101512" }}>
      <AbsoluteFill style={{ filter: grade }}>
        <svg width="0" height="0" style={{ position: "absolute" }}><filter id="soft" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={`${bx} ${by}`} edgeMode="duplicate" /></filter></svg>
        <canvas ref={back} width={Math.round(width * 0.75)} height={Math.round(height * 0.75)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", filter: "url(#soft)" }} />
        <canvas ref={front} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
        <canvas ref={glow} width={216} height={384} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", filter: `blur(${dream ? 34 : 24}px) brightness(${dream ? 0.8 : 0.55})`, mixBlendMode: "screen", opacity: dream ? 0.55 : 0.32 }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: dream ? "radial-gradient(ellipse 75% 62% at 50% 48%, rgba(255,250,235,0) 55%, rgba(255,246,226,.6) 115%)" : "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 55%, rgba(4,10,8,.55) 120%)" }} />
      {white > 0.01 && <AbsoluteFill style={{ background: "#fffdf4", opacity: white }} />}
      <AbsoluteFill style={{ backgroundImage: `url(${grain(frame)})`, backgroundSize: 384, backgroundPosition: `${(frame * 137) % 384}px ${(frame * 89) % 384}px`, mixBlendMode: "overlay", opacity: 0.13 }} />
      {id === "drip" && t > AT.title && <Title t={t - AT.title} />}
      <Captions t={t} title={id === "drip" && t > AT.title} />
      {sound && <Audio src={staticFile("out/mix.wav")} />}
    </AbsoluteFill>
  );
}

function Title({ t }: { t: number }) {
  const k = ramp(t, 0, 0.35), z = 1.18 - 0.18 * k + 0.025 * t;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 880, textAlign: "center", opacity: k, transform: `scale(${z})` }}>
      <div style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 700, fontStyle: "italic", fontSize: 176, lineHeight: 0.92, letterSpacing: "-0.02em", backgroundImage: "linear-gradient(180deg, #fff6cf 8%, #f3c95a 46%, #a8691a 60%, #ffe9a6 88%)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 6px 4px rgba(30,8,0,.75)) drop-shadow(0 0 34px rgba(255,190,80,.45))", padding: "0 30px 26px" }}>Huling<br />Patak</div>
    </div>
  );
}

/** What is being said, set like a film's subtitles. *Starred* words are yellow. */
function Captions({ t, title }: { t: number; title: boolean }) {
  const c = CAPTIONS.find((x) => t >= x.from && t < x.to); if (!c) return null; const shout = c.text.startsWith("Hala");
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: title ? 1330 : 1400, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: shout ? 128 : 70, lineHeight: 1.12, textWrap: "balance", color: "#fff", textShadow: "0 0 5px rgba(0,0,0,.95), 0 3px 10px rgba(0,0,0,.9), 0 0 34px rgba(0,0,0,.65)", transform: shout ? `translate(${6 * wave(t, 61)}px, ${5 * wave(t, 73)}px)` : undefined }}>
      {c.text.split(/(\*[^*]+\*)/).map((s, i) => (s.startsWith("*") ? <span key={i} style={{ color: "#ffd84a" }}>{s.slice(1, -1)}</span> : s))}
    </div>
  );
}
export type { Pose }; void CUTS;
