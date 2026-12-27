// "Apat na letra": the Suzuki Raider 150, a mini documentary (Taglish, 9:16). Real footage is laid over by overlay.tsx; here are the 3D shots: the twin-cam
// head (two camshafts, four valves, a piston in glass), one cam and one valve, a see-through Raider, gears, a carburetor, a parking lot of Raiders, the barkada.
import { AdditiveBlending, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Group, InstancedMesh, type Material, Matrix4, Mesh, type MeshPhysicalMaterial, MeshStandardMaterial, Path, Quaternion, Shape, SphereGeometry, Vector3 } from "three";
import { clamp, land, mix, ramp, rnd, shade, std, type V3 } from "../../../moto-gas/util";
import * as raider from "../../../moto-tips/lib/bikes/raider";
import { sit } from "../../../moto-tips/lib/bikes/sit";
import { inOut, road, span, studio } from "../../../moto-tips/lib/kit";
import { board, box, cyl, glass, lathe, tube } from "../../../moto-tips/lib/props";
import { ball, chrome, piston, ringOf } from "../../../moto-tips/lib/props2";
import { type Film, type Shot, standing, type World } from "../../../moto-tips/lib/world";
import { AT, crank, crankFast, CUTS, SECONDS } from "./cues";
import { W } from "./timing.gen";

const DARK: [string, string] = ["#4a2a30", "#0c0709"], NIGHT: [string, string] = ["#2a2f3a", "#050608"], WARM: [string, string] = ["#ffd9a0", "#c8622a"], IN = 0x4aa3ff, OUT = 0xff8a2e;
const glow = (c: number, i = 1.4) => new MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 });
/** A round hole for a Shape, point by point: three 0.187 leaves out a hole drawn with absarc, without a word. */
const hole = (x: number, y: number, r: number, n = 24) => { const p = new Path(); for (let i = 0; i < n; i++) { const a = (-i / n) * 2 * Math.PI, u = x + r * Math.cos(a), v = y + r * Math.sin(a); if (i) p.lineTo(u, v); else p.moveTo(u, v); } p.closePath(); return p; };
/** A gear lying in the x-y plane, `n` teeth, bored through. */
function gear(r: number, n: number, w: number, m: MeshStandardMaterial) {
  const s = new Shape(), a = 0.02 / 1.6; for (let i = 0; i < n; i++) { const b = (i / n) * 6.283, d = 6.283 / n; for (const [k, q] of [[0, r - a], [0.18, r + a], [0.42, r + a], [0.6, r - a]] as const) { const x = Math.cos(b + d * k) * q, y = Math.sin(b + d * k) * q; if (i || k) s.lineTo(x, y); else s.moveTo(x, y); } } s.closePath();
  s.holes.push(hole(0, 0, r * 0.3, 40)); if (r > 0.075) for (let i = 0; i < 5; i++) { const b = (i / 5) * 6.283; s.holes.push(hole(Math.cos(b) * r * 0.62, Math.sin(b) * r * 0.62, r * 0.13)); }
  const g = new ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 2, curveSegments: 40 }); g.translate(0, 0, -w / 2); return new Mesh(g, m);
}
/** A cam lobe in the x-y plane, nose up. */
function lobe(r: number, lift: number, w: number, m: MeshStandardMaterial) { const s = new Shape(); for (let i = 0; i <= 120; i++) { const a = (i / 120) * 6.283, q = r + lift * Math.exp(-(((a > Math.PI ? a - 6.283 : a) / 0.52) ** 2)), x = Math.sin(a) * q, y = Math.cos(a) * q; if (i) s.lineTo(x, y); else s.moveTo(x, y); } const g = new ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 3 }); g.translate(0, 0, -w / 2); return new Mesh(g, m); }
const along = (o: Mesh) => { o.rotation.x = Math.PI / 2; return o; };

// ---- the twin-cam engine, four times life size: 62 mm across, 48.8 mm of stroke. The deck of the cylinder is y = 0 of its group. ----
const K = 4, BORE = (0.062 * K) / 2, R = (0.0488 * K) / 2, ROD = 0.3, CY = -0.512, TILT = 0.21, SX = 0.06, SZ = 0.06, REST = 0.33, BASE = 0.042, LIFT = 0.032;
const crownAt = (th: number) => { const x = R * Math.sin(th); return CY + R * Math.cos(th) + Math.sqrt(ROD * ROD - x * x) + 0.1; }, TOP = CY + R + ROD + 0.1, LOW = TOP - 2 * R;
/** How far a cam nose `a` radians from its valve pushes it, 0 to 1. */
const push = (a: number) => Math.exp(-((Math.atan2(Math.sin(a), Math.cos(a)) / 0.52) ** 2));
/** A valve standing on its seat (y = 0), its spring and its bucket. */
function valve(r: number, m: MeshStandardMaterial) {
  const g = new Group(), v = new Group(), sp = new Group(), st = std(0xc9ced4, 0.22, 0.95), head = lathe([[0, 0], [r, 0], [r, 0.006], [r * 0.82, 0.016], [0.018, 0.045], [0.0085, 0.08], [0.0085, 0.27]], m, 48), pts: Vector3[] = [];
  for (let i = 0; i <= 140; i++) { const a = (i / 140) * 6.283 * 5.5; pts.push(new Vector3(Math.cos(a) * 0.03, i / 140, Math.sin(a) * 0.03)); }
  const flat = tube(pts.map((p) => [p.x, p.y * 0.15, p.z] as V3), 0.0055, std(0x8d949c, 0.3, 0.9), 320); sp.add(flat); sp.position.y = 0.125; const cap = lathe([[0, REST - 0.002], [0.04, REST - 0.002], [0.043, REST - 0.006], [0.043, REST - 0.055], [0.039, REST - 0.055]], st, 48);
  v.add(head, cap); g.add(v, sp); return { g, set(l: number) { v.position.y = -l; sp.scale.y = 1 - l / 0.15; } };
}
function twin() {
  const root = new Group(), low = new Group(), top = new Group(), steel = std(0xb9bfc7, 0.25, 0.95), al = std(0xaab0b8, 0.42, 0.8), mats = [IN, OUT].map((c) => new MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.12, roughness: 0.32, metalness: 0.55 }));
  // bottom: glass barrel, piston, rod, crank
  const wall = new Mesh(new CylinderGeometry(BORE + 0.004, BORE + 0.004, 0.36, 64, 1, true), glass({ opacity: 0.18, color: 0xffd9c0 })); wall.position.y = -0.18; const pis = piston(BORE), rod = cyl(0.017, 0.022, 1, steel), pin = along(cyl(0.026, 0.026, 0.05, chrome())), web = along(cyl(0.13, 0.13, 0.03, std(0x59616c, 0.35, 0.85), 0, CY, -0.03, 64)), hub = along(cyl(0.03, 0.03, 0.05, chrome(), 0, CY, 0));
  low.add(wall, ringOf(BORE + 0.006, 0.0055, chrome(), 0), ringOf(BORE + 0.006, 0.0055, chrome(), -0.36), pis, rod, pin, web, hub);
  // top: for each side a shaft with two lobes, two valves, a port
  const sides = [1, -1].map((s, i) => {
    const r = i ? 0.042 : 0.048, vs = [SZ, -SZ].map((z) => { const v = valve(r, mats[i]); v.g.position.set(s * SX, 0.012, z); v.g.rotation.z = -s * TILT; top.add(v.g); return v; });
    const d = REST + BASE, c = new Group(); c.position.set(s * (SX + Math.sin(TILT) * d), 0.012 + Math.cos(TILT) * d, 0); for (const z of [SZ, -SZ]) { const l = lobe(BASE, LIFT, 0.046, mats[i]); l.position.z = z; c.add(l); } c.add(along(cyl(0.024, 0.024, 0.36, steel, 0, 0, -0.02))); const spr = gear(0.088, 26, 0.014, std(0x6e757e, 0.35, 0.9)); spr.position.z = -0.185; c.add(spr); top.add(c);
    for (const z of [0.0, 0.125]) { const p = box(0.075, 0.03, 0.026, al, c.position.x, c.position.y - 0.034, z, 0.006); top.add(p); }
    const port = new Mesh(tube([[s * 0.062, 0.02, 0], [s * 0.1, 0.055, 0], [s * 0.2, 0.09, 0], [s * 0.34, 0.1, 0]], 0.05, std(0xffffff), 60).geometry, glass({ opacity: 0.2, color: i ? OUT : IN })); port.scale.z = 1.9; top.add(port); return { vs, c, port };
  });
  // the chain that turns both
  const P = sides[0].c.position, path = new CatmullRomCurve3(([[0.13, P.y + 0.084], [0.205, P.y + 0.04], [0.21, P.y - 0.05], [0.12, 0.05], [0.055, -0.2], [0.045, CY + 0.02], [0, CY - 0.05], [-0.045, CY + 0.02], [-0.055, -0.2], [-0.12, 0.05], [-0.21, P.y - 0.05], [-0.205, P.y + 0.04], [-0.13, P.y + 0.084], [0, P.y + 0.084]] as [number, number][]).map(([x, y]) => new Vector3(x, y, -0.185)), true, "centripetal"), NL = 96, links = new InstancedMesh(box(0.016, 0.012, 0.016, std(0x3c4148, 0.35, 0.9), 0, 0, 0, 0.002).geometry, std(0x3c4148, 0.35, 0.9), NL); links.frustumCulled = false; const len = path.getLength();
  // what goes in, what comes out
  const N = 170, flows = [0, 1].map((i) => { const m = new InstancedMesh(new SphereGeometry(0.0068, 8, 6), new MeshStandardMaterial({ color: i ? OUT : IN, emissive: i ? 0xff6a10 : 0x2a8cff, emissiveIntensity: 0.9, roughness: 0.6 }), N); m.frustumCulled = false; top.add(m); return m; }), q = rnd(8), seeds = Array.from({ length: N }, () => [q(), q() * 2 - 1, q() * 2 - 1, q()]);
  root.add(low, top, links); shade(root); const M = new Matrix4(), Q = new Quaternion(), Z = new Vector3(0, 0, 1), one = new Vector3(1, 1, 1);
  return { root, low, top, links, mats, sides, set(th: number, flow: [number, number] = [0, 0]) {
    const x = R * Math.sin(th), c = crownAt(th), py = CY + R * Math.cos(th); pis.position.set(0, c - BORE * 1.35, 0); pis.rotation.y = 0.25; span(rod, [x, py, 0.03], [0, c - BORE * 0.86, 0]); pin.position.set(x, py, 0.03);
    sides.forEach(({ vs, c: cam }, i) => { const s = i ? -1 : 1, a = th / 2 - s * 0.97, l = push(a); cam.rotation.z = (i ? Math.PI + TILT : Math.PI - TILT) - a; vs.forEach((v) => v.set(LIFT * l));
      seeds.forEach(([u0, b, d, o], n) => { const u = (((i ? 1 : 1) * th * 0.32 + u0) % 1 + 1) % 1, on = flow[i] * clamp((l - 0.12) * 1.6) * (o < 0.9 ? 1 : 0.6); let p: V3; const k = i ? 1 - u : u, z = d > 0 ? SZ : -SZ;
        if (k < 0.55) { const j = k / 0.55; p = [s * mix(0.4, 0.09, j), mix(0.1, 0.045, j * j) + b * 0.028, z * mix(1, 1, j) + (d - Math.sign(d) * 0.5) * 0.05]; } else { const j = (k - 0.55) / 0.45; p = [s * mix(0.09, -0.02 + b * 0.09, j), mix(0.03, Math.min(-0.03, mix(-0.03, c + 0.01, Math.abs(d))), j), mix(z, d * 0.1, j)]; }
        const g = on * (0.7 + 0.6 * o); M.makeScale(g, g, g); M.setPosition(...p); flows[i].setMatrixAt(n, M); }); flows[i].instanceMatrix.needsUpdate = true; });
    for (let i = 0; i < NL; i++) { const u = (((i / NL - (th / 2) * 0.088 / len) % 1) + 1) % 1, p = path.getPointAt(u), g = path.getTangentAt(u); Q.setFromAxisAngle(Z, Math.atan2(g.y, g.x)); M.compose(p, Q, one); links.setMatrixAt(i, M); } links.instanceMatrix.needsUpdate = true;
  } };
}

function make(w: World): Record<string, Shot> {
  const steel = std(0xb9bfc7, 0.25, 0.95), hero = w.S(twin()), M = new Matrix4(), Y = 0.66;
  // ---- one cam, one valve ----
  const solo = w.S(new Group()), sv = valve(0.048, std(0xc9ced4, 0.22, 0.95)), sm = new MeshStandardMaterial({ color: 0xffc21f, emissive: 0xffa000, emissiveIntensity: 0.15, roughness: 0.3, metalness: 0.6 }), scam = new Group(), seat = new Group(); { const sh = along(cyl(0.024, 0.024, 0.34, steel)); scam.add(lobe(BASE, LIFT, 0.05, sm), sh); scam.position.y = REST + BASE; const rim = lathe([[0.049, -0.004], [0.075, -0.004], [0.075, 0.03], [0.058, 0.03], [0.049, -0.004]], std(0xaab0b8, 0.42, 0.8), 64), guide = lathe([[0.0095, 0.09], [0.02, 0.09], [0.02, 0.13], [0.0095, 0.13], [0.0095, 0.09]], std(0xd0a03a, 0.3, 0.9), 32); seat.add(rim, guide); solo.add(sv.g, scam, seat); shade(solo); }
  const one = (th: number) => { w.show(solo); solo.position.set(0, 0.12, 0); solo.scale.setScalar(1); scam.rotation.z = Math.PI - th; sv.set(LIFT * push(th)); };
  const twinAt = (th: number, o: { flow?: [number, number]; low?: boolean; top?: boolean; chain?: boolean; at?: V3; turn?: number; hi?: [number, number] } = {}) => { w.show(hero); hero.root.position.set(...(o.at ?? [0, Y, 0])); hero.root.rotation.set(0, o.turn ?? 0, 0); hero.root.scale.setScalar(1); hero.low.visible = o.low ?? true; hero.top.visible = o.top ?? true; hero.links.visible = o.chain ?? o.top ?? true; hero.set(th, o.flow); hero.mats.forEach((m, i) => { m.emissiveIntensity = 0.12 + 0.9 * (o.hi?.[i] ?? 0); }); };
  // ---- Raiders: one to see through, one black, a parking lot ----
  const bike = w.motor("raider", "studio"), skins: { m: MeshPhysicalMaterial; o: number }[] = []; { const seen = new Set<unknown>(); bike.root.traverse((o) => { const x = o as Mesh; if (!x.isMesh || seen.has(x.material)) return; seen.add(x.material); const m = x.material as MeshPhysicalMaterial; skins.push({ m, o: m.opacity }); }); }
  const skin = (g: number) => { for (const { m, o } of skins) { const see = g > 0.01 || o < 1; if (m.transparent !== see) { m.transparent = see; m.needsUpdate = true; } m.opacity = mix(o, Math.min(o, 0.15), g); m.depthWrite = g < 0.5; } };
  const heart = w.S(twin()), heat = glow(0xffa22e, 1.3); heart.root.traverse((o) => { const x = o as Mesh; if (x.isMesh && !(x.material as Material).transparent && !(x as InstancedMesh).isInstancedMesh) x.material = heart.mats.includes(x.material as MeshStandardMaterial) ? heat : x.material; });
  const see = (t: number, s: number, open: number) => { w.lit([0, 0.6, 0], 1.7, 3.6); w.show(bike, heart); const g = ramp(t, open, open + 0.4); skin(g); heart.root.position.set(-0.075, 0.43, 0); heart.root.rotation.set(0, 0, 0.62); heart.root.scale.setScalar(Math.max(0.01, g) * 0.36); heart.set(s * 12); w.glowS.position.set(-0.15, 0.5, 0.25); w.glowS.intensity = 1.6 * g; w.glowS.color.set(0xffa22e); };
  const dark = w.motor("raider", "studio", 0x08090a);
  { const seen = new Map<Material, Material>(); dark.root.traverse((o) => { const x = o as Mesh; if (!x.isMesh) return; const m = x.material as MeshStandardMaterial; let c = seen.get(m) as MeshStandardMaterial | undefined; if (!c) { c = m.clone(); const h = { h: 0, s: 0, l: 0 }; c.color.getHSL(h); if (c.map) c.color.multiplyScalar(0.1); else if (h.s > 0.45 || h.l > 0.55) c.color.set(h.l > 0.55 ? 0x2b2d31 : 0x0d0d0f); seen.set(m, c); } x.material = c; }); }
  const lot = w.S(new Group()), NB = 240, tint = [0xffffff, 0xff9a90, 0x8fb4ff, 0xffffff, 0xb8b8b8, 0xffd27a]; { const src = w.motor("raider", "studio"), H = new Matrix4(), q = rnd(12); src.root.updateMatrixWorld(true); const inv = src.root.matrixWorld.clone().invert(), spots = Array.from({ length: NB }, (_, i) => { const c = i % 12, r = Math.floor(i / 12); return new Matrix4().makeRotationY(Math.PI / 2 + (q() - 0.5) * 0.09).setPosition((c - 5.5) * 0.86 + (q() - 0.5) * 0.05, 0, (r - 9.5) * 2.15 + (q() - 0.5) * 0.12); }), hue = spots.map(() => tint[Math.floor(q() * 6)]);
    src.root.traverse((o) => { const x = o as Mesh; if (!x.isMesh) return; const mt = x.material as MeshPhysicalMaterial; if (mt.transparent) return; const im = new InstancedMesh(x.geometry, mt, NB); im.frustumCulled = false; H.multiplyMatrices(inv, x.matrixWorld); spots.forEach((p, i) => { M.multiplyMatrices(p, H); im.setMatrixAt(i, M); im.setColorAt(i, new (mt.color.constructor as typeof import("three").Color)(mt.map ? hue[i] : 0xffffff)); }); im.castShadow = true; im.receiveShadow = true; lot.add(im); }); }
  /** The parking lot from the air: from `h0` metres up to `h1`, turning slowly. */
  const aerial = (h0: number, h1: number, a0: number, a1: number): Shot["cam"] => (t, s, k) => { const h = mix(h0, h1, inOut(k)), a = mix(a0, a1, k); return { pos: [Math.sin(a) * h * 0.42, h, Math.cos(a) * h * 0.42], look: [0, 0, 0], fov: 38 }; };
  // ---- a carburetor, the injector ----
  const carb = w.S(new Group()); { const al = std(0xb4bac1, 0.38, 0.85), k = std(0x1b1c1f, 0.5), br = std(0xd0a03a, 0.3, 0.9), thr = lathe([[0.034, -0.1], [0.05, -0.1], [0.05, -0.07], [0.043, -0.06], [0.043, 0.05], [0.05, 0.075], [0.064, 0.095], [0.066, 0.1], [0.058, 0.1], [0.036, 0.06], [0.034, -0.1]], al, 48); thr.rotation.z = Math.PI / 2; carb.add(thr, cyl(0.034, 0.034, 0.1, al, 0, 0.07, 0, 40), cyl(0.038, 0.038, 0.022, k, 0, 0.128, 0, 40), cyl(0.008, 0.008, 0.05, k, 0, 0.16, 0, 16), box(0.105, 0.022, 0.09, al, 0, -0.05, 0, 0.006), box(0.09, 0.055, 0.078, al, 0, -0.088, 0, 0.012), cyl(0.012, 0.012, 0.016, br, 0, -0.122, 0, 6), tube([[0.03, -0.045, 0.045], [0.05, -0.03, 0.09], [0.12, -0.05, 0.12]], 0.007, k, 40)); for (const x of [-0.04, 0.04]) carb.add(cyl(0.005, 0.005, 0.012, br, x, -0.036, 0.034, 8)); shade(carb); }
  const carbs = (t: number, from: number) => { w.lit([0, 0.2, 0], 0.5, 3.4); w.show(carb); carb.position.set(0, 0.22, 0); carb.rotation.y = 0.35 * (t - from); carb.scale.setScalar(0.4 + 0.6 * land(t, from, 0.2)); };
  const inj = w.S(new Group()); { const y = std(0xc22a1e, 0.35), m = chrome(), k = std(0x17181a, 0.5); inj.add(cyl(0.024, 0.024, 0.08, y, 0, 0.12, 0), cyl(0.013, 0.016, 0.05, m, 0, 0.05, 0), cyl(0.006, 0.01, 0.026, m, 0, 0.013, 0), cyl(0.017, 0.017, 0.03, m, 0, 0.172, 0)); const plug = cyl(0.014, 0.014, 0.05, k, 0.028, 0.14, 0); plug.rotation.z = -0.9; inj.add(plug); shade(inj); }
  const mist = w.S(new InstancedMesh(new SphereGeometry(0.0042, 8, 6), new MeshStandardMaterial({ color: 0xffc66b, emissive: 0xff9a2e, emissiveIntensity: 0.9, transparent: true, opacity: 0.85, blending: AdditiveBlending, depthWrite: false }), 260)); mist.frustumCulled = false;
  // ---- six gears on a shaft ----
  const gears = w.S(new Group()), wheels = [0.068, 0.08, 0.092, 0.104, 0.116, 0.128].map((r, i) => { const g = gear(r, Math.round(r * 230), 0.034, std(0xb9bfc7, 0.28, 0.92)); g.rotation.y = Math.PI / 2; const h = new Group(); h.add(g); h.position.x = -0.225 + i * 0.09; gears.add(h); return h; }); { const s = cyl(0.02, 0.02, 0.62, chrome()); s.rotation.z = Math.PI / 2; gears.add(s); shade(gears); }
  // ---- two intake valves, two pistons' worth of lines ----
  const v22 = valve(0.044, std(0xc9ced4, 0.22, 0.95)), v24 = valve(0.048, new MeshStandardMaterial({ color: 0xffc21f, emissive: 0xffa000, emissiveIntensity: 0.15, roughness: 0.3, metalness: 0.6 })); for (const v of [v22, v24]) { w.S(v.g); shade(v.g); }
  const Yl = 0xffd21f, lines = [0, 1].map(() => w.S(cyl(0.0035, 0.0035, 1, glow(Yl, 1.8)))), post = w.S(cyl(0.0035, 0.0035, 1, glow(Yl, 1.8))), across = w.S(cyl(0.0035, 0.0035, 1, glow(Yl, 1.8))), tips = [0, 1, 2, 3].map((i) => { const c = w.S(new Mesh(new CylinderGeometry(0, 0.013, 0.032, 20), glow(Yl, 1.8))); c.rotation.z = [0, Math.PI, -Math.PI / 2, Math.PI / 2][i]; return c; });
  const rule = (t: number) => { lines.forEach((l, i) => { const k = ramp(t, AT.rule + 0.45 + i * 0.15, AT.rule + 0.75 + i * 0.15), y = Y + (i ? LOW : TOP); span(l, [-0.19, y, 0.13], [mix(-0.19, 0.15, k), y, 0.13]); if (k > 0.9) { span(post, [-0.165, Y + LOW + 0.02, 0.13], [-0.165, Y + TOP - 0.02, 0.13]); w.show(post, tips[i]); tips[i].position.set(-0.165, Y + (i ? LOW + 0.016 : TOP - 0.016), 0.13); } }); const k = land(t, AT.rule, 0.3); if (k > 0.05) { span(across, [-BORE * k, Y + 0.06, 0], [BORE * k, Y + 0.06, 0]); w.show(across, tips[2], tips[3]); tips[2].position.set((BORE - 0.014) * k, Y + 0.06, 0); tips[3].position.set(-(BORE - 0.014) * k, Y + 0.06, 0); } };
  // ---- the barkada, each with a letter; the other side says something else ----
  const shirts = [0xe0342b, 0xf2efe6, 0x2a6fd0, 0xffc21f], who = shirts.map((shirt, i) => w.person({ shirt, bare: true, hair: [0x17110d, 0x3a2416, 0x17110d, 0x24160e][i] }, "studio")), put = who.map((p) => w.actor(p, "studio")), cards = [["D", "Di"], ["O", "Own"], ["H", "Hiram"], ["C", "Cousin"]].map(([a, b], i) => { const g = w.S(new Group()), f = board([a], 0.36, 0.36, "#fbf7ee", ["#c4120f", "#15171c", "#15171c", "#15171c"][i], 0.86, "#c4120f"), k = board([b], 0.36, 0.36, "#ffd21f", "#15171c", b.length > 3 ? (b.length > 5 ? 0.25 : 0.31) : 0.42, "#15171c"); k.rotation.y = Math.PI; g.add(f, k); return g; });
  const SPOT = [-0.84, -0.28, 0.28, 0.84], FACE = Math.PI / 2;
  /** Four friends in a row behind the Raider; `look` turns heads, `flip` turns the cards over (0..1 each). */
  const tropa = (t: number, o: { flip?: number[]; hush?: number; shrug?: number; bike?: boolean } = {}) => { w.lit([0, 0.9, 0], 1.9, 3.4); if (o.bike !== false) { w.show(bike); skin(0); bike.root.position.set(0, 0, 0.62); }
    SPOT.forEach((x, i) => { const f = o.flip?.[i] ?? 0, b = 0.012 * Math.sin(t * 5 + i * 1.3), h = 1.24 + b + 0.09 * Math.sin(Math.PI * f), sh = o.shrug ?? 0; put[i](standing(0, 0, { nod: 0.04 + 0.05 * Math.sin(t * 3 + i * 2), turn: 0.35 * Math.sin(t * 1.6 + i * 1.9) * (1 + sh), hip: [0, 0.9 + b * 0.5, 0], handL: [-0.27, h - 0.05, 0.185], handR: [-0.27, h - 0.05, -0.185], grip: 0.9 }), [x, 0, -0.35], FACE); w.show(cards[i]); cards[i].position.set(x, h, -0.35 + 0.3); cards[i].rotation.set(-0.06, Math.PI * f, 0.04 * Math.sin(t * 2.3 + i)); }); };
  const own = w.unit(bike, [who[0]], "studio"); void own;
  // ---- one cam and two valves: the Raider J's kind of engine, a rocker arm on each side of the cam ----
  const jay = w.S(twin()), jt = new Group(), jv = [0.052, 0.045].map((r, i) => { const v = valve(r, hero.mats[i].clone()); v.g.position.set((i ? -1 : 1) * 0.062, 0.012, 0); v.g.rotation.z = (i ? 1 : -1) * 0.24; jt.add(v.g); return v; }), jc = new Group(), arms = [1, -1].map((x) => { const g = new Group(); g.position.set(x * 0.1, 0.415, 0); g.add(tube([[-x * 0.05, 0.045, 0], [0, 0.022, 0], [x * 0.043, -0.066, 0]], 0.015, steel), along(cyl(0.02, 0.02, 0.09, chrome()))); jt.add(g); return g; });
  { jc.position.y = 0.41; const l = lobe(0.05, 0.026, 0.05, sm); jc.add(l, along(cyl(0.022, 0.022, 0.3, steel, 0, 0, -0.02))); const g = gear(0.09, 28, 0.014, std(0x6e757e, 0.35, 0.9)); g.position.z = -0.17; jc.add(g); jt.add(jc); jay.root.remove(jay.top, jay.links); jay.root.add(jt); shade(jt); }
  const single = (th: number) => { w.show(jay); jay.root.position.set(0, Y, 0); jay.set(th); jc.rotation.z = -th / 2; [1, -1].forEach((x, i) => { const l = push(th / 2 - x * 0.97); jv[i].set(LIFT * 0.9 * l); arms[i].rotation.z = -x * 0.5 * l; }); };
  // ---- the ride from Tacloban ----
  const ride = [undefined, 0xb0170f, 0x1b4fa8].map((c, i) => w.unit(w.motor("raider", "street", c), [w.person({ shirt: [0xe0342b, 0x2a6fd0, 0xf2efe6][i], helmet: [0x15171c, 0xf2f2f2, 0xc4120f][i] })], "street"));
  const still: Shot = { bg: DARK, cam: (t, s, k) => studio(t, k, 2, {}), draw() {} };
  const head = (d: [number, number], y: [number, number], az: [number, number], el: [number, number], draw: Shot["draw"], x = 0): Shot => ({ bg: DARK, cam: (t, s, k) => studio(t, k, mix(d[0], d[1], inOut(k)), { x, y: Y + mix(y[0], y[1], inOut(k)), az, el, push: 0 }), draw });
  return {
    ...Object.fromEntries(["una", "flick", "stick", "letra", "y04", "y04b", "fxr", "y09", "mukha", "ulo", "y16", "y17", "rad", "hp", "sabay", "gsx", "gsx2", "y25", "y25b", "clutch", "pro", "abs", "susi", "dalawa", "hingal", "buo", "gilid", "tcarb", "tfi", "balik"].map((n) => [n, still])),
    tropa: { bg: WARM, cam: (t, s, k) => studio(t, k, 5.9, { y: 1.02, az: [-0.22, -0.05], el: [0.08, 0.05] }), draw: (t) => tropa(t) },
    ano: { bg: WARM, cam: (t, s, k) => studio(t, k, 5.2, { y: 1.12, az: [0.18, 0.02], el: [0.05, 0.03] }), draw: (t) => tropa(t, { shrug: 1 }) },
    baliktad: { bg: DARK, cam: (t, s, k) => studio(t, k, 2.6, { x: -0.1, y: 0.62, az: [-0.5, -0.3], el: [0.08, 0.06] }), draw() { w.lit([0, 0.6, 0], 1.6, 3); w.show(bike); skin(0); } },
    carb3: { bg: DARK, cam: (t, s, k) => studio(t, k, 0.95, { y: 0.23, az: [-0.7, -0.4], el: [0.22, 0.14] }), draw: (t) => carbs(t, CUTS.carb3) },
    six: { bg: DARK, cam: (t, s, k) => studio(t, k, 1.75, { y: 0.38, az: [-0.75, -0.35], el: [0.2, 0.14] }), draw(t, s) { w.lit([0, 0.3, 0], 0.8, 3.6); w.show(gears); gears.position.set(0, 0.34, 0); wheels.forEach((g, i) => { const k = land(t, CUTS.six + 0.02 + i * 0.1, 0.26); g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)); g.rotation.x = s * 3.4; ((g.children[0] as Mesh).material as MeshStandardMaterial).color.set(i === 5 ? 0xffc21f : 0xb9bfc7); }); } },
    same: head([2.15, 2.0], [-0.08, -0.09], [-0.12, 0.05], [0.06, 0.04], (t) => { w.lit([0, 0.6, 0], 1.0, 3.6); twinAt(crank(t), { top: false }); rule(t); }),
    cmali: { bg: DARK, cam: (t, s, k) => studio(t, k, 1.3, { y: 0.31, az: [-0.5, -0.3], el: [0.2, 0.14] }), draw: (t) => carbs(t, CUTS.cmali) },
    cam: { bg: DARK, cam: (t, s, k) => studio(t, k, 1.6, { y: 0.425, az: [-0.95, -0.6], el: [0.16, 0.1] }), draw(t) { w.lit([0, 0.4, 0], 0.7, 3.6); one(crank(t) * 0.6); } },
    umbok: { bg: DARK, cam: (t, s, k) => studio(t, k, 1.1, { y: 0.49, az: [-0.25, -0.1], el: [0.05, 0.03] }), draw(t) { w.lit([0, 0.4, 0], 0.7, 3.6); one(crank(t) * 0.6); } },
    bukas: { bg: DARK, cam: (t, s, k) => studio(t, k, 1.5, { y: 0.446, az: [-0.3, -0.12], el: [0.04, 0.02] }), draw(t) { w.lit([0, 0.4, 0], 0.7, 3.6); one(crank(t) * 0.75); } },
    hmali: { bg: DARK, cam: (t, s, k) => studio(t, k, 2.3, { x: -0.5, y: 0.98, az: [-1.25, -1.05], el: [0.04, 0.03] }), draw(t) { w.lit([0, 0.6, 0], 1.6, 2.4); w.show(bike); skin(0); const g = clamp((t - W.h[0] - 0.95) / 0.12); w.glowS.position.set(-0.85, 0.78, 0.0); w.glowS.color.set(0xfff0cc); w.glowS.intensity = 2.2 * g; } },
    xray: { bg: DARK, cam: (t, s, k) => studio(t, k, mix(4.2, 2.9, inOut(k)), { x: -0.05, y: mix(0.95, 0.82, inOut(k)), az: [-0.6, -0.2], el: [0.09, 0.05], push: 0 }), draw: (t, s) => see(t, s, AT.open) },
    bahay: head([2.3, 2.05], [0.27, 0.28], [-0.75, -0.35], [0.4, 0.24], (t) => { w.lit([0, 0.9, 0], 0.9, 3.6); twinAt(crank(t), { hi: [0.35, 0.35] }); }),
    dami: { bg: ["#7f8894", "#4c525b"], cam: aerial(3.2, 17, 0.5, 0.1), lift: 0, draw() { w.lit([0, 0, 0], 13, 3); w.show(lot); } },
    omali: { bg: ["#7f8894", "#4c525b"], cam: aerial(9, 7.4, -0.5, -0.35), lift: 0, draw() { w.lit([0, 0, 0], 9, 3); w.show(lot); } },
    tac: { speed: () => 13, soft: 3, cam: (t, s, k) => road(t, k, 6.6, { az: [-0.62, -0.42], x: 0.9, y: 0.85, push: 0.05 }), draw(t) { w.hapon(); w.sun([0.6, 0, 0], 4); ride.forEach((u, i) => u.place([sit(u.m, { turn: i === 1 ? 0.3 : 0 })], { at: [[-0.35, 0.95, 2.2][i], 0, [0.5, -0.8, 0.3][i]], lean: 0.02 * Math.sin(t * 1.7 + i * 2) })); } },
    over: head([2.15, 2.05], [0.29, 0.29], [-0.35, -0.2], [0.2, 0.12], (t) => { w.lit([0, 0.9, 0], 0.9, 3.6); twinAt(crank(t), { hi: [0.8, 0.8] }); }),
    patong: head([2.25, 1.95], [0.29, 0.29], [-0.9, -0.6], [0.55, 0.4], (t) => { w.lit([0, 0.9, 0], 0.9, 3.6); twinAt(crank(t), { hi: [0.5, 0.5] }); }),
    ibabaw: head([2.05, 1.95], [0.29, 0.29], [-0.15, 0], [0.05, 0.03], (t) => { w.lit([0, 0.9, 0], 0.9, 3.6); twinAt(crank(t)); }),
    inj: { bg: DARK, cam: (t, s, k) => studio(t, k, 1.5, { x: 0.0, y: 0.43, az: [-0.3, 0.1], el: [0.08, 0.05] }), draw(t) { w.lit([0, 0.25, 0], 0.7, 3.4); w.show(inj, mist); inj.position.set(-0.07, 0.4, 0); inj.rotation.z = 0.5; inj.scale.setScalar(1.35); const ax = Math.sin(0.5), ay = -Math.cos(0.5); for (let i = 0; i < 260; i++) { const a = i * 2.39996, q = Math.sqrt((i % 97) / 97), v = (t - AT.spray) * 2.2 - i / 260, u = ((v % 1) + 1) % 1, on = v > 0 && Math.sin((t * 2.2 - u) * 12.566) > -0.45 ? 1 : 0, d = 0.012 + u * 0.33, r = d * 0.34 * q, z = on * (1.5 - u); M.makeScale(z, z, z); M.setPosition(-0.07 + ax * d + Math.cos(a) * r * -ay, 0.4 + ay * d + Math.cos(a) * r * ax, Math.sin(a) * r); mist.setMatrixAt(i, M); } mist.instanceMatrix.needsUpdate = true; } },
    valves: { bg: DARK, cam: (t, s, k) => studio(t, k, 1.12, { y: 0.265, az: [-0.2, 0.02], el: [-0.3, -0.2] }), draw(t) { w.lit([0, 0.2, 0], 0.6, 3.6); w.show(v22.g, v24.g); for (const v of [v22, v24]) v.set(0); const k = land(t, AT.wide, 0.35), q = mix(0.044 / 0.048, 1, k) * (1 + 0.12 * Math.sin(Math.PI * clamp((t - AT.wide) / 0.35))); v22.g.position.set(-0.075, 0.03, 0); v24.g.position.set(0.075, 0.03, 0); v24.g.scale.set(q, 1, q); } },
    ilan: { bg: ["#7f8894", "#4c525b"], cam: aerial(5, 20, -0.7, -0.2), lift: 0, draw() { w.lit([0, 0, 0], 14, 3); w.show(lot); } },
    shadow: { bg: ["#3a3d44", "#020203"], cam: (t, s, k) => studio(t, k, 4.2, { y: 0.8, az: [-0.9, -0.3], el: [0.09, 0.05], push: 0.18 }), draw(t, s) { w.lit([0, 0.6, 0], 1.7, mix(0.0, 1.6, ramp(t, W.y26[1] - 0.35, W.y26[1] + 0.35))); w.stage.environmentIntensity = mix(0.1, 0.5, ramp(t, W.y26[1] - 0.35, W.y26[1] + 0.35)); w.show(dark); void s; } },
    kulang: { bg: NIGHT, cam: (t, s, k) => studio(t, k, mix(2.6, 2.35, inOut(k)), { y: Y + 0.29, az: [0.35, 0.1], el: [0.05, 0.03], push: 0 }), draw(t) { w.lit([0, 0.7, 0], 1.0, 1.2); twinAt(crank(t)); w.stage.environmentIntensity = 0.28; } },
    rj: head([3.0, 2.8], [0.17, 0.17], [-0.45, -0.25], [0.14, 0.08], (t) => { w.lit([0, 0.7, 0], 1.0, 3.4); single(crank(t)); }),
    rj2: head([2.0, 1.85], [0.25, 0.25], [-0.35, -0.12], [0.16, 0.08], (t) => { w.lit([0, 0.9, 0], 0.9, 3.6); single(crank(t)); }),
    dcam: head([2.0, 1.8], [0.27, 0.28], [-0.55, -0.3], [0.42, 0.3], (t) => { w.lit([0, 0.9, 0], 0.9, 3.6); const b = (a: number) => land(t, a, 0.2); twinAt(crank(t), { hi: [b(CUTS.dcam + 0.1), b(CUTS.dcam + 0.35)] }); }),
    apat: head([1.9, 1.75], [0.31, 0.3], [-0.42, -0.25], [-0.42, -0.34], (t) => { w.lit([0, 0.7, 0], 0.9, 3.6); w.stage.environmentIntensity = 0.95; twinAt(crank(t), { low: false, chain: false, hi: [0.5, 0.5] }); }),
    pasok: head([2.15, 2.0], [0.2, 0.2], [0.28, 0.16], [0.06, 0.04], (t) => { w.lit([0, 0.8, 0], 0.9, 3.4); twinAt((t - CUTS.pasok) * 2.7 - 0.2, { flow: [1, 0], hi: [0.8, 0] }); }),
    labas: head([2.0, 2.1], [0.2, 0.2], [-0.16, -0.28], [0.06, 0.04], (t) => { w.lit([0, 0.8, 0], 0.9, 3.4); twinAt(8.6 + (t - CUTS.labas) * 2.8, { flow: [0, 1], hi: [0, 0.8] }); }),
    rev: head([2.6, 2.45], [0.12, 0.12], [-0.45, -0.3], [0.1, 0.08], (t) => { w.lit([0, 0.8, 0], 0.9, 3.4); twinAt(crank(CUTS.bilis) - (CUTS.bilis - t) * 15, { hi: [0.35, 0.35] }); }),
    bilis: head([2.4, 1.95], [0.22, 0.27], [-0.3, 0.1], [0.1, 0.04], (t) => { w.lit([0, 0.8, 0], 0.9, 3.4); twinAt(crankFast(t), { flow: [1, 1], hi: [0.35, 0.35] }); }),
    joke: { bg: WARM, cam: (t, s, k) => studio(t, k, 5.9, { y: 1.06, az: [0.12, 0.02], el: [0.07, 0.05] }), draw: (t) => tropa(t) },
    diown: { bg: WARM, cam: (t, s, k) => studio(t, k, 5.5, { y: 1.1, az: [-0.05, 0.04], el: [0.05, 0.04] }), draw: (t) => tropa(t, { flip: AT.flip.map((a) => inOut(clamp((t - a) / 0.28))) }) },
    pinsan: { bg: WARM, cam: (t, s, k) => studio(t, k, 6.2, { x: 0.12, y: 1.05, az: [0.05, 0.16], el: [0.05, 0.04] }), draw: (t, s) => hiram(t, s) },
    hiram: { bg: WARM, cam: (t, s, k) => studio(t, k, 5.9, { x: 0.12, y: 1.02, az: [0.2, 0.08], el: [0.05, 0.04] }), draw: (t, s) => hiram(t, s) },
  };
  /** The owner on his Raider, and the cousin with an open palm. */
  function hiram(t: number, s: number) { w.lit([0, 0.8, 0], 1.7, 3.4); skin(0); w.show(bike); const g = clamp(s / 0.25), beg = 0.03 * Math.sin(t * 9); own.place([sit(bike, { turn: 0.75 * g, nod: 0.12 }, true)], { at: [0.28, 0, 0] }); put[3](standing(0, 0, { nod: 0.1 + 0.08 * Math.sin(t * 6), lean: 0.1, handL: [-0.42, 1.12 + beg, 0.12], handR: [-0.1, 1.0, -0.24], grip: 0 }), [-0.78, 0, 0.5], Math.PI * 0.84); }
}
export const film: Film = { SECONDS, CUTS, CAPTIONS: [], bikes: { raider }, make }; // captions: overlay.tsx, over the footage
