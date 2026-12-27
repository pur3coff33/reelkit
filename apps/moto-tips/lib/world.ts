// What every film in this folder stands on: the street and the studio, two scooters, two riders, the rooster, fire and smoke,
// and one renderer. A film (films/<id>/scene.ts) adds its own props and says, shot by shot, where the camera is and what moves.
// Models come from the gasoline short (its assets folder is this app's public folder).
import {
  type BufferAttribute, type Camera, Color, CylinderGeometry, type DataTexture, DirectionalLight, EquirectangularReflectionMapping, Euler, Group, HemisphereLight, Mesh, MeshStandardMaterial, type Object3D,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Scene, ShadowMaterial, SphereGeometry, type Texture, TextureLoader, TorusGeometry, Vector3, type WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import { staticFile } from "remotion";
import { loadNunito } from "../../../src/kit/remotion/base";
import { type Pose, Rider } from "../../moto-gas/rider";
import { brighten, Rooster } from "../../moto-gas/rooster";
import { LOOP, makeRoad, makeStreet } from "../../moto-gas/street";
import { clamp, gritTex, mix, mix3, Puffs, ramp, rnd, std, type V3, wave } from "../../moto-gas/util";
import type { BikeModule, Model } from "./bikes/types";
import { type Animal, type AnimalName, ANIMALS, makeAnimal } from "./animals";
import { loadPlaces, makePlaces, type Place, type PlacePics } from "./places";

export type Loaded = { town: DataTexture; studio: DataTexture; asphalt: Texture; asphaltN: Texture; denim: Texture; scooter: Object3D; rider: Object3D; helmet: Object3D; rooster: Object3D; moving: Object3D; still: Object3D; bikes: Record<string, Object3D | undefined>; places: PlacePics; animals: Partial<Record<AnimalName, Object3D>> };
export async function load(bikes: Record<string, BikeModule> = {}, places: Place[] = [], animals: AnimalName[] = []): Promise<Loaded> {
  const gltf = new GLTFLoader(), hdr = new HDRLoader(), tex = new TextureLoader(), f = (n: string) => staticFile(`assets/${n}`);
  const [town, studio, asphalt, asphaltN, denim, ...g] = await Promise.all([hdr.loadAsync(f("pretville_street.hdr")), hdr.loadAsync(f("photo_studio_01.hdr")), tex.loadAsync(f("asphalt_02_Diffuse.jpg")), tex.loadAsync(f("asphalt_02_nor_gl.jpg")), tex.loadAsync(f("denim_fabric_nor_gl.jpg")), ...["scooter", "rider", "helmet", "rooster", "engine_moving", "engine_static"].map((n) => gltf.loadAsync(f(`${n}.glb`)))] as const) as [DataTexture, DataTexture, Texture, Texture, Texture, ...{ scene: Object3D }[]];
  await loadNunito(); await document.fonts.load("900 40px 'Arial Black'");
  const [scooter, rider, helmet, rooster, moving, still] = g.map((x) => x.scene), own = Object.fromEntries(await Promise.all(Object.entries(bikes).map(async ([k, b]) => [k, b.file ? (await gltf.loadAsync(f(`bikes/${b.file}`))).scene : undefined] as const)));
  return { town, studio, asphalt, asphaltN, denim, scooter, rider, helmet, rooster, moving, still, bikes: own, places: await loadPlaces(places), animals: Object.fromEntries(await Promise.all(animals.map(async (n) => [n, (await gltf.loadAsync(f(`animals/${ANIMALS[n].file}`))).scene]))) };
}

// ---- wheels the scan can't turn ----
export const WHEEL_R = 0.222;
class Wheel {
  root = new Group(); private spin = new Group(); private tyre: Mesh; private base: Float32Array; private last = -1;
  constructor() {
    const rubber = new MeshStandardMaterial({ color: 0x1c1d1f, roughness: 0.82, bumpMap: gritTex(), bumpScale: 1 }), alloy = std(0x2b2d31, 0.38, 0.8), lip = std(0xb9bdc4, 0.22, 1);
    const add = (geo: Mesh["geometry"], m: MeshStandardMaterial, z = 0, turn = false) => { const x = new Mesh(geo, m); if (turn) x.rotation.x = Math.PI / 2; x.position.z = z; x.castShadow = x.receiveShadow = true; this.spin.add(x); return x; };
    this.tyre = new Mesh(new TorusGeometry(WHEEL_R - 0.046, 0.046, 24, 96), rubber); this.tyre.geometry.scale(1, 1, 1.12); this.tyre.castShadow = this.tyre.receiveShadow = true; this.base = Float32Array.from(this.tyre.geometry.attributes.position.array);
    for (const s of [1, -1]) { const l = add(new TorusGeometry(0.137, 0.006, 10, 64), lip, s * 0.043); l.scale.z = 0.8; }
    add(new CylinderGeometry(0.139, 0.139, 0.08, 64, 1, true), alloy, 0, true); add(new CylinderGeometry(0.034, 0.034, 0.1, 32), alloy, 0, true); add(new CylinderGeometry(0.016, 0.016, 0.11, 6), lip, 0, true);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, s = add(new CylinderGeometry(0.0065, 0.009, 0.11, 8), alloy, i % 2 ? 0.012 : -0.012); s.position.x = Math.cos(a) * 0.084; s.position.y = Math.sin(a) * 0.084; s.rotation.z = a - Math.PI / 2; }
    add(new CylinderGeometry(0.085, 0.085, 0.004, 48), lip, 0.036, true); this.root.add(this.spin, this.tyre);
  }
  set(turn: number, flat = 0) {
    this.spin.rotation.z = turn; this.tyre.rotation.z = flat ? 0 : turn; if (flat === this.last) return; this.last = flat;
    const p = this.tyre.geometry.attributes.position as BufferAttribute, b = this.base, floor = -WHEEL_R + 0.052 * flat;
    for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1], z = b[i * 3 + 2], near = clamp((-y - 0.1) / 0.12) * flat * clamp(1 - Math.abs(x) / 0.16); p.setXYZ(i, x * (1 + 0.05 * near), Math.max(floor, y), z * (1 + 0.62 * near)); }
    p.needsUpdate = true; this.tyre.geometry.computeVertexNormals();
  }
}
export type Bike = { root: Group; body: Group; scan: Object3D; front: Wheel; rear: Wheel };
export function makeBike(scan: Object3D, tint = 0xffffff): Bike {
  const root = new Group(), body = new Group(), s = scan.clone(true); s.rotation.y = Math.PI; body.add(s);
  s.traverse((o) => { const m = o as Mesh; if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.material = new MeshStandardMaterial({ map: (m.material as MeshStandardMaterial).map, color: tint, roughness: 0.42, metalness: 0.05, side: 2 }); });
  const front = new Wheel(), rear = new Wheel(); front.root.position.set(-0.674, WHEEL_R, 0); rear.root.position.set(0.674, WHEEL_R, 0); body.add(front.root, rear.root); root.add(body);
  return { root, body, scan: s, front, rear };
}

/** Points a light at `at` and fits its shadow to `span` metres round it. */
export function aim(l: DirectionalLight, at: V3, from: V3, span: number) {
  l.position.set(at[0] + from[0], at[1] + from[1], at[2] + from[2]); l.target.position.set(...at); l.target.updateMatrixWorld();
  Object.assign(l.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.1, far: Math.hypot(...from) * 2 + span }); l.shadow.camera.updateProjectionMatrix(); l.shadow.normalBias = 0.005 * span;
}

// ---- the rider's poses ----
export const GRIP_L: V3 = [-0.175, 1.04, 0.285], GRIP_R: V3 = [-0.175, 1.04, -0.285], FOOT: V3 = [0.02, 0, 0.34];
export const seated = (over: Partial<Pose> = {}): Pose => ({ hip: [0.2, 0.865, 0], lean: 0.12, nod: 0.02, turn: 0, handL: GRIP_L, handR: GRIP_R, footL: [-0.14, 0.33, 0.13], footR: [-0.14, 0.33, -0.13], toeL: 0, toeR: 0, twist: 0, grip: 1, ...over });
export function running(t: number, x: number, z: number, reach: number): Pose {
  const cyc = t * 1.55, foot = (ph: number, side: number) => { const u = (((cyc + ph) % 1) + 1) % 1, st = 0.36; if (u < st) { const k = u / st; return { p: [x - 0.26 + 0.62 * k, 0.02 + 0.12 * Math.max(0, k - 0.6), z + side] as V3, toe: Math.max(0, k - 0.5) * 1.8 }; } const k = (u - st) / (1 - st), e = k * k * (3 - 2 * k); return { p: [x + 0.36 - 0.62 * e, 0.06 + 0.42 * Math.sin(Math.PI * k) * (1 - 0.35 * k), z + side] as V3, toe: 1.1 * (1 - k) - 0.2 * k }; };
  const L = foot(0, 0.1), R = foot(0.5, -0.1), sw = Math.sin(cyc * 2 * Math.PI), hy = 0.87 + 0.03 * Math.cos(cyc * 4 * Math.PI);
  return { hip: [x, hy, z], lean: 0.34, nod: 0.05, turn: 0, handL: [x - mix(0.18 - 0.22 * sw, 0.62, reach), mix(1.05 + 0.1 * sw, 1.2 + 0.07 * sw, reach), z + 0.3], handR: [x - mix(0.18 + 0.22 * sw, 0.6, reach), mix(1.05 - 0.1 * sw, 1.18 - 0.07 * sw, reach), z - 0.3], footL: L.p, footR: R.p, toeL: L.toe, toeR: R.toe, twist: 0, grip: 0.4 };
}
/** Standing at x, z, facing -x; hands where told. */
export const standing = (x: number, z: number, over: Partial<Pose> = {}): Pose => ({ hip: [x, 0.9, z], lean: 0.03, nod: 0.05, turn: 0, handL: [x - 0.02, 0.82, z + 0.27], handR: [x - 0.02, 0.82, z - 0.27], footL: [x + 0.02, 0, z + 0.11], footR: [x - 0.02, 0, z - 0.11], toeL: 0, toeR: 0, twist: 0, grip: 0.4, ...over });

// ---- cameras ----
export type Cam = { pos: V3; look: V3; fov: number; /** tilts the picture, radians: + makes the street run downhill to the left (seen from its left side) */ roll?: number };
const drift = (t: number, amp: number): V3 => [amp * (wave(t, 1.1) + 0.5 * wave(t, 2.7, 1)), amp * (wave(t, 1.4, 2) + 0.4 * wave(t, 3.1)), 0];
/** From p0 to p1 looking from l0 to l1; q 0..1 is how far along; `shake` in metres. */
export function go(t: number, p0: V3, p1: V3, l0: V3, l1: V3, fov: number, q: number, amp = 0.003, shake = 0): Cam {
  const d = drift(t, amp);
  return { pos: mix3(p0, p1, q).map((v, i) => v + d[i] + shake * Math.sin(t * (83 + i * 17) + i)) as V3, look: mix3(l0, l1, q).map((v, i) => v + shake * 0.7 * Math.sin(t * (71 + i * 23))) as V3, fov };
}
/** Smoke that hangs behind something moving, or steam rising. */
export function trail(p: Puffs, t: number, at: V3, n: number, rise: number, drag: number, size: number, op: number, color: number, seed = 4, spread = 0.12) {
  const q = rnd(seed); for (let i = 0; i < n; i++) { const life = 0.9 + q() * 0.7, u = ((t + q() * 5) % life) / life; p.put([at[0] + drag * u * life + (q() - 0.5) * spread, at[1] + rise * u + (q() - 0.5) * 0.08, at[2] + (q() - 0.5) * spread * 1.5], size * (0.35 + u), color, op * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05)), q() * 6 + u); }
}

/** Fiesta flags strung across the street, repeating with it. */
function banderitas() {
  const g = new Group(), q = rnd(12), m = [0xe0342b, 0xf7c51e, 0x1b6fd0, 0x2fae4e, 0xf07ab0, 0xffffff].map((c) => new MeshStandardMaterial({ color: c, roughness: 0.8, side: 2, emissive: c, emissiveIntensity: 0.12 })), tri = new CylinderGeometry(0.15, 0.001, 0.32, 3, 1); tri.scale(1, 1, 0.05);
  for (let x = -LOOP * 1.5; x < LOOP * 1.5; x += 4) for (let i = 0; i < 17; i++) { const u = i / 16, f = new Mesh(tri, m[(i + Math.round(x / 4) + 60) % 6]); f.position.set(x + 4 * u, 3.55 - 1.5 * u * (1 - u) - 0.16, -1.9 - 1.6 * Math.abs(u - 0.5)); f.rotation.set(0.25 * (q() - 0.5), 0.3 * (q() - 0.5), 0.2 * (q() - 0.5)); g.add(f); }
  return g;
}
export type World = ReturnType<typeof buildWorld>;
export function buildWorld(r: WebGLRenderer, A: Loaded, w: number, h: number, mods: Record<string, BikeModule> = {}) {
  const pm = new PMREMGenerator(r), townEnv = pm.fromEquirectangular(A.town).texture, studioEnv = pm.fromEquirectangular(A.studio).texture; A.town.mapping = EquirectangularReflectionMapping;
  const sun = (i: number, color = 0xfff1dc) => { const l = new DirectionalLight(color, i); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0004; l.shadow.radius = 3; return l; };
  const back = new Scene(); back.background = A.town; back.backgroundRotation = new Euler(0, 1.2, 0); back.environment = townEnv; back.environmentIntensity = 0.75;
  const sunB = sun(2.6); aim(sunB, [0, 0, 0], [-6, 12, 9], 16); sunB.shadow.normalBias = 0.05; back.add(sunB);
  const street = makeStreet(), road = makeRoad(A.asphalt, A.asphaltN); back.add(street, road); street.traverse((o) => { const m = o as Mesh; if (m.isMesh) m.castShadow = m.receiveShadow = true; });
  const fore = new Scene(); fore.environment = townEnv; fore.environmentIntensity = 0.85; fore.environmentRotation = new Euler(0, 1.2, 0);
  const sunF = sun(2.7), hemi = new HemisphereLight(0xdfeaff, 0x6b6257, 0.35); fore.add(sunF, sunF.target, hemi);
  const shadowFloor = (o: number) => { const f = new Mesh(new PlaneGeometry(60, 30), new ShadowMaterial({ opacity: o, color: 0x0b0d12 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; return f; };
  fore.add(shadowFloor(0.5));
  const bike = makeBike(A.scooter), bike2 = makeBike(A.scooter, 0xff7058);
  const plain = cloneSkinned(A.rider), shell = A.helmet.clone(true); // untouched copies, for more people
  const rider2 = new Rider(cloneSkinned(A.rider), A.helmet.clone(true), A.denim, { shirt: 0x2b3038, helmet: 0x1c62d6, shoes: 0xf0f0ee }), rider = new Rider(A.rider, A.helmet, A.denim);
  brighten(A.rooster); const cock = new Rooster(A.rooster), cockS = new Rooster(A.rooster);
  const fire = new Puffs(150, true), smoke = new Puffs(120, false), glowF = new PointLight(0xff8a30, 0, 6, 1.6); fore.add(fire.root, smoke.root, glowF);
  const stage = new Scene(); stage.environment = studioEnv; stage.environmentIntensity = 0.62;
  const key = sun(3.0), rim = new DirectionalLight(0x9cc4ff, 1.3); rim.position.set(5, 3, -5); const floorS = shadowFloor(0.34); stage.add(key, key.target, rim, new HemisphereLight(0xffffff, 0x8a8f99, 0.35), floorS);
  const fireS = new Puffs(150, true), smokeS = new Puffs(120, false), glowS = new PointLight(0xff8a30, 0, 4, 1.6); stage.add(fireS.root, smokeS.root, glowS);
  const places = makePlaces(pm, A.places, stage), flags = banderitas(); back.add(flags); flags.visible = false;
  const cam = new PerspectiveCamera(40, w / h, 0.02, 120), actors = new Set<Object3D>(), home = new Map<Object3D, Object3D>();
  /** Adds things to a set; they are hidden at the start of every frame, and a shot shows what it uses. */
  const put = (scene: Scene) => <T extends Object3D | { root: Object3D }>(x: T): T => { const o = "root" in x ? (x.root as Object3D) : (x as Object3D); scene.add(o); actors.add(o); home.set(o, scene); return x; };
  const F = put(fore), S = put(stage), B = put(back); for (const x of [bike, bike2, rider, rider2, cock]) F(x); S(cockS);
  const motors: { m: Model; street: boolean }[] = [], people: Rider[] = [rider, rider2], reg = <T extends Model>(m: T, street: boolean): T => { (street ? F : S)(m); motors.push({ m, street }); return m; };
  return {
    /** One of the film's bikes (`Film.bikes`), on the street or in the studio. On the street its wheels turn with the road by themselves. */
    motor(name: string, where: "street" | "studio" = "street", color?: number): Model { const mod = mods[name]; if (!mod) throw new Error(`the film has no bike "${name}"`); const m = mod.make(A.bikes[name]); if (color !== undefined) m.paint?.(color); return reg(m, where === "street"); },
    /** One of the film's animals (`Film.animals`), on the street or in the studio. */
    animal(name: AnimalName, where: "street" | "studio" = "street"): Animal { const m = A.animals[name]; if (!m) throw new Error(`the film has no animal "${name}"`); return (where === "street" ? F : S)(makeAnimal(name, m)); },
    /** Another of the same bike for a crowd (shares its shape); `tint` multiplies its colours. */
    another(m: Model, where: "street" | "studio" = "street", tint?: number): Model { const root = m.root.clone(true), at = (o: Object3D) => root.children[m.root.children.indexOf(o)] as Group; if (tint !== undefined) root.traverse((o) => { const x = o as Mesh; if (x.isMesh) { const k = (x.material as MeshStandardMaterial).clone(); k.color.multiply(new Color(tint)); x.material = k; } }); return reg({ ...m, root, front: at(m.front), rear: at(m.rear), parts: undefined, paint: undefined }, where === "street"); },
    /** One more person. `bare`: no helmet, hair and sunglasses instead. */
    person(o: { shirt?: number; helmet?: number; shoes?: number; bare?: boolean; hair?: number } = {}, where: "street" | "studio" = "street"): Rider {
      const p = new Rider(cloneSkinned(plain), shell.clone(true), A.denim, { helmet: 0xf2c21a, ...o }); if (o.bare) { p.root.traverse((x) => { const m = x as Mesh; if (!m.isMesh) return; if (/short0/.test(m.name)) { m.visible = true; m.material = new MeshStandardMaterial({ color: o.hair ?? 0x17110d, roughness: 0.75, side: 2 }); } }); for (const c of p.root.getObjectByName("head")!.children) if (!(c as Object3D & { isBone?: boolean }).isBone) c.visible = false;
        const sh = new Group(), k = new MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.08, metalness: 0.3, envMapIntensity: 1.8 }); for (const e of [-1, 1]) { const l = new Mesh(new SphereGeometry(1, 20, 14), k); l.scale.set(0.027, 0.02, 0.008); l.position.set(e * 0.031, 1.474, 0.149); l.rotation.y = e * 0.28; const a = new Mesh(new CylinderGeometry(0.0028, 0.0028, 0.105, 8), k); a.rotation.x = Math.PI / 2; a.position.set(e * 0.064, 1.48, 0.092); a.rotation.z = e * -0.06; sh.add(l, a); } const br = new Mesh(new CylinderGeometry(0.003, 0.003, 0.03, 8), k); br.rotation.z = Math.PI / 2; br.position.set(0, 1.482, 0.155); sh.add(br);
        p.root.rotation.y = 0; p.root.add(sh); p.root.updateMatrixWorld(true); p.root.getObjectByName("head")!.attach(sh); p.root.rotation.y = -Math.PI / 2; }
      people.push(p); return (where === "street" ? F : S)(p); },
    /** A person who can face any way: `put(pose at home, facing -x; spot; turn)`, + turns to their left. Shows them; no `show` needed. */
    actor(p: Rider, where: "street" | "studio" = "street") { const g = new Group(); (where === "street" ? F : S)(g); return (pose: Pose, at: V3 = [0, 0, 0], turn = 0) => { if (p.root.parent !== g) g.add(p.root); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.updateMatrixWorld(true); p.root.rotation.set(0, -Math.PI / 2, 0); p.pose(pose); g.position.set(...at); g.rotation.y = turn; g.visible = p.root.visible = true; g.updateMatrixWorld(true); }; },
    /** A bike and its people moved as one: `place` poses everybody at home, then leans, turns and moves the lot. */
    unit(m: Model, who: Rider[] = [], where: "street" | "studio" = "street") { const root = new Group(); (where === "street" ? F : S)(root); const inside = [m.root, ...who.map((p) => p.root)]; return { root, m, who, place(poses: Pose[], p: { at?: V3; /** heading, + to its left */ turn?: number; /** nose up */ up?: number; /** pivot of `up`: "rear" (wheelie) or "front" (stoppie) */ on?: "rear" | "front"; /** lean, + to its right */ lean?: number } = {}) {
      for (const o of inside) if (o.parent !== root) root.add(o); root.visible = m.root.visible = true; root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); root.updateMatrixWorld(true); who.forEach((q, i) => { q.root.visible = !!poses[i]; if (poses[i]) { q.root.rotation.set(0, -Math.PI / 2, 0); q.pose(poses[i]); } });
      const a = p.up ?? 0, px = (p.on === "front" ? m.front : m.rear).position.x, c = Math.cos(a), s = Math.sin(a), at = p.at ?? [0, 0, 0]; root.rotation.set(-(p.lean ?? 0), p.turn ?? 0, -a, "YZX"); const off = new Vector3(px - px * c, px * s, 0).applyAxisAngle(new Vector3(0, 1, 0), p.turn ?? 0); root.position.set(at[0] + off.x, at[1] + off.y, at[2] + off.z); root.updateMatrixWorld(true); } }; },
    A, back, sunB, street, road, fore, sunF, hemi, bike, bike2, rider, rider2, cock, cockS, fire, smoke, glowF, stage, key, floorS, fireS, smokeS, glowS, cam, F, S, B,
    /** Shows these, hidden since the frame began. */
    show(...xs: (Object3D | { root: Object3D })[]) { for (const x of xs) { const o = "root" in x ? x.root : x, h = home.get(o); o.visible = true; if (h && o.parent !== h) h.add(o); } },
    begin() { for (const o of actors) o.visible = false; for (const { m, street } of motors) if (!street) { m.root.position.set(0, 0, 0); m.root.rotation.set(0, 0, 0); m.front.rotation.z = m.rear.rotation.z = 0; } for (const p of [fire, smoke, fireS, smokeS]) p.begin(); glowF.intensity = glowS.intensity = 0; glowF.color.set(0xff8a30); glowS.color.set(0xff8a30); street.visible = road.visible = true; this.night(0); flags.visible = false; stage.environment = studioEnv; stage.environmentIntensity = 0.62; },
    places, flags,
    /** Late afternoon in fiesta season: a low orange sun and banderitas over the street. */
    hapon() { back.backgroundIntensity = 0.8; back.environmentIntensity = 0.5; sunB.intensity = 4.2; fore.environmentIntensity = 0.55; sunF.intensity = 3.6; hemi.intensity = 0.3; for (const l of [sunB, sunF]) l.color.set(0xffa65c); flags.visible = true; },
    /** Turns the street to night: 0 day, 1 three in the morning. Light things with `glowF` or your own lamps. */
    night(k: number) { back.backgroundIntensity = mix(1, 0.035, k); back.environmentIntensity = mix(0.75, 0.07, k); sunB.intensity = mix(2.6, 0.16, k); fore.environmentIntensity = mix(0.85, 0.12, k); sunF.intensity = mix(2.7, 0.55, k); hemi.intensity = mix(0.35, 0.1, k); for (const l of [sunB, sunF]) l.color.set(k > 0.5 ? 0x8fb0ff : 0xfff1dc); },
    /** The studio's key light on a spot. */
    lit(at: V3, span: number, i = 3) { key.intensity = i; aim(key, at, [-span * 1.6, span * 3.1, span * 2.6], span); },
    sun(at: V3, span: number, from: V3 = [-3.4, 6.2, 4.9]) { aim(sunF, at, from, span); },
    /** Puts both scooters at rest, wheels turned by `pos` metres, with an idle buzz. */
    ride(t: number, f: number, pos: number, v: number, on = true) { const buzz = on ? 0.0012 * wave(f, 2.4) + (v > 3 ? 0.003 * wave(t, 19) : 0) : 0; for (const b of [bike, bike2]) { b.root.position.set(0, 0, 0); b.root.rotation.set(0, 0, 0); b.body.position.set(0, buzz, 0); b.body.rotation.set(0, 0, 0); b.front.set(pos / WHEEL_R); b.rear.set(pos / WHEEL_R); } for (const { m, street } of motors) if (street) { m.root.position.set(0, buzz, 0); m.root.rotation.set(0, 0, 0); m.front.rotation.z = pos / m.r[0]; m.rear.rotation.z = pos / m.r[1]; } for (const p of people) p.root.rotation.set(0, -Math.PI / 2, 0); },
    /** A bone of a rider, by name, for hanging things on it. */
    bone(who: Rider, name: string) { const o = who.root.getObjectByName(name); if (!o) throw new Error(`no bone ${name}`); return o; },
  };
}
export { LOOP, ramp, Vector3, type Camera };

/** One shot of a film. `s`: seconds since it began; `k`: 0..1 through it. */
export type Shot = {
  /** out on the street (the picture gets the blurred street behind) or in the studio on a backdrop of two colours */
  bg?: [string, string]; /** street shots: metres a second */ speed?: (t: number, s: number) => number; /** how far the street smears with speed */ smear?: number; /** extra blur of the street, px */ soft?: number; /** moves the picture up by this share of the height, clear of the captions (studio 0.07, street 0) */ lift?: number;
  cam(t: number, s: number, k: number): Cam; draw(t: number, s: number, f: number, pos: number, v: number): void; /** a CSS colour or gradient over the picture, under the captions */ tint?: string | ((t: number, s: number) => string);
};
export type Film = { SECONDS: number; CUTS: Record<string, number>; CAPTIONS: { from: number; to: number; text: string }[]; /** studio shots set in a real place, by shot id (lib/places.ts); the shot's `bg` then only tints the light */ places?: Record<string, Place>; /** the street's light all through the film */ hour?: "hapon"; /** the real animals it uses (lib/animals.ts) */ animals?: AnimalName[]; /** the real bikes it uses, by name: `import * as nmax from "../../lib/bikes/nmax"` */ bikes?: Record<string, BikeModule>; make(w: World): Record<string, Shot> };
