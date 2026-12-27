// "Ang pasan ng pantra": the Honda TMX, a mini documentary (Taglish, 9:16). Real photos are laid over by overlay.tsx; here are the 3D shots:
// a market scale big enough for a tricycle, chain drives, shock absorbers, pushrods, a family of 1974, a cafe racer.
import { EdgesGeometry, Group, LineBasicMaterial, LineSegments, Mesh, MeshPhysicalMaterial, type MeshStandardMaterial, Object3D } from "three";
import type { Pose, Rider } from "../../../moto-gas/rider";
import { clamp, land, mix, print, ramp, shade, std, type V3, wave } from "../../../moto-gas/util";
import { behind, sit } from "../../../moto-tips/lib/bikes/sit";
import * as tmx from "../../../moto-tips/lib/bikes/tmx";
import * as trike from "../../../moto-tips/lib/bikes/trike";
import { drop, hit, inOut, span, studio } from "../../../moto-tips/lib/kit";
import { box, cyl, tube } from "../../../moto-tips/lib/props";
import { ball, chrome, Confetti, maleta, ringOf } from "../../../moto-tips/lib/props2";
import { bata, saUlo } from "../../../moto-tips/lib/stage";
import { type Film, go, type Shot, standing, trail, type World } from "../../../moto-tips/lib/world";
import { kape } from "../../../moto-tips/films/baha/props";
import { sako } from "../../../moto-tips/films/neutral/props";
import { gulay } from "../../../moto-tips/films/trike/props";
import * as cafe from "./cafe";
import { AT, crank, CUTS, kilos, SECONDS } from "./cues";
import { Chain, gear, glow, loop, mill, ohc, ohv, shock, timbangan, TOP } from "./things";
import { W } from "./timing.gen";

const P = Math.PI, HAPON: [string, string] = ["#f2c879", "#a8541f"], DARK: [string, string] = ["#46505f", "#0d1015"], BERDE: [string, string] = ["#5f9c8b", "#12302b"], LUMA: [string, string] = ["#d9b98a", "#5a3a22"];
const up = (p: Pose, h: number, x = 0): Pose => { const v = (a: V3): V3 => [a[0] + x, a[1] + h, a[2]]; return { ...p, hip: v(p.hip), handL: v(p.handL), handR: v(p.handR), footL: v(p.footL), footR: v(p.footR) }; };
function make(w: World): Record<string, Shot> {
  const tao = (shirt: number, hair?: number, where: "street" | "studio" = "studio") => w.person({ bare: true, shirt, hair, shoes: 0x2a2c30 }, where);
  const T = w.motor("trike", "studio"), driver = w.person({ shirt: 0xe8b23a, helmet: 0xc4161c }, "studio"), five = [0x2f9e8b, 0xe06a4a, 0x5b7fd0, 0xf0e6d0, 0x9a5fb0].map((c, i) => tao(c, [0x17110d, 0x2a1a10, 0x17110d, 0x3a3634, 0x17110d][i])), UT = w.unit(T, [driver, ...five], "studio");
  const sc = w.S(timbangan()), bag = w.S(maleta()), M = w.motor("tmx", "studio"), itim = w.motor("itim", "studio"), asul = w.motor("asul", "studio"), C = w.motor("cafe", "studio"), berde = w.motor("berde", "studio"), rows = [0, 1, 2, 3, 4].map(() => w.another(M, "studio"));
  const side = T.parts!.side, S = trike.SEATS;
  const upuan = (i: number, t: number): Pose => { const s = S[i], z = s.hip[2]; return standing(0, 0, { hip: s.hip, lean: 0.03, handL: [s.hand[0], s.hand[1], z + s.hand[2]], handR: [s.hand[0], s.hand[1], z - s.hand[2]], footL: [s.foot[0], s.foot[1], z + s.foot[2]], footR: [s.foot[0], s.foot[1], z - s.foot[2]], turn: 0.2 * wave(t, 0.5, i * 2) }); };
  /** The tricycle on the scale, as loaded as it is at `t`: things drop on one by one, and fly off again later. */
  const rig = (t: number, turn = 0) => {
    w.lit([0, 1.6, -0.3], 2.7, 3.2); w.show(sc); const y = TOP + sc.set(kilos(t)) + 0.004, off = t >= CUTS.isip && t < CUTS.ayun, on = t >= CUTS.sidecar && t < CUTS.isip;
    /** Height above its place, or null when it isn't there. */
    const place = (inAt: number, outAt: number, h: number): number | null => { if (on) { const d = drop(t, inAt, h, 0.28); return d.on ? d.y : null; } if (off) { const u = Math.max(0, t - outAt), q = 0.35 * u + 7.5 * u * u; return q < 3.4 ? q : null; } return null; };
    const s = place(AT.side, AT.sideOff, 1.7); side.visible = s !== null; side.position.set(0, s ?? 0, 0); side.rotation.x = s && s > 0.02 ? 0.05 * Math.min(1, s) : 0;
    const a = place(AT.driver, AT.off[1], 1.5), who = [a, ...AT.five.map((at, i) => place(at, AT.off[Math.min(5, 2 + i)], 1.4))];
    UT.place(who.map((h, i) => (h === null ? undefined : up(i ? upuan(i - 1, t) : sit(T, { turn: 0.2 * wave(t, 0.4) }), h))) as Pose[], { at: [0, y, 0], turn });
    const b = place(AT.bag, AT.off[0], 1.2); if (b !== null) { w.show(bag); bag.position.set(0.12, y + trike.ROOF + b - 0.01, -0.62); bag.scale.setScalar(1.7); bag.rotation.set(0, -0.35, 0); }
  };
  const solo = (t: number) => { rig(t); };
  // ---- chain drives: the same chain, the same small sprocket, 44 teeth or 38 behind ----
  const PITCH = 0.0381, rad = (n: number) => (n * PITCH) / (2 * P), CX: [number, number] = [0.27, 0.34], CF: [number, number] = [-0.37, 0.34];
  const steel = () => std(0xc2c8cf, 0.25, 0.92), gold = () => std(0xffb01f, 0.32, 0.7), rear44 = w.S(gear(rad(44), 44, 0.022, gold(), 6, 0.55)), rear38 = w.S(gear(rad(38), 38, 0.022, std(0x35c4b0, 0.32, 0.7), 6, 0.55)), frontG = w.S(gear(rad(15), 15, 0.022, steel(), 0, 0.55)), l44 = loop(CF, rad(15), CX, rad(44)), l38 = loop(CF, rad(15), CX, rad(38)), mk = (l: ReturnType<typeof loop>) => { const n = Math.round(l.length / PITCH / 2) * 2; return w.S(new Chain(n, l.length / n, 0.03, 0.036, std(0x8d949c, 0.3, 0.9), std(0x5a6068, 0.35, 0.9))); }, ch44 = mk(l44), ch38 = mk(l38), axles = w.S(new Group()), ghost = w.S(ringOf(rad(44), 0.0035, glow(0xffb01f, 1.2), 0)); ghost.rotation.set(0, 0, 0);
  for (const c of [CX, CF]) { const a = cyl(0.03, 0.03, 0.12, chrome(), c[0], c[1], 0); a.rotation.x = P / 2; axles.add(a); } shade(axles);
  const drive = (t: number, k38: number) => { w.lit([0, 0.3, 0], 0.9, 3.4); w.show(frontG, axles); const v = t * 0.42, big = k38 < 0.5; frontG.position.set(...CF, 0); frontG.rotation.z = v / rad(15); const g = big ? rear44 : rear38, r = big ? rad(44) : rad(38), pop = Math.sin(P * clamp(k38)); w.show(g, big ? ch44 : ch38); g.position.set(...CX, 0); g.rotation.z = v / r; g.scale.setScalar(1 - 0.12 * pop * (big ? 1 : -0.4)); if (big) ch44.lay(l44, v / l44.length); else { ch38.lay(l38, v / l38.length); w.show(ghost); ghost.position.set(CX[0], CX[1], 0.02); } };
  // ---- shock absorbers ----
  const sh = [0xd5202b, 0xd5202b, 0xffb01f, 0xffb01f].map((c) => w.S(shock(c))), plates = w.S(new Group()), beam = box(0.86, 0.05, 0.16, std(0x24272c, 0.5, 0.5), 0, 0, 0, 0.015), base = box(0.86, 0.05, 0.16, std(0x24272c, 0.5, 0.5), 0, 0.03, 0, 0.015); plates.add(beam, base); shade(plates);
  // ---- the collar that takes the sidecar's arm ----
  const kabit = w.S(new Group()), arm = new Group(), jaw = [0, 1].map(() => new Group()), bolt = new Group(); { const fr = std(0x1c1e22, 0.45, 0.4), al = std(0xffb01f, 0.35, 0.6), si = std(0xd2d6db, 0.18, 1); kabit.add(tube([[-0.42, 0.62, 0], [-0.12, 0.6, 0], [-0.02, 0.5, 0], [-0.02, 0.06, 0]], 0.036, fr)); jaw.forEach((g, i) => { const c = tube(Array.from({ length: 13 }, (_, j) => { const a = (j / 12) * P + (i ? P : 0) + P / 2; return [Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05] as V3; }), 0.017, al); c.scale.y = 3.4; g.add(c); g.position.set(-0.02, 0.32, 0); kabit.add(g); }); arm.add(tube([[0.07, 0.32, 0], [0.6, 0.32, 0]], 0.028, si), box(0.07, 0.11, 0.03, al, 0.065, 0.32, 0, 0.006)); const h = cyl(0.026, 0.026, 0.022, chrome(), 0, 0, 0, 6), st = cyl(0.011, 0.011, 0.12, chrome(), 0, 0, -0.06); h.rotation.x = st.rotation.x = P / 2; bolt.add(h, st); arm.add(bolt); kabit.add(arm); shade(kabit); }
  // ---- engines ----
  const push = w.S(ohv()), over = w.S(ohc()), duo = [w.S(mill(0xf0a35a)), w.S(mill(0x5fc8b4))], heads = [0, 1].map(() => w.S(new Group()));
  // ---- the family ----
  const G = w.motor("luma", "studio"), tatay = tao(0xe9dcc0), nanay = tao(0xd9576b, 0x1c120c), anak = tao(0x4aa0c8), putA = bata(w, anak, 0.56, "studio"), aN = w.actor(nanay, "studio"), aT = w.actor(tatay, "studio"), bay = w.S(gulay()), hen = w.animal("hen", "studio"), hen2 = w.animal("henWhite", "studio"), pig = w.animal("pig", "studio"), helmetKid = w.person({ shirt: 0x4aa0c8, helmet: 0xf2c21a }, "studio"), putH = bata(w, helmetKid, 0.6, "studio");
  const crate = w.S(new Group()); { const wd = std(0xa8743f, 0.8); for (const z of [-0.19, 0.19]) for (const y of [0.05, 0.16]) crate.add(box(0.62, 0.05, 0.016, wd, 0, y, z, 0.004)); for (const x of [-0.31, 0.31]) for (const y of [0.05, 0.16]) crate.add(box(0.016, 0.05, 0.38, wd, x, y, 0, 0.004)); crate.add(box(0.62, 0.016, 0.38, wd, 0, 0.01, 0, 0.004)); shade(crate); }
  const pamilya = (t: number, x0 = 0) => {
    w.lit([0, 0.8, 0], 1.9, 3.2); w.show(G); G.root.position.x = x0; const j = 0.004 * wave(t, 9); w.show(tatay); tatay.root.rotation.set(0, -P / 2, 0); tatay.pose(up(sit(G, { lean: 0.02, hip: [0.3, 0.88, 0], turn: 0.25 * wave(t, 0.4) }), j, x0));
    const b = drop(t, AT.bata, 0.9, 0.26), gone = t > AT.baba; if (b.on && !gone) putA.put(standing(0, 0, { hip: [x0 - 0.02, 0.965 + b.y, 0], lean: 0.05, handL: [x0 - 0.21, 1.06 + b.y, 0.14], handR: [x0 - 0.21, 1.06 + b.y, -0.14], footL: [x0 + 0.02, 0.66 + b.y, 0.19], footR: [x0 + 0.02, 0.66 + b.y, -0.19], turn: 0.4 * wave(t, 0.8) }));
    const n = drop(t, AT.misis, 1.0, 0.26); if (n.on) { w.show(nanay); nanay.root.rotation.set(0, -P / 2, 0); nanay.pose(up(behind(G, { turn: 0.3 * wave(t, 0.5, 1) }), n.y + j, x0 + 0.03)); }
    const g = drop(t, AT.gulay, 0.9, 0.24); if (g.on) { w.show(bay); bay.position.set(x0 + 0.5, 0.3 + g.y, 0.36); bay.scale.setScalar(0.95); bay.rotation.set(0, 0.4, g.rock); }
    const m = drop(t, AT.manok, 0.8, 0.24); if (m.on && t < CUTS.batas) { w.show(hen); hen.root.position.set(x0 - 0.34, 1.12 + m.y, 0.0); hen.root.rotation.set(0, 0.25 * wave(t, 1.3), m.rock); hen.root.scale.setScalar(0.72); }
    const c = drop(t, AT.baboy, 0.9, 0.26); if (c.on) { w.show(crate, pig); crate.position.set(x0 + 0.98, 0.76 + c.y, 0); crate.rotation.z = c.rock; pig.root.position.set(x0 + 0.97, 0.79 + c.y, 0); pig.root.scale.setScalar(0.4); pig.root.rotation.set(0, 0.05, c.rock); pig.body.rotation.z = 0.03 * wave(t, 2.2); }
  };
  // ---- the bike as a drawing, and see-through ----
  const plano = w.S(new Group()), ink = new LineBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.85 }), linya: { g: EdgesGeometry; n: number }[] = []; { const src = w.motor("luma", "studio").root; src.updateMatrixWorld(true); src.traverse((o) => { const x = o as Mesh; if (!x.isMesh) return; const e = new EdgesGeometry(x.geometry, 32), l = new LineSegments(e, ink); l.applyMatrix4(x.matrixWorld); l.frustumCulled = false; linya.push({ g: e, n: e.attributes.position.count }); plano.add(l); }); }
  const multo = w.motor("luma", "studio"), skins: { m: MeshPhysicalMaterial; o: number }[] = []; { const seen = new Set<unknown>(); multo.root.traverse((o) => { const x = o as Mesh; if (!x.isMesh || seen.has(x.material)) return; seen.add(x.material); const m = x.material as MeshPhysicalMaterial; m.transparent = true; m.opacity = 0.2; m.depthWrite = false; skins.push({ m, o: 0.2 }); }); }
  const frame = w.S(new Group()), fm = glow(0xffb01f, 1.0); frame.add(tube([[-0.36, 0.95, 0], [-0.1, 0.86, 0], [0.2, 0.76, 0], [0.62, 0.74, 0]], 0.024, fm), tube([[-0.38, 0.86, 0], [-0.27, 0.55, 0], [-0.2, 0.3, 0.0]], 0.02, fm)); for (const z of [-0.1, 0.1]) frame.add(tube([[-0.2, 0.3, 0], [-0.1, 0.24, z], [0.22, 0.24, z], [0.32, 0.34, z], [0.24, 0.76, z * 0.6]], 0.018, fm), tube([[0.27, 0.36, z], [0.62, 0.3, z]], 0.018, fm), tube([[0.27, 0.42, z], [0.6, 0.73, z * 0.9]], 0.014, fm));
  // ---- props of the ending ----
  const bigas = w.S(sako()), bigas2 = w.S(sako()), cup = w.S(kape()), papel = w.S(new Confetti(90)), dip = w.S(new Group()), nam = [w.actor(driver, "studio"), aN];
  { const paper = new Mesh(box(1, 1, 1, std(0)).geometry, std(0xffffff)); void paper; const card = box(0.5, 0.36, 0.02, new MeshPhysicalMaterial({ map: print(1000, 720, "#fbf6e6", [{ text: "DIPLOMA", size: 150, y: 210, color: "#7a1f24" }, { text: "Kursong itinawid", size: 74, y: 400, color: "#2a2c30" }, { text: "ng pantra", size: 74, y: 490, color: "#2a2c30" }], (c) => { c.strokeStyle = "#c79a3a"; c.lineWidth = 22; c.strokeRect(34, 34, 932, 652); c.fillStyle = "#c4161c"; c.beginPath(); c.arc(800, 590, 54, 0, 7); c.fill(); }), roughness: 0.7 }), 0, 0, 0, 0.004); dip.add(card, box(0.54, 0.4, 0.014, std(0x5a3a1e, 0.5), 0, 0, -0.008, 0.006)); shade(dip); }
  const nurse = tao(0xffffff), anakB = bata(w, nurse, 0.9, "studio"), driverB = bata(w, tatay, 1, "studio"); void driverB; void nam; void heads;
  /** The graduate's cap, worn only for "Kayo?". */
  const cap = saUlo(nurse, new Group(), [0, 1.585, 0.03]); { const navy = std(0x1b2a55, 0.7), gold = std(0xf2b632, 0.45, 0.3); cap.add(cyl(0.088, 0.094, 0.07, navy, 0, 0, 0), box(0.27, 0.012, 0.27, navy, 0, 0.04, 0, 0.004), cyl(0.012, 0.012, 0.012, gold, 0, 0.05, 0), tube([[0, 0.05, 0], [0.08, 0.052, 0.08], [0.13, 0.045, 0.13], [0.138, -0.04, 0.138]], 0.005, gold), cyl(0.006, 0.013, 0.05, gold, 0.138, -0.06, 0.138)); shade(cap); cap.visible = false; }
  // ---- the street ----
  const Tk = w.motor("trike"), kuya = w.person({ shirt: 0xe8b23a, helmet: 0xc4161c }), pas = [0x2f9e8b, 0xe06a4a].map((c) => tao(c, undefined, "street")), UK = w.unit(Tk, [kuya, ...pas]), Ms = w.motor("asul"), US = w.unit(Ms, [w.rider2]), Cs = w.motor("cafe"), UC = w.unit(Cs, [w.rider]), kS = [w.F(sakoKape()), w.F(sakoKape())];
  const skala = (t: number, k: number, d0: number, d1: number, o: Parameters<typeof studio>[3] = {}) => studio(t, k, mix(d0, d1, inOut(k)), { y: 0.206 * mix(d0, d1, inOut(k)), az: [-0.55, -0.3], el: [0.1, 0.07], push: 0, ...o });
  const still: Shot = { bg: DARK, cam: (t, s, k) => studio(t, k, 2, {}), draw() {} };
  /** A bike turning on the floor. */
  const bida = (m: { root: Object3D }, bg: [string, string], a0: number, a1: number, more?: (t: number, s: number) => void): Shot => ({ bg, cam: (t, s, k) => studio(t, k, 4.3, { y: 0.82, az: [a0, a1], el: [0.1, 0.06], push: 0.12 }), draw(t, s) { w.lit([0, 0.6, 0], 1.7, 3.6); w.show(m); more?.(t, s); } });
  const shot = (bg: [string, string], cam: Shot["cam"], draw: Shot["draw"]): Shot => ({ bg, cam, draw });
  return {
    ...Object.fromEntries(["pila", "trike", "trabaho", "papel", "bakit", "mapa", "pinas", "cg", "d81", "para", "bahagi", "cafe", "pito", "s12", "s14", "karibal", "barako", "paano", "ngipin", "hatak", "solo", "shock", "makina", "push", "pushr", "racer", "dalawa"].map((n) => [n, still])),
    skala: shot(HAPON, (t, s, k) => skala(t, k, 5.6, 6.0), (t) => solo(t)),
    tunay: shot(HAPON, (t, s, k) => studio(t, k, 5.7, { y: 1.27, az: [-1.2, -0.9], el: [0.1, 0.08], push: 0.12 }), (t) => solo(t)),
    hula: shot(HAPON, (t, s, k) => skala(t, k, 3.3, 2.5, { y: mix(0.56, 0.44, inOut(k)), az: [-0.2, -0.05] }), (t) => solo(t)),
    sidecar: shot(HAPON, (t, s, k) => skala(t, k, 8.4, 8.0, { az: [-0.7, -0.5] }), (t) => rig(t)),
    driver: shot(HAPON, (t, s, k) => skala(t, k, 7.7, 7.3, { az: [-0.5, -0.36] }), (t) => rig(t)),
    lima: shot(HAPON, (t, s, k) => skala(t, k, 8.2, 7.9, { az: [-0.95, -0.6] }), (t) => rig(t)),
    bagahe: shot(HAPON, (t, s, k) => skala(t, k, 8.0, 7.8, { az: [-0.45, -0.32] }), (t) => rig(t)),
    lahat: shot(HAPON, (t, s, k) => skala(t, k, 5.0, 2.6, { y: mix(1.0, 0.45, inOut(k)), az: [-0.4, -0.1] }), (t) => rig(t)),
    limang: shot(HAPON, (t, s, k) => studio(t, k, 7.0, { x: 0.1, y: 1.42, az: [-1.0, -0.75], el: [0.3, 0.24], push: 0.08 }), (t) => { w.lit([0, 0.4, 0], 3, 3.2); rows.forEach((m, i) => { const d = drop(t, AT.row[i], 1.6, 0.26); if (!d.on) return; w.show(m); m.root.position.set(0.12 * i - 0.24, d.y, 1.15 - i * 0.62); m.root.rotation.z = d.rock * 0.5; }); }),
    t44: shot(DARK, (t, s, k) => studio(t, k, 3.05, { x: 0.05, y: 0.52, az: [-0.3, -0.08], el: [0.14, 0.08] }), (t) => drive(t, 0)),
    t38: shot(DARK, (t, s, k) => studio(t, k, 2.95, { x: 0.05, y: 0.52, az: [-0.08, 0.12], el: [0.1, 0.07] }), (t) => drive(t, ramp(t, AT.t38 - 0.15, AT.t38 + 0.15))),
    dagdag: shot(BERDE, (t, s, k) => studio(t, k, 2.6, { y: 0.52, az: [-0.15, 0.1], el: [0.08, 0.06] }), (t) => dampers(t, land(t, AT.extra, 0.3))),
    kabit: shot(BERDE, (t, s, k) => studio(t, k, 1.9, { x: 0.04, y: 0.41, az: [-0.55, -0.3], el: [0.16, 0.1] }), (t) => { w.lit([0, 0.3, 0], 0.8, 3.4); w.show(kabit); const u = inOut(ramp(t, CUTS.kabit, AT.kabit)), j = inOut(ramp(t, AT.kabit, AT.kabit + 0.18)); arm.position.x = 0.75 * (1 - u); jaw.forEach((g, i) => { g.position.x = -0.02 + (i ? 1 : -1) * 0.09 * (1 - j) * -1; }); bolt.position.set(0.065, 0.32, mix(0.2, 0.03, inOut(ramp(t, AT.kabit + 0.15, AT.kabit + 0.6)))); bolt.rotation.z = -t * 11 * (t < AT.kabit + 0.6 ? 1 : 0); }),
    kadena: shot(["#5a3a3a", "#160c0d"], (t, s, k) => studio(t, k, 2.6, { y: 0.8, az: [0.45, 0.3], el: [0.08, 0.05] }), (t) => { w.lit([0, 0.6, 0], 1.1, 3.4); w.show(over); over.set(crank(t), Math.max(0, t - AT.fall) * 2.1); }),
    valves: shot(DARK, (t, s, k) => studio(t, k, 1.25, { x: -0.04, y: 0.93, az: [-0.6, -0.3], el: [0.16, 0.12] }), (t) => engine(t, 1)),
    tangke: shot(LUMA, (t, s, k) => studio(t, k, 5.6, { x: 0.05, y: 1.17, az: [-0.75, -0.5], el: [0.08, 0.06] }), (t) => pamilya(t)),
    misis: shot(LUMA, (t, s, k) => studio(t, k, 5.6, { x: 0.1, y: 1.17, az: [-0.3, -0.1], el: [0.06, 0.05] }), (t) => pamilya(t)),
    gulay: shot(LUMA, (t, s, k) => studio(t, k, 5.6, { x: 0.05, y: 1.17, az: [-0.5, -0.3], el: [0.1, 0.07] }), (t) => pamilya(t)),
    baboy: shot(LUMA, (t, s, k) => studio(t, k, 6.0, { x: 0.3, y: 1.22, az: [0.45, 0.25], el: [0.1, 0.07] }), (t) => pamilya(t)),
    noon: shot(LUMA, (t, s, k) => studio(t, k, 5.6, { x: 0.05, y: 1.14, az: [-0.2, -0.1], el: [0.08, 0.06] }), (t) => { pamilya(t, 0.25); putH.put(standing(0, 0, { hip: [0, 0.54, 0], handL: [-0.02, 0.5, 0.17], handR: [-0.02, 0.5, -0.17], footL: [0.01, 0, 0.07], footR: [-0.01, 0, -0.07], nod: 0 }), [-0.75, 0, 0.55], 1.25 + 0.2 * wave(t, 0.5)); }),
    batas: shot(LUMA, (t, s, k) => studio(t, k, 3.7, { x: -0.42, y: 0.76, az: [-0.25, -0.1], el: [0.06, 0.05] }), (t) => { pamilya(t, 0.25); putH.put(standing(0, 0, { hip: [0, 0.54, 0], handL: [-0.02, 0.5, 0.17], handR: [-0.02, 0.5, -0.17], footL: [0.01, 0, 0.07], footR: [-0.01, 0, -0.07], nod: 0.18 * Math.max(0, wave(t, 1.5)) }), [-0.75, 0, 0.55], 1.25); }),
    uwi: shot(["#2b62ad", "#0b2146"], (t, s, k) => studio(t, k, 3.7, { y: 0.78, az: [-0.25, -0.05], el: [0.04, 0.03] }), (t) => { w.lit([0, 0.5, 0], 1.7, 3); w.show(plano); const k = 0.1 + 0.9 * ramp(t, CUTS.uwi - 0.2, AT.draw + 2.1); ink.opacity = 0.8; linya.forEach(({ g, n }) => g.setDrawRange(0, Math.floor((n * k) / 2) * 2)); }),
    frame: shot(["#2b62ad", "#0b2146"], (t, s, k) => studio(t, k, 3.7, { y: 0.78, az: [-0.7, -0.4], el: [0.08, 0.06] }), (t) => { w.lit([0, 0.5, 0], 1.7, 3.4); w.show(multo, frame); fm.emissiveIntensity = mix(0.2, 1.3, ramp(t, CUTS.frame, CUTS.frame + 0.35)); }),
    patag: shot(LUMA, (t, s, k) => studio(t, k, 2.3, { x: -0.05, y: 0.93, az: [-0.35, -0.15], el: [0.1, 0.07] }), (t) => { w.lit([0, 0.8, 0], 1.3, 3.2); w.show(G); }),
    upo: shot(LUMA, (t, s, k) => studio(t, k, 5.2, { x: 0.0, y: 1.08, az: [-0.55, -0.4], el: [0.08, 0.06] }), (t) => { w.lit([0, 0.8, 0], 1.7, 3.2); w.show(G, tatay); tatay.root.rotation.set(0, -P / 2, 0); tatay.pose(sit(G, { lean: 0.02, hip: [0.3, 0.88, 0], nod: 0.2 })); const b = drop(t, AT.upo, 0.7, 0.26); if (b.on) putA.put(standing(0, 0, { hip: [-0.02, 0.965 + b.y, 0], lean: 0.05, handL: [-0.21, 1.06 + b.y, 0.14], handR: [-0.21, 1.06 + b.y, -0.14], footL: [0.02, 0.66 + b.y, 0.19], footR: [0.02, 0.66 + b.y, -0.19], turn: 0.5 * wave(t, 0.7) })); }),
    bore: shot(DARK, (t, s, k) => studio(t, k, 3.0, { y: 0.66, az: [-0.2, 0.05], el: [0.06, 0.04], push: 0.06 }), (t) => { w.lit([0, 0.6, 0], 1.1, 3.5); duo.forEach((m, i) => { w.show(m); m.root.position.set(i ? 0.22 : -0.22, 0, 0); m.set(crank(t)); }); }),
    d76: shot(LUMA, (t, s, k) => studio(t, k, 6.4, { x: 0, y: 1.28, az: [-0.9, -0.55], el: [0.1, 0.07] }), (t) => { w.lit([0, 0.8, -0.4], 2.3, 3.2); side.visible = true; side.position.set(0, 0, 0); side.rotation.x = 0; UT.place([], { at: [0, 0, 0] }); }),
    s03: bida(M, BERDE, -0.8, -0.35),
    isip: shot(HAPON, (t, s, k) => skala(t, k, 8.3, 8.0, { az: [-0.6, -0.5] }), (t) => rig(t)),
    tanggal: shot(HAPON, (t, s, k) => skala(t, k, 8.0, 7.0, { az: [-0.5, -0.3] }), (t) => rig(t)),
    ayun: bida(C, ["#e9dcc0", "#8a6a45"], -0.75, -0.6),
    honda: shot(["#e9dcc0", "#8a6a45"], (t, s, k) => studio(t, k, 3.2, { x: 0.1, y: 0.8, az: [0.45, 0.2], el: [0.1, 0.07] }), (t) => { w.lit([0, 0.6, 0], 1.7, 3.6); w.show(C); }),
    alpha: bida(C, ["#c8372e", "#3a0d10"], -0.7, -0.3, (t) => { if (t > AT.party) { papel.set(t - AT.party + 0.25, [0, 0, 0], 1.9, 1.7); papel.root.visible = true; } }),
    deliver: { speed: () => 9, smear: 0.35, soft: 5, cam: (t, s, k) => go(t, [4.2, 1.5, 3.4], [3.8, 1.4, 3.2], [0.2, 0.95, 0], [0.15, 0.95, 0], 42, inOut(k), 0.005, 0.005), draw(t) { w.sun([0, 0, 0], 4, [3.4, 5, 4.4]); US.place([sit(Ms)], { at: [0, 0.006 * wave(t, 15), 0] }); kS.forEach((b, i) => { b.visible = true; b.position.set(0.66, 0.86 + i * 0.2 + 0.006 * wave(t, 15), 0); b.rotation.set(0, P / 2 + 0.06 * i, 0); }); } },
    tasa: shot(["#5a4638", "#17100c"], (t, s, k) => studio(t, k, 0.95, { y: 0.2, az: [-0.2, 0], el: [0.32, 0.26] }), (t) => { w.lit([0, 0.05, 0], 0.4, 3.4); w.show(cup); const d = drop(t, CUTS.tasa + 0.22, 0.4, 0.2); cup.visible = d.on; cup.position.set(0, 0.014 + d.y, 0); cup.rotation.set(0, -0.6, d.rock * 0.5); trail(w.smokeS, t, [0, 0.13, 0], 14, 0.26, 0, 0.13, 0.32 * clamp((t - CUTS.tasa - 0.3) * 3), 0xffffff, 4, 0.05); }),
    bigat: shot(HAPON, (t, s, k) => skala(t, k, 6.2, 5.8), (t) => solo(t)),
    wala: shot(HAPON, (t, s, k) => skala(t, k, 2.6, 2.3, { y: 0.43, az: [-0.12, 0] }), (t) => solo(t)),
    tabi: shot(HAPON, (t, s, k) => skala(t, k, 9.4, 9.0, { az: [-0.1, 0.02], el: [0.09, 0.07] }), (t) => { solo(t); tabi(t); }),
    kayo: shot(HAPON, (t, s, k) => studio(t, k, mix(5.9, 5.4, inOut(k)), { x: 0, y: 1.02, az: [-0.08, 0.04], el: [0.07, 0.05], push: 0 }), (t) => { solo(t); nagtapos(t); }),
    huli: shot(HAPON, (t, s, k) => skala(t, k, 7.4, 5.7, { az: [-0.1, -0.55] }), (t) => { solo(t); }),
  };
  /** Two shocks holding up a load that bounces; `extra`: 0..1, two more join. */
  function dampers(t: number, extra: number) { w.lit([0, 0.4, 0], 0.9, 3.4); w.show(plates); const soft = mix(0.075, 0.03, extra), y = 0.72 + soft * wave(t, 1.35) - 0.03 * (1 - extra); beam.position.y = y; [-0.15, 0.15, -0.34, 0.34].forEach((x, i) => { const on = i < 2 ? 1 : extra; if (on < 0.02) return; w.show(sh[i]); const lift = (1 - on) * 0.5; sh[i].set([x, 0.055 + lift, 0], [x, mix(0.6, y - 0.025, on) + lift, 0]); sh[i].root.scale.setScalar(1); }); }
  function engine(t: number, lit: number) { w.lit([0, 0.6, 0], 1.1, 3.5); w.show(push); push.set(crank(t), lit); }
  /** The graduate in front, the parents behind, the motorcycle behind them all; the diploma goes up on "napagtapos". */
  function nagtapos(t: number) { const u = inOut(clamp((t - W.tanong[1] - 0.05) / 0.35)), y = mix(0.95, 1.15, u) + 0.008 * wave(t, 1.2), hop = 0.05 * Math.sin(P * clamp((t - W.tanong[1] - 0.05) / 0.35)); cap.visible = true;
    anakB.put(standing(0, 0, { hip: [0, 0.81, 0], nod: 0.05 - 0.08 * u, turn: 0.1 * wave(t, 0.7), handL: [-0.2, y, 0.13], handR: [-0.2, y, -0.13], footL: [0.01, 0, 0.09], footR: [-0.01, 0, -0.09] }), [0, hop, 1.5], P / 2);
    w.show(dip); dip.position.set(0, y - 0.02 + hop, 1.8); dip.scale.setScalar(0.72); dip.rotation.set(-0.12, 0, 0.02 * wave(t, 1.1));
    aT(standing(0, 0, { turn: 0.3, nod: 0.12 }), [-0.54, 0, 1.2], P / 2 - 0.15); aN(standing(0, 0, { turn: -0.3, nod: 0.12 }), [0.54, 0, 1.2], P / 2 + 0.15); }
  /** What isn't on the scale: rice, a diploma, the family. */
  function tabi(t: number) { cap.visible = false; const b = drop(t, AT.bigas, 0.9, 0.24); if (b.on) { w.show(bigas, bigas2); bigas.position.set(-1.24, b.y, 1.15); bigas2.position.set(-1.24, b.y + 0.24, 1.15); for (const x of [bigas, bigas2]) { x.scale.setScalar(1.25); x.rotation.set(0, 0.15, 0); } bigas2.rotation.y = -0.1; } const at = land(t, AT.pamilya, 0.3); void at;
    const h = drop(t, AT.tuition, 0.7, 0.24); if (h.on) { anakB.put(standing(0, 0, { hip: [0, 0.81, 0], handL: [-0.2, 0.95, 0.12], handR: [-0.2, 0.95, -0.12], footL: [0.01, 0, 0.09], footR: [-0.01, 0, -0.09] }), [-0.86, h.y, 0.9], P / 2 - 0.1); w.show(dip); dip.position.set(-0.85, 0.93 + h.y, 1.2); dip.scale.setScalar(0.72); dip.rotation.set(-0.12, 0.08, h.rock); }
    const f = drop(t, AT.pamilya, 0.7, 0.24); if (f.on) { aT(standing(0, 0, { handL: [-0.02, 0.82, 0.27] }), [0.92, f.y, 0.85], P / 2 + 0.05); aN(standing(0, 0, {}), [1.33, f.y, 0.8], P / 2 + 0.15); putH.root.visible = false; putA.put(standing(0, 0, { hip: [0, 0.5, 0], handL: [-0.02, 0.46, 0.16], handR: [-0.02, 0.46, -0.16], footL: [0.01, 0, 0.07], footR: [-0.01, 0, -0.07] }), [1.12, f.y, 1.25], P / 2); } }
}
/** The rice sack with another word on it. */
function sakoKape() { const g = sako(); g.traverse((o) => { const m = (o as Mesh).material as MeshStandardMaterial | undefined; if (m?.map) m.map = print(1024, 512, "#d9b98a", [{ text: "KAPE", size: 230, y: 250, color: "#4a2a14" }]); else if (m?.color) m.color.set(0xd9b98a); }); return g; }
type Hue = Parameters<typeof cafe.hue>;
const kulay = (...h: Hue) => ({ file: "tmx.glb", make: (g?: Object3D) => tmx.make(g, cafe.hue(...h)) });
void hit; void span; void ball; void kape; void W; void (0 as unknown as Rider | MeshStandardMaterial);
export const film: Film = { SECONDS, CUTS, CAPTIONS: [], bikes: { tmx, trike, cafe, itim: kulay(0, 0, 0.32), asul: kulay(0.6, 0.85, 1.0), berde: kulay(0.33, 0.75, 0.75), luma: kulay(0.075, 0.9, 0.95) }, animals: ["hen", "henWhite", "pig"], make }; // captions: overlay.tsx
