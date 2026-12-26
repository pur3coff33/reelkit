// "May pako sa gulong mo. Bubunutin mo ba?" — Tagalog, 9:16, 30 fps. A rooster pulls out a nail and leaves the shop like a balloon.
import { clamp, land, mix, ramp, std, type V3, wave } from "../../../moto-gas/util";
import { Stream } from "../../../moto-ospital/props";
import * as dream from "../../lib/bikes/dream"; import * as mio from "../../lib/bikes/mio"; import { sit } from "../../lib/bikes/sit";
import { hit, hop, inOut, road, rooster, studio, wear } from "../../lib/kit";
import { cyl } from "../../lib/props";
import { poste, saan, tulakan } from "../../lib/stage";
import { type Film, type Shot, trail, type World } from "../../lib/world";
import { Drops } from "../baha/props"; import { pako } from "../gulong/things"; import { tapal } from "../helmet/props"; import { Gulong } from "../preno/props";
import { AT, CUTS, SECONDS } from "./cues"; import { Linaw, lupaypay } from "./things"; import { CAPTIONS, W } from "./timing.gen";

/** The rear tyre in the workshop shots: its middle, and where the nail goes in. */
const AXLE = -0.16, NAIL: V3 = [AXLE + 0.245, 0.2, 0];
function make(w: World): Record<string, Shot> {
  const M = w.motor("mio", "street", 0xd8241c), U = w.unit(M, [w.rider]), Ms = w.motor("mio", "studio", 0xd8241c), D = w.motor("dream"), UD = w.unit(D, [w.rider]);
  const nail = w.S(pako()), nail2 = w.F(pako()), stuck = pako(), T = w.S(new Linaw()), jet = w.S(new Stream(0x3fa9f0, 0.008)), wet = w.S(new Drops(90, 0x59b9f2, 0.9)), pool = w.S(cyl(1, 1, 0.003, std(0x59b9f2, 0.05, 0.1), 0, 0, 0, 64)), flab = w.S(lupaypay()), sign = w.F(poste(["VULCANIZING"], 1.0, 0.3, 1.62, "#f2c21a", "#16171a")), old = w.F(new Gulong(0.28, 0.09)), plaster = w.F(tapal(0.13));
  stuck.scale.setScalar(1.3); stuck.rotation.z = -Math.PI / 2; stuck.position.set(0.2, 0, 0); M.rear.add(stuck);
  const gulong = (flat = 0) => { w.show(Ms); Ms.root.position.set(AXLE - 0.63, -0.026 * flat, 0); Ms.root.rotation.z = -0.045 * flat; if (flat > 0.02) { flab.visible = true; flab.position.set(AXLE, 0.012, 0); flab.scale.set(flat, flat, 1); } };
  const pin = (x: number, y: number, a = 0) => { nail.visible = true; nail.position.set(x, y, 0); nail.rotation.set(0, 0, -Math.PI / 2 + a); nail.scale.setScalar(1.55); };
  return {
    hook: { bg: ["#e8c28a", "#8a5a2a"], cam: (t, s, k) => studio(t, k, 1.95, { az: [0.34, 0.16], el: [0.16, 0.12], x: 0.1, y: 0.33, push: 0.2 }), draw(t) {
      w.lit([0.1, 0.3, 0], 0.7); gulong(); pin(NAIL[0] - 0.04, NAIL[1]); const l = ramp(t, W.hook[1], W.hook[1] + 0.25); rooster(w.cockS, 0.8, { at: [mix(0.52, 0.44, l), 0, 0.02], turn: mix(0.9, 0.05, ramp(t, 0.6, 0.85)), pitch: mix(0, 0.12, l), roll: 0.12 * wave(t, 3) * (1 - l) }); } },
    // He pulls, it comes out, and the air takes him round the shop.
    manok: { bg: ["#e8c28a", "#8a5a2a"], cam: (t, s, k) => studio(t, k, 2.15, { az: [0.12, 0.04], el: [0.14, 0.12], x: 0.12, y: 0.42, push: 0.04, shake: 0.02 * hit(t, AT.bunot, 5) + 0.014 * hit(t, AT.bagsak, 6) }), draw(t) {
      w.lit([0.1, 0.4, 0], 0.85); const p = ramp(t, CUTS.manok + 0.1, AT.bunot), s = t - AT.bunot, flat = inOut(ramp(s, 0.05, 1.7)); gulong(flat);
      if (s < 0) { const tug = p * (0.6 + 0.4 * wave(t, 9)); pin(NAIL[0] - 0.04 + 0.035 * p, NAIL[1]); rooster(w.cockS, 0.8, { at: [0.44 + 0.035 * p, 0, 0.02], turn: 0, pitch: -0.18 * tug, roll: 0.05 * wave(t, 21) * p }); return; }
      trail(w.smokeS, t, [NAIL[0] + 0.03, NAIL[1], 0], 26, 0.12, 1.5, 0.15, 0.55 * (1 - ramp(s, 1.2, 1.8)), 0xffffff, 3, 0.05);
      const T1 = AT.bagsak - AT.bunot, u = clamp(s / T1), a = -0.5 + 15 * u * (1 - 0.25 * u), r = 0.3 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.12)), at = (v: number): V3 => { const b = -0.5 + 15 * v * (1 - 0.25 * v), q = 0.3 * Math.sin(Math.PI * Math.min(1, v * 1.15 + 0.12)); return [mix(0.42, 0.34, v) + q * Math.cos(b) - 0.18 * Math.sin(Math.PI * v), v >= 1 ? 0 : 0.62 * Math.sin(Math.PI * Math.min(1, 0.12 + v)) ** 0.7 + q * 0.75 * Math.sin(b), 0.16 + 0.12 * Math.sin(b * 0.5)]; }, P = at(u);
      if (s < T1) { for (let i = 1; i < 9; i++) { const v = u - i * 0.013; if (v > 0) { const q = at(v); w.smokeS.put([q[0], q[1] + 0.12, q[2]], 0.05 + 0.014 * i, 0xffffff, 0.5 * (1 - i / 9)); } } rooster(w.cockS, 0.8, { at: P, turn: 0.5 * Math.sin(a * 0.5), roll: 0.9 * Math.sin(a), pitch: -a, sit: 1, squash: 0.16 * r }); }
      else { const e = s - T1; rooster(w.cockS, 0.8, { at: [0.36, 0.0, 0.16], turn: 0.35, sit: 1, squash: 0.45 * hit(t, AT.bagsak, 6), roll: 0.22 * wave(t, 3) * ramp(e, 0.15, 0.3), pitch: -0.05 }); w.smokeS.put([0.36, 0.05, 0.2], 0.5 * ramp(e, 0, 0.3), 0xd9cdb8, 0.45 * (1 - ramp(e, 0.1, 0.6))); }
      wear(w.cockS, nail, [-0.205, 0.235, 0.0], [0, 0, -Math.PI / 2], 1.7); } },
    timba: { bg: ["#7fb8c9", "#2c5563"], cam: (t, s, k) => studio(t, k, 1.75, { az: [0.1, -0.06], el: [0.18, 0.13], x: 0.07, y: 0.29, push: 0.12 }), draw(t) {
      w.lit([0.05, 0.2, 0], 0.6); w.show(T); T.root.position.set(-0.08, 0, 0); const s = t - AT.tanggal, lv = s < 0 ? 0.92 : mix(0.92, 0.28, ramp(s, 0.05, 1.7) ** 0.8), [hx, hy] = [T.hole[0] - 0.08, T.hole[1]], g = land(t, AT.takip, 0.2); T.set(lv);
      if (s < 0.02) { pin(hx - 0.045 - 0.004 * g, hy, 0.1); nail.scale.setScalar(1.25); rooster(w.cockS, 0.6, { at: [0.33, 0, 0.02], turn: 0.1, pitch: 0.18 + 0.03 * wave(t, 2) - 0.16 * ramp(s, -0.35, 0), roll: 0.14 * wave(t, 3.2) * (1 - ramp(t, AT.tanggal - 0.5, AT.tanggal - 0.3)) }); }
      else { const pw = 1 - ramp(s, 1.35, 1.8), reach = 0.34 * Math.sqrt(Math.max(0.02, lv - 0.24)); w.show(jet, pool); jet.set([hx, hy, 0], [hx + reach, 0.004, 0], 0, clamp(s / 0.16), t, 0.75); pool.position.set(hx + 0.2, 0.002, 0.02); pool.scale.set(0.06 + 0.24 * ramp(s, 0.1, 1.6), 1, 0.05 + 0.14 * ramp(s, 0.1, 1.6)); if (s > 0.14 && pw > 0) { w.show(wet); wet.set(t, [hx + reach, 0.02, 0], [0.25, 1.1, 0.1], 0.45, 0.007, pw, 0.35); }
        const b = ramp(s, 0.05, 0.25); rooster(w.cockS, 0.6, { at: [0.33 + 0.03 * b, hop(t, AT.tanggal + 0.1, 1.25), 0.02], turn: 0.1 - 0.35 * b, pitch: -0.05, roll: 0.2 * wave(t, 11) * (1 - ramp(s, 0.6, 1.0)) }); wear(w.cockS, nail, [-0.205, 0.235, 0.0], [0, 0, -Math.PI / 2], 1.7); } } },
    // The nail stays in; slowly to the nearest shop.
    sagot: { speed: (t) => 3.2 * (1 - inOut(ramp(t, AT.hinto - 0.9, AT.hinto))), smear: 0.2, soft: 4, cam: (t, s, k) => road(t, k, 3.9, { az: [-0.5, -0.3], x: 0.12, y: 0.98, el: [0.1, 0.08], push: 0.16 }), draw(t, s, f, pos) {
      w.sun([0, 0, 0], 3); stuck.visible = true; const at = ramp(t, AT.hinto - 0.1, AT.hinto + 0.15); U.place([sit(M, { nod: 0.05, turn: 0.5 * ramp(t, W.sagot[1], W.sagot[1] + 0.25) * (1 - ramp(t, W.sagot[2], W.sagot[2] + 0.3)), ...(at > 0.5 ? { footL: M.fit.down } : {}) }, false)]); const g = 0.12 * Math.max(0, wave(t, 3)); rooster(w.cock, 0.95, { at: [0.55, 0.81, 0], turn: 2.2, pitch: 0.25 + g, roll: 0.05 * wave(t, 5) });
      const x = -0.85 + (pos - stop); if (t > W.sagot[3] - 0.2) { w.show(sign, old); sign.position.set(x, 0, -1.0); old.root.position.set(x + 0.42, 0.28, -0.92); old.set(0.4, 0); old.root.rotation.set(-0.16, 0, 0); } } },
    tubo: { speed: () => 1.05, soft: 5, cam: (t, s, k) => road(t, k, 4.3, { az: [-0.72, -0.56], x: 0.14, y: 0.92, push: 0.08 }), draw(t, s, f, pos) {
      w.sun([0, 0, 0], 3); const j = Math.abs(wave(pos, 0.56)); UD.place([tulakan(D, pos, { nod: 0.02 + 0.06 * j })], { at: [0, -0.02 - 0.012 * j, 0], up: 0.03 }); const h = D.fit.hip; rooster(w.cock, 0.95, { at: [h[0] + 0.1, h[1] - 0.075, 0], turn: 0.1 + 0.4 * wave(t, 1.6), sit: 1, pitch: 0.04 * j, roll: 0.05 * wave(pos, 3) }); } },
    // The last thing that got stuck in him.
    dulo: { speed: () => 6, smear: 0.2, soft: 4, cam: (t, s, k) => road(t, k, 3.9, { az: [-0.86, -0.7], x: 0.02, y: 1.05, push: 0.12, shake: 0.02 * hit(t, AT.tusok, 6) }), draw(t) {
      w.hapon(); w.sun([0, 0, 0], 3); stuck.visible = false; const q = hop(t, AT.tusok, 1.9), n = ramp(t, AT.tusok - 0.3, AT.tusok), o = hit(t, AT.tusok, 2.5), p = sit(M), h = p.hip; U.place([sit(M, { hip: [h[0], h[1] + q, h[2]], nod: 0.02 - 0.45 * o, lean: p.lean - 0.15 * o, turn: 0.9 * ramp(t, AT.tusok + 0.6, AT.tusok + 0.85) })]); const b = n * (1 - ramp(t, AT.tusok + 0.05, AT.tusok + 0.3)); rooster(w.cock, 0.95, { at: [0.62 - 0.05 * b, 0.82, 0], turn: 0.05 - 1.5 * ramp(t, AT.tusok + 0.55, AT.tusok + 0.8), pitch: 0.05 + 0.55 * b + 0.05 * wave(t, 5) }); wear(w.cock, nail2, [-0.205, 0.235, 0.0], [0, 0, -Math.PI / 2 + Math.PI], 1.5); wear(w.cock, plaster, [-0.02, 0.17, 0.062], [0.15, 0, 0.3], 1); if (t > AT.tusok + 0.55) nail2.visible = false; } },
  };
}
/** Metres ridden in the "sagot" shot by the time it has stopped, so that the sign ends up beside the scooter. */
const stop = (() => { let d = 0; for (let t = CUTS.sagot; t < AT.hinto + 0.05; t += 1 / 300) d += (3.2 * (1 - inOut(ramp(t, AT.hinto - 0.9, AT.hinto)))) / 300; return d; })();
export const film: Film = { SECONDS, CUTS, CAPTIONS, places: { hook: "talyer", manok: "talyer", timba: "bodega" }, bikes: { mio, dream }, make };
