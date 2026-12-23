// The building's years after the fire, seen from across Timog Avenue at night (chapter 7): its own small scene, built on
// first use. The club's front as the 2008 photo shows it (a metal shutter over the whole ground floor, an awning, a window
// band upstairs); the makeshift memorial going up on the shutter (photographs as blank frames, never faces; notes; flowers
// at its foot) and coming down, scraps left behind; the front weathering; a hoarding, the building taken down behind it,
// dust; a new one-storey shop rising and lighting up; a few grey MakeHuman people on the pavement (crowd.ts' models). Clay like the rest of the model.
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, DirectionalLight, Group, HemisphereLight,
  Material, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, PointLight, Points, PointsMaterial,
  Quaternion, RepeatWrapping, Scene, SphereGeometry, Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { W } from "../plan";
import { MOURNERS, personModel } from "./crowd";
import { layerize } from "./layers";
import { pose as motionPose } from "./motion";
import { type Person, makePerson, posePerson } from "./people";

/** What the years have done, each 0 … 1. */
export type YearsState = {
  /** The memorial going up (items appear in turn). */
  memorial?: number;
  /** The memorial coming down (items go in turn; scraps stay). */
  cleared?: number;
  /** Weathering of the front, and the flowers wilting. */
  age?: number;
  /** The hoarding up, the building taken down behind it, the dust. */
  down?: number;
  /** The new shop rising, then lit. */
  shop?: number;
  /** Figures on the pavement arriving in turn, and leaving in turn (two stay at `gone` 1). */
  visitors?: number;
  gone?: number;
  /** A shop open at the front instead of the shutter: 0 none, 1 … 3 which one (shops came and went there). */
  tenant?: number;
  /** Candles lit at the foot of the hoarding, 0 … 1 (more of them as it rises). */
  candles?: number;
};

const CLAY = 0xe7e3db, FLOOR = 0xd6d0c5, PERSON = 0x8d8983;
const place = new Matrix4(), spot = new Vector3(), turn = new Quaternion(), size = new Vector3(), UP = new Vector3(0, 1, 0);
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (k: number) => k * k * (3 - 2 * k);

function canvasTexture(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  paint(c.getContext("2d")!);
  return new CanvasTexture(c);
}

/** Seeded random numbers, the same every frame and every tab. */
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

type Item = { obj: Object3D; up: number; down: number };

export class Years {
  scene = new Scene();
  private clay = new MeshStandardMaterial({ color: CLAY, roughness: 0.93 });
  private floor = new MeshStandardMaterial({ color: FLOOR, roughness: 0.95 });
  private shutterMat: MeshStandardMaterial;
  private old = new Group();
  private items: Item[] = [];
  private scraps: Mesh[] = [];
  private blooms: { mesh: Mesh; up: number }[] = [];
  private bloomMat = new MeshStandardMaterial({ color: 0xefe9df, roughness: 0.8 });
  private stains: Mesh[] = [];
  private fence = new Group();
  private rubble = new Group();
  private dust: Points;
  private shop = new Group();
  private glass: MeshStandardMaterial;
  private sign: MeshStandardMaterial;
  private shopLight = new PointLight(0xffd7a3, 0, 14, 1.4);
  private people: { p: Person; mats: MeshStandardMaterial[]; at: [number, number]; k: number; face: number; seed: number }[] = [];
  private shutter!: Mesh;
  private tenants: Group[] = [];
  private tenantLight = new PointLight(0xfff0d8, 0, 9, 1.4);
  private candles: Object3D[] = [];
  private candleLights: PointLight[] = [];

  constructor() {
    const s = this.scene;
    s.background = new Color(0x06080b);
    const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: Material = this.clay, parent: Object3D = s) => {
      const m = new Mesh(new BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat);
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      m.castShadow = m.receiveShadow = true;
      parent.add(m);
      return m;
    };

    // The street: pavement, kerb, road, lane marks.
    box(-40, 48, -0.14, -0.02, -3.2, 14, this.floor);
    box(-40, 48, -0.3, -0.16, -22, -3.2, new MeshStandardMaterial({ color: 0x5c5a57, roughness: 1 }));
    for (let i = -10; i < 12; i++) box(i * 4, i * 4 + 2, -0.15, -0.14, -10.7, -10.55, new MeshStandardMaterial({ color: 0xdedbd4 }));

    // The neighbours stay through every year.
    box(-9.5, -0.15, 0, 9.5, 0, 12);
    box(W + 0.15, W + 9, 0, 6.6, 0, 12);
    box(-22, -9.8, 0, 13, 0, 12);
    box(W + 9.3, W + 21, 0, 11, 0, 12);
    // Street lamps on this side, as in the street shot.
    for (const x of [-6, 14]) {
      box(x - 0.07, x + 0.07, 0, 6.4, -2.9, -2.76);
      box(x - 0.07, x + 1.3, 6.3, 6.42, -2.9, -2.76);
      const l = new PointLight(0xffa64d, 26, 26, 1.5);
      l.position.set(x + 1.2, 6.1, -2.9);
      l.castShadow = true;
      l.shadow.mapSize.set(1024, 1024);
      s.add(l);
      const bulb = new Mesh(new SphereGeometry(0.12, 10, 8), new MeshBasicMaterial({ color: 0xffd9a0 }));
      bulb.position.copy(l.position);
      s.add(bulb);
    }
    s.add(new HemisphereLight(0x8fa2c8, 0x6a6560, 0.32));
    // A soft cool light from across the street (the far side's shopfronts), so the awning's shadow doesn't swallow the shutter.
    const across = new DirectionalLight(0xb9c6dc, 0.75);
    across.position.set(3, 7, -22);
    across.target.position.set(4, 1.4, 0);
    s.add(across, across.target);

    // The club's front (2008 photo): a shutter over the ground floor between two piers, an awning, a window band upstairs.
    const o = this.old;
    const ribs = canvasTexture(256, 8, (g) => {
      for (let x = 0; x < 256; x++) {
        const v = 200 + 40 * Math.sin((x / 256) * Math.PI * 2 * 12);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(x, 0, 1, 8);
      }
    });
    ribs.wrapS = ribs.wrapT = RepeatWrapping;
    this.shutterMat = new MeshStandardMaterial({ color: 0xd9d6cf, roughness: 0.75, metalness: 0.15, map: ribs });
    this.shutter = box(0.45, W - 0.45, 0.0, 3.3, -0.12, -0.02, this.shutterMat, o);
    // The shops that came and went at the front: with the shutter up, a lit room, a counter, a sign under the awning.
    const tints = [0xfff1d6, 0xe9f2ff, 0xffe4c4];
    tints.forEach((tint, i) => {
      const g = new Group();
      const glow = new MeshStandardMaterial({ color: 0x3a3836, emissive: new Color(tint), emissiveIntensity: 0.32 });
      const signMat = new MeshStandardMaterial({ color: 0xf2efe8, emissive: new Color(tint), emissiveIntensity: 0.55 });
      box(0.45, W - 0.45, 0.0, 3.3, 2.25, 2.35, glow, g);
      box(0.45, 0.55, 0, 3.35, -0.1, 2.35, this.clay, g);
      box(W - 0.55, W - 0.45, 0, 3.35, -0.1, 2.35, this.clay, g);
      const [c0, c1] = [[1.2, 4.4], [3.6, 7.0], [1.0, 6.9]][i];
      box(c0, c1, 0, 1.0, 0.9, 1.4, this.clay, g);
      const [s0, s1] = [[1.6, 5.2], [2.4, 6.4], [0.9, 7.1]][i];
      box(s0, s1, 2.75, 3.25, -0.16, -0.12, signMat, g);
      g.visible = false;
      o.add(g);
      this.tenants.push(g);
    });
    this.tenantLight.position.set(W / 2, 2.0, -0.9);
    o.add(this.tenantLight);
    box(0, 0.45, 0, 3.35, -0.3, 0.12, this.clay, o);
    box(W - 0.45, W, 0, 3.35, -0.3, 0.12, this.clay, o);
    box(0.45, W - 0.45, 3.3, 3.35, -0.12, 0.12, this.clay, o);
    box(0.2, W - 0.2, 3.35, 3.47, -1.2, 0, this.clay, o);
    box(-0.1, W + 0.1, 3.47, 7.9, -0.1, 0.12, this.clay, o);
    box(1.0, 7.0, 4.5, 6.7, -0.14, 0.0, new MeshStandardMaterial({ color: 0x1a1c1f, roughness: 0.3, metalness: 0.2 }), o);
    box(-0.1, W + 0.1, 7.9, 8.2, -0.1, 12, this.clay, o);
    // The body: upstairs from the front wall back; downstairs from behind the shop room (z 2.35) back.
    box(0, W, 3.35, 7.9, 0.12, 12, this.clay, o);
    box(0, W, 0, 3.35, 2.35, 12, this.clay, o);

    // Weathering: dark streaks down the front, under the window band and the awning.
    // Soft on every side: strongest at the top, fading down and towards both edges.
    const streak = canvasTexture(32, 128, (g) => {
      const img = g.createImageData(32, 128);
      for (let y = 0; y < 128; y++)
        for (let x = 0; x < 32; x++) {
          const across = Math.sin((Math.PI * (x + 0.5)) / 32) ** 1.5, down = (1 - y / 128) ** 1.4;
          const i = (y * 32 + x) * 4;
          img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.round(255 * across * down);
          img.data[i + 3] = 255;
        }
      g.putImageData(img, 0, 0);
    });
    const r = rng(17);
    for (let i = 0; i < 16; i++) {
      const upper = i < 9, w = 0.15 + r() * 0.35, h = upper ? 0.8 + r() * 1.6 : 0.6 + r() * 1.4;
      const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: 0x2a2622, alphaMap: streak, transparent: true, opacity: 0, depthWrite: false }));
      m.rotation.y = Math.PI;
      m.position.set(0.3 + r() * (W - 0.6), (upper ? 4.45 : 3.28) - h / 2, upper ? -0.11 : -0.125);
      o.add(m);
      this.stains.push(m);
    }

    // The memorial on the shutter: photographs (white-bordered blank frames), notes, and flowers at its foot.
    const card = new MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.85 });
    const photo = new MeshStandardMaterial({ color: 0x8f8b85, roughness: 0.6 });
    const note = new MeshStandardMaterial({ color: 0xf7f5ef, roughness: 0.9, side: 2 });
    const mr = rng(5);
    const put = (obj: Object3D, i: number, n: number) => {
      // Items go up roughly in order across the years and come down in a different order.
      this.items.push({ obj, up: clamp(i / n + (mr() - 0.5) * 0.15), down: clamp(0.05 + mr() * 0.9) });
      o.add(obj);
    };
    const FRAMES = 34;
    const flat: { obj: Object3D; r: number }[] = [];
    for (let i = 0; i < FRAMES; i++) {
      const g = new Group();
      const w = 0.27 + mr() * 0.07, h = w * (1.25 + mr() * 0.1);
      const c = new Mesh(new BoxGeometry(w, h, 0.003), card);
      const p = new Mesh(new PlaneGeometry(w * 0.78, h * 0.72), photo);
      p.rotation.y = Math.PI;
      p.position.set(0, h * 0.06, -0.0025);
      g.add(c, p);
      // A loose cluster, thickest in the middle of the shutter at eye height. (The third random number used to jitter the
      // depth; depths now come from layerize below, so it is drawn and dropped to keep the layout the same.)
      const u = (mr() + mr() + mr()) / 3, v = (mr() + mr()) / 2;
      g.position.set(1.1 + u * (W - 2.2), 1.0 + v * 1.35, 0);
      mr();
      flat.push({ obj: g, r: Math.hypot(w, h) / 2 });
      g.rotation.z = (mr() - 0.5) * 0.18;
      put(g, i, FRAMES);
    }
    for (let i = 0; i < 16; i++) {
      const m = new Mesh(new PlaneGeometry(0.11 + mr() * 0.05, 0.14 + mr() * 0.05), note);
      m.rotation.set(0, Math.PI, (mr() - 0.5) * 0.5);
      m.position.set(0.9 + mr() * (W - 1.8), 0.8 + mr() * 1.6, 0);
      mr();
      flat.push({ obj: m, r: 0.12 });
      put(m, Math.floor(mr() * FRAMES), FRAMES);
    }
    const wrap = new MeshStandardMaterial({ color: 0xe9e4da, roughness: 0.7, side: 2 });
    for (let i = 0; i < 14; i++) {
      const g = new Group();
      const len = 0.45 + mr() * 0.25;
      const cone = new Mesh(new ConeGeometry(0.11, len, 10, 1, true), wrap);
      cone.rotation.x = Math.PI;
      cone.position.y = len / 2;
      g.add(cone);
      for (let k = 0; k < 6; k++) {
        const b = new Mesh(new SphereGeometry(0.035 + mr() * 0.02, 8, 6), this.bloomMat);
        b.position.set((mr() - 0.5) * 0.14, len + 0.02 + mr() * 0.05, (mr() - 0.5) * 0.14);
        g.add(b);
        this.blooms.push({ mesh: b, up: 0 });
      }
      // Leaning against the shutter, tipped back towards it.
      g.position.set(0.8 + mr() * (W - 1.6), 0, -0.3 - mr() * 0.35);
      g.rotation.set(0.35 + mr() * 0.25, (mr() - 0.5) * 0.6, (mr() - 0.5) * 0.3);
      g.traverse((c) => { if (c instanceof Mesh) c.castShadow = true; });
      put(g, Math.floor(mr() * FRAMES), FRAMES);
    }
    // Scraps of paper left where things were taken down (the 2008 photo shows them).
    const scrap = new MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.9, transparent: true, opacity: 0.85, side: 2 });
    for (let i = 0; i < 9; i++) {
      const m = new Mesh(new PlaneGeometry(0.05 + mr() * 0.12, 0.04 + mr() * 0.08), scrap);
      m.rotation.set(0, Math.PI, (mr() - 0.5) * 0.8);
      m.position.set(1.2 + mr() * (W - 2.4), 0.9 + mr() * 1.3, 0);
      m.visible = false;
      o.add(m);
      this.scraps.push(m);
      flat.push({ obj: m, r: 0.08 });
    }
    // Everything pinned flat on the shutter: overlapping items on distinct layers 4 mm apart, so none flicker (layers.ts).
    layerize(flat.map((f) => ({ x: f.obj.position.x, y: f.obj.position.y, r: f.r }))).forEach((l, i) => (flat[i].obj.position.z = -0.124 - l * 0.004));
    s.add(o);

    // The hoarding: plywood panels along the pavement and back to the front.
    const ply = new MeshStandardMaterial({ color: 0xcfc7b8, roughness: 0.95 });
    for (let x = -0.6; x < W + 0.6; x += 1.22) box(x, Math.min(x + 1.2, W + 0.6), 0, 2.44, -2.25, -2.22, ply, this.fence);
    for (const x of [-0.6, W + 0.57]) box(x, x + 0.03, 0, 2.44, -2.25, 0, ply, this.fence);
    s.add(this.fence);
    // Rubble behind it while the building comes down.
    const rr = rng(31);
    for (let i = 0; i < 40; i++) {
      const sz = 0.2 + rr() * 0.6, x = 0.3 + rr() * (W - 0.6), z = -1.6 + rr() * 9;
      const m = box(x - sz / 2, x + sz / 2, 0, sz * (0.4 + rr() * 0.5), z - sz / 2, z + sz / 2, this.clay, this.rubble);
      m.rotation.y = rr() * Math.PI;
    }
    s.add(this.rubble);
    // Dust: soft points drifting up while it comes down.
    const puff = canvasTexture(64, 64, (g) => {
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, "rgba(255,255,255,0.35)");
      gr.addColorStop(0.5, "rgba(255,255,255,0.15)");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 64, 64);
    });
    const N = 1100, pos = new Float32Array(N * 3);
    this.dust = new Points(new BufferGeometry().setAttribute("position", new BufferAttribute(pos, 3)), new PointsMaterial({ color: 0xb9b1a4, size: 3.4, map: puff, transparent: true, opacity: 0, depthWrite: false }));
    s.add(this.dust);

    // The new shop: one storey, a lit glass front, a blank lit sign band (illustrative: not its real look).
    this.glass = new MeshStandardMaterial({ color: 0x2a2d30, roughness: 0.6, metalness: 0.05, emissive: new Color(0xffe2b8), emissiveIntensity: 0 });
    this.sign = new MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.5, emissive: new Color(0xfff4e2), emissiveIntensity: 0 });
    const sh = this.shop;
    box(0, W, 0, 4.4, 0.1, 12, this.clay, sh);
    box(0.35, W - 0.35, 0.05, 3.0, -0.02, 0.1, this.glass, sh);
    for (const x of [0.35, W / 2 - 0.03, W - 0.41]) box(x, x + 0.06, 0.05, 3.0, -0.05, 0.1, this.clay, sh);
    box(0.3, W - 0.3, 3.15, 3.95, -0.16, 0.1, this.sign, sh);
    box(0, W, 4.4, 4.6, -0.1, 12, this.clay, sh);
    this.shopLight.position.set(W / 2, 1.8, -1.0);
    sh.add(this.shopLight);
    s.add(sh);

    // People on the pavement, facing the front: the families on an anniversary. MakeHuman bodies (crowd.ts), standing
    // idle, each with its own materials so each can fade on its own (the capsule figures they replace were rejected as
    // code-drawn, 2026-12-04).
    // On the pavement, in front of where the hoarding stands, so the same people can stand there in 2015 and later.
    const spots: [number, number, number][] = [[2.1, -2.75, 1.0], [3.0, -3.0, 0.96], [3.9, -2.7, 1.04], [4.7, -3.05, 0.92], [5.5, -2.8, 1.0], [6.2, -3.1, 0.98], [2.6, -3.15, 0.95]];
    spots.forEach(([x, z, k], i) => {
      const p = makePerson(personModel(MOURNERS[i % MOURNERS.length]), PERSON, 0.9);
      const mats: MeshStandardMaterial[] = [];
      p.root.traverse((o) => {
        const m = o as Mesh;
        if (!m.isMesh) return;
        m.material = (m.material as MeshStandardMaterial).clone();
        (m.material as MeshStandardMaterial).transparent = true;
        mats.push(m.material as MeshStandardMaterial);
      });
      p.root.scale.setScalar(k);
      s.add(p.root);
      // Turned a little each way, as people stand, not in a row of soldiers.
      this.people.push({ p, mats, at: [x, z], k, face: ((i * 37) % 7 - 3) * 0.06, seed: 11 + i * 3 });
    });

    // Candles on the pavement at the foot of the hoarding: small clay candles, their flames as light.
    const wax = new MeshStandardMaterial({ color: 0xf1ece2, roughness: 0.6 });
    const flame = new MeshBasicMaterial({ color: 0xffc77a });
    const cr = rng(51);
    for (let i = 0; i < 22; i++) {
      const g = new Group(), h = 0.07 + cr() * 0.08;
      const c = new Mesh(new CylinderGeometry(0.022, 0.024, h, 10), wax);
      c.position.y = h / 2;
      const f = new Mesh(new SphereGeometry(0.012, 8, 6), flame);
      f.scale.set(1, 2.2, 1);
      f.position.y = h + 0.022;
      g.add(c, f);
      g.position.set(1.0 + cr() * (W - 2.0), -0.02, -2.33 - cr() * 0.18);
      g.visible = false;
      s.add(g);
      this.candles.push(g);
    }
    for (const x of [2.2, 4.0, 5.8]) {
      const l = new PointLight(0xffb066, 0, 4.5, 1.6);
      l.position.set(x, 0.25, -2.45);
      s.add(l);
      this.candleLights.push(l);
    }
  }

  /** Re-poses the years for one frame. */
  pose(y: YearsState, t: number) {
    const memorial = y.memorial ?? 0, cleared = y.cleared ?? 0, age = y.age ?? 0, down = y.down ?? 0, shop = y.shop ?? 0;
    // A shop open at the front: the shutter up, its room lit (nothing pinned to the shutter shows then).
    const tenant = Math.round(y.tenant ?? 0);
    this.shutter.visible = tenant === 0;
    this.tenants.forEach((g, i) => (g.visible = tenant === i + 1));
    this.tenantLight.intensity = tenant ? 3 : 0;
    this.stains.forEach((m, i) => (m.visible = i < 9 || tenant === 0));
    for (const it of this.items) it.obj.visible = tenant === 0 && memorial > 0 && memorial >= it.up && cleared <= it.down;
    this.scraps.forEach((m, i) => (m.visible = tenant === 0 && cleared > 0.3 + (i / this.scraps.length) * 0.6));
    // Candles: more of them lit as `candles` rises, each flame breathing a little.
    const flames = (y.candles ?? 0) * this.candles.length;
    this.candles.forEach((c, i) => (c.visible = i < flames));
    this.candleLights.forEach((l, i) => (l.intensity = clamp(flames / 8 - i * 0.5) * (1.6 + 0.25 * Math.sin(t * 7.3 + i * 2.1) * Math.sin(t * 3.1 + i))));
    // Flowers wilt: blooms greying and sinking with age.
    this.bloomMat.color.set(new Color(0xefe9df).lerp(new Color(0x6f655a), clamp(age * 1.6)));
    for (const b of this.blooms) b.mesh.scale.setScalar(1 - 0.35 * clamp(age * 1.6));
    // The front weathers.
    this.shutterMat.color.set(new Color(0xd9d6cf).lerp(new Color(0x9c978d), age));
    this.clay.color.set(new Color(CLAY).lerp(new Color(0xc2bcb1), age * 0.6));
    this.stains.forEach((m, i) => ((m.material as MeshBasicMaterial).opacity = clamp(age * 1.3 - i * 0.03) * 0.55));

    // Down: the hoarding goes up, the building comes down behind it top first, dust, rubble; the hoarding goes with the shop.
    const fence = clamp(down / 0.12) * (1 - clamp((shop - 0.05) / 0.2));
    this.fence.visible = fence > 0.01;
    this.fence.scale.y = Math.max(0.01, ease(fence));
    const k = ease(clamp((down - 0.18) / 0.62));
    this.old.visible = k < 0.999;
    this.old.scale.y = Math.max(0.001, 1 - k);
    this.rubble.visible = down > 0.35 && down < 0.97;
    const dustK = Math.sin(Math.PI * clamp((down - 0.15) / 0.8));
    const dm = this.dust.material as PointsMaterial;
    dm.opacity = 0.5 * dustK;
    this.dust.visible = dustK > 0.01;
    if (this.dust.visible) {
      const p = this.dust.geometry.getAttribute("position") as BufferAttribute, r = rng(77);
      for (let i = 0; i < p.count; i++) {
        const life = 6 + r() * 5, ph = r() * life, x0 = -0.5 + r() * (W + 1), z0 = -1.8 + r() * 8, f = ((t + ph) % life) / life;
        p.setXYZ(i, x0 + Math.sin(f * 4 + i) * 0.6, 0.2 + f * 8.5 * (1 - k * 0.5), z0 - f * 1.2);
      }
      p.needsUpdate = true;
    }

    // The shop rises, then lights.
    const rise = ease(clamp((shop - 0.15) / 0.45)), lit = ease(clamp((shop - 0.62) / 0.3));
    this.shop.visible = rise > 0.001;
    this.shop.scale.y = Math.max(0.001, rise);
    this.glass.emissiveIntensity = 0.28 * lit;
    this.sign.emissiveIntensity = 0.45 * lit;
    this.shopLight.intensity = 3.5 * lit;

    // People: fade in in turn, then fade out in turn (the last two stay).
    const n = this.people.length, here = clamp(y.visitors ?? 0) * n, left = clamp(y.gone ?? 0) * (n - 2);
    const order = [3, 0, 5, 1, 6, 4, 2];
    this.people.forEach(({ p, mats, at, k, face, seed }, i) => {
      const rank = order.indexOf(i), o = clamp(here - rank) * (1 - clamp(left - rank));
      p.root.visible = o > 0.01;
      if (!p.root.visible) return;
      for (const mat of mats) { mat.opacity = o; mat.depthWrite = o > 0.99; }
      p.root.traverse((m) => { if ((m as Mesh).isMesh) m.castShadow = o > 0.5; });
      const body = motionPose({ motion: "idle", t, seed });
      place.compose(spot.set(at[0], -0.02, at[1]), turn.setFromAxisAngle(UP, face), size.setScalar(k));
      p.root.updateMatrixWorld(true);
      posePerson(p, body.joints, body.root, place);
    });
  }
}
