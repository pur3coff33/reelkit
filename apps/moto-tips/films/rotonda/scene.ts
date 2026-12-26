// "Paano ba lumabas sa rotonda?" — Tagalog, 9:16, 30 fps. A rider who has been going round so long he has a beard, and the one light that gets him out.
import { Group, type Object3D, SphereGeometry, Mesh, Vector3 } from "three";
import { clamp, land, mix, ramp, std, type V3, wave } from "../../../moto-gas/util";
import { Chat } from "../../lib/memes";
import { inOut, rooster, studio } from "../../lib/kit";
import { board, box } from "../../lib/props";
import { nightcap, popAt } from "../../lib/props2";
import { type Cam, type Film, go, type Shot, type World } from "../../lib/world";
import { sit } from "../../lib/bikes/sit"; import type { Model } from "../../lib/bikes/types";
import * as mio from "../../lib/bikes/mio"; import * as trike from "../../lib/bikes/trike"; import * as xrm from "../../lib/bikes/xrm";
import { car } from "../traffic/props"; import { balbas, palaso } from "../traffic/things";
import { AT, CUTS, FLASH, SECONDS } from "./cues";
import { arm, IN, on, OUT, Pamasko, RAD, Rotonda, Route, sulat } from "./things";
import { CAPTIONS, W } from "./timing.gen";

const S_ = -90 * RAD, EAST = 0, NORTH = 90 * RAD, WEST = 180 * RAD;
/** Is a flasher begun at `at` lit now? */
const flash = (t: number, at: number, to = 1e9) => t >= at && t < to && ((t - at) * FLASH) % 1 < 0.5;
/** The four winkers of the XRM and the light they throw. */
class Winkers {
  private m = [1, -1].map(() => std(0xc96a10, 0.3, 0, { emissive: 0xff8a00, emissiveIntensity: 0 })); private spots: { p: V3; i: number }[] = [];
  constructor(private bike: Model) { const b = new SphereGeometry(0.022, 20, 14); [1, -1].forEach((s, i) => { for (const p of [[-0.443, 0.866, s * 0.17], [0.862, 0.752, s * 0.074]] as V3[]) { const o = new Mesh(b, this.m[i]); o.position.set(...p); o.scale.set(0.9, 1, p[0] < 0 ? 1.35 : 0.8); bike.root.add(o); this.spots.push({ p, i }); } }); }
  /** Call after the bike has its place. `size` 1 up close, more from far away. */
  set(w: World, left: boolean, right: boolean, size = 1) { [left, right].forEach((k, i) => { this.m[i].emissiveIntensity = k ? 5 : 0; this.m[i].color.setHex(k ? 0xffa030 : 0x8a4a10); }); for (const { p, i } of this.spots) if ([left, right][i]) { const v = this.bike.root.localToWorld(new Vector3(p[0] * 1.02, p[1], p[2] * 1.1)), q: V3 = [v.x, v.y, v.z]; w.fire.put(q, 0.2 * size, 0xffe0a0, 1); w.fire.put(q, 0.75 * size, 0xff8a10, 0.75); } }
}

function make(w: World): Record<string, Shot> {
  const R = new Rotonda(w.A.asphalt, w.A.rooster); w.F(R.near); w.B(R.far);
  const X = w.motor("xrm"), Y = w.motor("mio"), T = w.motor("trike"), pal = w.person({ shirt: 0xf2c21a, bare: true }), U = w.unit(X, [w.rider]), V = w.unit(Y, [w.rider2]), D = w.unit(T, [pal]), wink = new Winkers(X), lights = new Pamasko();
  X.root.add(lights.root, lights.parol); lights.parol.position.set(1.0, 1.05, 0); lights.parol.rotation.y = Math.PI / 2;
  const cars = ([["hatch", 0xd8302a], ["suv", 0xf2f2ee], ["sedan", 0x2a6fd0], ["van", 0xe9e4d6]] as const).map(([k, c]) => w.F(car(k, c)));
  /** Things on the rider's head, put there while he stands at home facing +z. */
  const onHead = (o: Object3D, p: V3) => { w.rider.root.rotation.y = 0; o.position.set(...p); w.rider.root.add(o); w.rider.root.updateMatrixWorld(true); w.rider.root.getObjectByName("head")!.attach(o); w.rider.root.rotation.y = -Math.PI / 2; return { o, s: o.scale.x }; };
  const beard = onHead(balbas(), [0, 1.425, 0.05]), cap = onHead(nightcap(0.098, 0xd8241c), [0, 1.585, 0.03]);
  const say = (t: string, l: number, d: number, c: string) => w.F(sulat(t, l, d, c)), mine = say("SA'YO", 5.2, 1.9, "#ffd21f"), notYet = say("HINDI PA", 5.6, 1.5, "#ffffff"), first = say("EXIT MO", 5.4, 1.7, "#ffd21f"), arrow = w.F(palaso(2.6, 1.3, 0xffb21a)), huh = w.F(board(["?"], 0.42, 0.46, "#ffd21f", "#16171a", 0.92)), fone = w.F(new Group()), chat = w.S(new Chat("Crush", [{ me: true, text: "Tara, kape?" }, { me: true, text: "Kahit signal lang" }, { text: "Seen", note: true }], "Active now"));

  fone.add(box(0.075, 0.15, 0.009, std(0x111216, 0.3), 0, 0, 0, 0.004), box(0.068, 0.138, 0.002, std(0xffffff, 0.4, 0, { emissive: 0xbfd8ff, emissiveIntensity: 1.6 }), 0, 0, 0.0055, 0.0008));

  huh.traverse((o) => { o.receiveShadow = false; }); huh.children[1].position.z += 0.005; // clear of the board, or the print flickers
  const dusk = (t: number, at: V3 = [0, 0, 0], span = 13, bright = 1) => {
    w.street.visible = w.road.visible = false; w.show(R.near, R.far); R.twinkle(t); beard.o.visible = cap.o.visible = lights.root.visible = lights.parol.visible = false;
    w.back.environmentIntensity = 0.85; w.sunB.intensity = 0.9; w.sunB.color.set(0xffa070); w.fore.environmentIntensity = 0.42 * bright; w.sunF.intensity = 2.5 * bright; w.sunF.color.set(0xffb07a); w.hemi.intensity = 0.95; w.hemi.color.set(0x9aa6ff); w.sun(at, span, [-9, 9, 6]);
    for (const p of R.lamps) { w.fire.put(p, 0.7, 0xfff0d0, 0.9); w.fire.put(p, 2.6, 0xffb060, 0.35); }
  };
  const spin = (m: Model, d: number) => { m.front.rotation.z = d / m.r[0]; m.rear.rotation.z = d / m.r[1]; };
  type On = { v?: number; nod?: number; look?: number; stop?: boolean; lean?: number; up?: number; hands?: Partial<ReturnType<typeof sit>> };
  /** A bike and rider `s` metres along a route. */
  const ride = (u: typeof U, r: Route, s: number, o: On = {}) => { const q = r.at(s); spin(u.m, s); u.place([sit(u.m, { nod: o.nod ?? 0.03, turn: o.look ?? 0, ...o.hands }, o.stop)], { at: q.at, turn: q.turn, lean: (o.lean ?? 0) - clamp((q.bend * (o.v ?? 5) ** 2) / 9.8, -0.3, 0.3), up: o.up }); return q; };
  /** Round and round on one lane; angle in radians. */
  const ring = (u: typeof U, rad: number, a: number, o: On = {}) => { spin(u.m, a * rad); u.place([sit(u.m, { nod: o.nod ?? 0.03, turn: o.look ?? 0, ...o.hands }, false)], { at: on(rad, a), turn: a - Math.PI / 2, lean: (o.lean ?? 0) - 0.2, up: o.up }); };
  const drive = (i: number, at: V3, turn: number, d = 0) => { const c = cars[i]; w.show(c); c.root.position.set(...at); c.root.rotation.set(0, turn, 0); c.tail.emissiveIntensity = 0.9; for (const x of c.wheels) x.rotation.z = d / 0.33; };
  const tric = (rad: number, a: number, t: number, bounce = 0) => { spin(T, a * rad); D.place([sit(T, { nod: 0.05, turn: 0.3 })], { at: on(rad, a, bounce), turn: a - Math.PI / 2 }); const c = Math.cos(a - Math.PI / 2), n = Math.sin(a - Math.PI / 2), o: V3 = [0.1, trike.ROOF + bounce - 0.02, -0.62], p = on(rad, a); rooster(w.cock, 1.25, { at: [p[0] + o[0] * c + o[2] * n, o[1], p[2] - o[0] * n + o[2] * c], turn: a - Math.PI / 2 + 0.5, pitch: 0.12 * wave(t, 9), squash: 0.3 * Math.abs(wave(t, 7.3)) }); };
  /** Camera that rides along: spots given ahead (+f), to the left (+l) and up, from a place and heading. */
  const along = (at: V3, turn: number, f: number, l: number, y: number): V3 => { const h = [-Math.cos(turn), Math.sin(turn)]; return [at[0] + f * h[0] + l * h[1], y, at[2] + f * h[1] - l * h[0]]; };
  const still = (t: number, p: V3, l: V3, fov: number, amp = 0.004, shake = 0): Cam => go(t, p, p, l, l, fov, 0, amp, shake);
  const lay = (o: Group, at: V3, turn: number) => { w.show(o); o.position.set(at[0], 0.0, at[2]); o.rotation.set(0, turn, 0); };

  // ---- the ways he goes ----
  const steady = () => OUT, inward = (a: number) => mix(OUT, IN, inOut(clamp((a - -48 * RAD) / (46 * RAD)))), outward = (from: number) => (a: number) => mix(IN, OUT, inOut(clamp((a - from) / (42 * RAD))));
  const rIn = new Route(S_, NORTH + 2 * Math.PI, inward), rOut = new Route(EAST, WEST, outward(96 * RAD)), rOff = new Route(EAST, WEST, outward(114 * RAD)), rFirst = new Route(S_, EAST, steady), rYield = new Route(S_, WEST, steady), rMiss = new Route(S_, WEST + 2 * Math.PI, () => 8.9);
  const w0 = 0.62, circle = (t: number) => 215 * RAD + w0 * t, loopShot = (grow: (t: number) => number, a: (t: number) => number, near: (t: number) => number): Shot => ({
    soft: 4, cam: (t) => { const p = on(IN, a(t)), h = a(t) - Math.PI / 2, k = near(t); return still(t, along(p, h, mix(2.4, 2.35, k), mix(-6.0, -2.0, k), mix(1.75, 1.35, k)), along(p, h, mix(0.1, 0.05, k), mix(1.5, 0.15, k), mix(1.75, 1.12, k)), mix(50, 37, k), 0.008); },
    draw(t) { const p = on(IN, a(t)); dusk(t, p, 6); ring(U, IN, a(t), { nod: 0.12 + 0.05 * wave(t, 2.1), look: -0.5 + 0.25 * wave(t, 0.9) }); popAt(beard.o, grow(t), beard.s * 1.25); wink.set(w, false, false); tric(OUT, a(t) - 1.05, t); drive(1, on(OUT, a(t) - 2.0), a(t) - 2.0 - Math.PI / 2, a(t) * OUT); },
  });
  const sYield = (t: number) => { const end = rYield.near(arm(S_, 13.6, -1.9)), k = clamp((t - CUTS.bagal) / (AT.stop - CUTS.bagal)); return end - 7.5 * (1 - k) ** 1.8; };
  const sLeft = (t: number) => rIn.near(on(OUT, -45 * RAD)) + 5.2 * (t - AT.left - 0.5), sOut0 = rOff.near(on(IN, 114 * RAD)), sOut = (t: number) => sOut0 + 5.4 * (t - AT.right - 0.4), sPast = rOut.near(on(IN, 97 * RAD)), sWait = (t: number) => sPast + 5.0 * (t - AT.past);
  const sFirst = (t: number) => rFirst.near(arm(S_, 21, -1.9)) + 5.3 * (t - AT.early), sMiss = (t: number) => rMiss.near(on(8.9, 172 * RAD)) + 2.8 * (t - AT.miss);
  const lineY = (t: number) => arm(S_, 25.5 - 3.0 * (t - CUTS.hazard), -1.9), away = (t: number) => arm(WEST, 14 + 3.2 * (t - CUTS.patay), 1.9);
  /** From above, with the way he is going (at `s0`) up the picture, so left is left. */
  const above = (t: number, r: Route, s: number, s0: number) => { const q = r.at(s), h = r.at(s0).turn; return still(t, along(q.at, h, -6.0, 0, 11.5), along(q.at, h, 1.5, 0, 0), 42); };
  return {
    ikot: loopShot((t) => ramp(t, 0.9, W.hook[3] + 0.4), circle, (t) => ramp(t, 0.5, 2.6)),
    ilaw: { soft: 5, cam: (t, s) => { const a = circle(t), p = on(IN, a), h = a - Math.PI / 2; return still(t, along(p, h, mix(-3.7, -3.1, inOut(clamp(s / 2.5))), -1.05, 1.05), along(p, h, -0.62, -0.02, 0.92), 30, 0.005); }, draw(t) { const a = circle(t); dusk(t, on(IN, a), 5); ring(U, IN, a, { look: -0.35 }); wink.set(w, false, flash(t, AT.on)); } },
    bagal: { soft: 4, cam: (t, s, k) => { const q = arm(S_, 13.6, -1.9); return go(t, along(q, -Math.PI / 2, -5.0, -1.9, 2.5), along(q, -Math.PI / 2, -4.1, -1.7, 2.3), along(q, -Math.PI / 2, 2, 1.0, 1.1), along(q, -Math.PI / 2, 2.4, 0.9, 1.15), 47, inOut(k), 0.004); },
      draw(t) { dusk(t, [1, 0, 10], 10); const s = sYield(t), stopped = t > AT.stop - 0.12, a = -90 * RAD + 0.55 * (t - AT.pass); ride(U, rYield, s, { v: 0, stop: stopped, look: 0.55 * ramp(t, AT.stop - 0.3, AT.stop + 0.1) - 0.85 * ramp(t, AT.pass - 0.5, AT.pass + 1.3), nod: 0.03 + 0.16 * Math.sin(Math.PI * clamp((t - AT.pass - 0.2) / 0.7)) }); wink.set(w, false, false); tric(OUT, a, t, 0.02 * Math.abs(wave(t, 13))); drive(2, on(OUT, a + 0.85), a + 0.85 - Math.PI / 2, a * OUT); drive(0, on(IN, a + 1.5), a + 1.5 - Math.PI / 2, a * IN); } },
    liko: { cam: (t) => above(t, rIn, sLeft(t), sLeft(AT.left + 0.8)),
      draw(t) { const s = sLeft(t), q = rIn.at(s); dusk(t, q.at, 9, 1.05); ride(U, rIn, s, { v: 3, look: 0.5 * Math.sin(Math.PI * clamp((t - AT.left + 0.35) / 0.7)) }); const k = flash(t, AT.left); wink.set(w, k, false, 1.7); if (t >= AT.left) { const z = rIn.at(s + 3.6); lay(arrow, z.at, z.turn + 0.35); } drive(1, on(OUT, 62 * RAD + 0.5 * (t - AT.left)), -28 * RAD + 0.5 * (t - AT.left), t * 5); } },
    labas: { cam: (t) => above(t, rOff, sOut(t), sOut(t) + 1.2),
      draw(t) { const s = sOut(t), q = rOff.at(s); dusk(t, q.at, 9, 1.05); ride(U, rOff, s, { v: 3, look: -0.4 * Math.sin(Math.PI * clamp((t - AT.right + 0.35) / 0.7)) }); const k = flash(t, AT.right); wink.set(w, false, k, 1.7); if (t >= AT.right) { lay(arrow, along(q.at, q.turn, 3.3, -1.3, 0), q.turn - 0.6); arrow.position.y = 0.25; } } },
    kailan: { cam: (t, s, k) => go(t, [10, 33, 10], [9, 31.5, 9.4], [-4.2, 0, -4.2], [-4.8, 0, -4.2], 57, inOut(k), 0.01),
      draw(t) { const s = sWait(t), q = rOut.at(s); dusk(t, [-5, 0, -5], 15, 1.08); lay(notYet, arm(NORTH, 11.4, -0.9), 45 * RAD); lay(mine, arm(WEST, 11.7, 0.8), 45 * RAD); popAt(notYet, 1 - ramp(t, AT.past, AT.past + 0.2) * 0.3, 1.0); popAt(mine, land(t, W.kailan[2] - 0.1, 0.4), 1.35); ride(U, rOut, s, { v: 3 }); const k = flash(t, AT.past + 0.1); wink.set(w, false, k, 3.6); if (t >= AT.past + 0.1) { const z = rOut.at(s + 4.4); lay(arrow, z.at, z.turn - 0.25); arrow.scale.setScalar(1.35); } else arrow.scale.setScalar(1); drive(2, on(IN, -20 * RAD + 0.5 * (t - AT.past)), -110 * RAD + 0.5 * (t - AT.past)); } },
    agad: { soft: 4, cam: (t) => { const s = sFirst(t), q = rFirst.at(s), b = rFirst.at(Math.max(2, s - 5.6)), k = mix(0.08, 0.27, inOut(ramp(t, AT.early + 0.5, AT.early + 2.2))); return still(t, [b.at[0] + 0.5, 3.1, b.at[2] + 0.4], [mix(q.at[0], 10, k), 0.4, mix(q.at[2], 5, k)], 54, 0.006); },
      draw(t) { const s = sFirst(t), q = rFirst.at(s); dusk(t, q.at, 9); lay(first, arm(EAST, 11.4, 1.0), -0.35); popAt(first, 1, 0.8); ride(U, rFirst, s, { look: -0.25 }); wink.set(w, false, flash(t, AT.early), 1.25); drive(0, on(IN, 20 * RAD + 0.5 * (t - AT.early)), -70 * RAD + 0.5 * (t - AT.early)); } },
    hazard: { soft: 4, cam: (t) => { const p = lineY(t); return still(t, along(p, -Math.PI / 2, 3.3, 0.95, 1.5), along(p, -Math.PI / 2, -0.9, 0.06, 1.15), 42, 0.006); },
      draw(t) { const p = lineY(t), d = 3 * t, k = flash(t, AT.hazard), q = arm(S_, 25.5 - 3.0 * (t - CUTS.hazard) + 3.3, -1.75), h = land(t, W.hazard[1], 0.35), shrug = ramp(t, W.hazard[2] - 0.1, W.hazard[2] + 0.2); dusk(t, p, 6); spin(X, d); spin(Y, d); U.place([sit(X, { nod: -0.03, turn: 0.12 * wave(t, 1.6) })], { at: p, turn: -Math.PI / 2 }); wink.set(w, k, k, 1.15); const g = sit(Y); V.place([{ ...g, turn: 0.35 * wave(t, 5), nod: 0.02, lean: g.lean - 0.12 * shrug, handL: [mix(g.handL[0], -0.12, shrug), mix(g.handL[1], 1.32, shrug), mix(g.handL[2], 0.5, shrug)], handR: g.handR }], { at: q, turn: -Math.PI / 2 }); const z = along(q, -Math.PI / 2, 0.1, 0, 2.02 + 0.03 * wave(t, 6)); popAt(huh, h); if (h > 0.01) { huh.position.set(...z); huh.rotation.set(0, Math.PI, 0.12 * wave(t, 4)); } } },
    lampas: { soft: 4, cam: (t, s, k) => go(t, [-18.6, 3.0, 1.2], [-17.6, 2.8, 1.6], [-8.6, 1.0, -0.9], [-8.4, 1.0, 0.8], 46, inOut(k), 0.006), draw(t) { const s = sMiss(t), q = rMiss.at(s); dusk(t, [-8, 0, 1], 10); lay(mine, arm(WEST, 10.6, 0.1), -Math.PI / 2); popAt(mine, 1, 0.62); const u = t - AT.miss; ride(U, rMiss, s, { look: -1.0 * ramp(u, -0.1, 0.35) * (1 - ramp(u, 2.0, 2.4)), nod: 0.0 }); wink.set(w, false, flash(t, CUTS.lampas - 0.2, AT.miss + 0.5), 1.2); } },
    // Everybody round again, to our own budots: 140 beats a minute.
    budots: { soft: 4, cam: (t, s) => { const a = 172 * RAD + 0.62 * s + 0.72, p = on(OUT, a), h = a - Math.PI / 2, k = inOut(clamp(s / 3)); return still(t, along(p, h, mix(4.0, 5.2, k), mix(-2.6, -3.0, k), mix(2.3, 3.2, k)), along(p, h, -1.6, 0.15, 1.05), 48, 0.008); },
      draw(t, s) { const b = (s * 140) / 60, sway = 0.26 * Math.sin(b * Math.PI), up = 0.1 * Math.abs(Math.sin(b * Math.PI)), a = 172 * RAD + 0.62 * s; dusk(t, [-6, 0, 3], 14, 1.05); ring(U, OUT, a + 0.72, { lean: sway + 0.1, look: 0.4 * Math.sin(b * Math.PI), hands: { handR: [-0.1, 1.5 + 0.18 * Math.sin(b * Math.PI), -0.42] } }); wink.set(w, false, false); tric(OUT, a + 0.36, t, up); ring(V, IN, a + 0.46, { lean: -sway + 0.1, up: 0.32 * Math.max(0, Math.sin(b * Math.PI * 0.5)), look: -0.3 }); cars.slice(0, 2).forEach((_, i) => { drive(i, on(OUT, a - 0.32 - i * 0.6, up * 0.6), a - 0.32 - i * 0.6 - Math.PI / 2, a * OUT); cars[i].root.rotateX(sway * 0.3); }); drive(3, on(OUT, a - 1.5, up * 0.6), a - 1.5 - Math.PI / 2, a * OUT); } },
    patay: { soft: 4, cam: (t, s, k) => { const p = away(t); return go(t, along(p, 0, -4.0, -2.0, 1.6), along(p, 0, -3.6, -1.9, 1.5), along(p, 0, -0.3, 0.05, 0.9), along(p, 0, -0.3, 0.05, 0.9), 37, inOut(k), 0.005); },
      draw(t) { const p = away(t), lit = t < AT.off, fall = clamp((t - AT.fall) / 0.45), d = 3.2 * t; dusk(t, p, 6); spin(X, d); U.place([sit(X, { nod: 0.03 + 0.2 * Math.sin(Math.PI * clamp((t - AT.off + 0.35) / 0.6)) })], { at: p, turn: 0 }); lights.root.visible = lights.parol.visible = cap.o.visible = true; cap.o.scale.setScalar(cap.s); lights.set(t, lit); lights.parol.scale.setScalar(0.8); if (lit) { const v = X.root.localToWorld(new Vector3(1.0, 1.05, 0)); w.fire.put([v.x, v.y, v.z], 1.1, 0xffc060, 0.5); for (let i = 0; i < 4; i++) { const z = X.root.localToWorld(new Vector3(mix(-0.4, 0.8, i / 3), 0.68, -0.2)); w.fire.put([z.x, z.y, z.z], 0.5, [0xff4030, 0xffc21a, 0x30e070, 0x4090ff][(i + Math.floor(t * 5)) % 4], 0.55); } } lights.parol.position.set(1.0 + 2.2 * fall, 1.05 - 0.95 * fall * fall, 0); lights.parol.rotation.set(0, Math.PI / 2, 0.9 * fall + 0.08 * wave(t, 5)); wink.set(w, false, flash(t, CUTS.patay - 0.2, AT.off), 1.2); } },
    crush: { soft: 5, cam: (t, s, k) => { const p = arm(WEST, 21, 2.6); return go(t, along(p, 0.35, 2.9, -1.5, 1.25), along(p, 0.35, 2.5, -1.35, 1.2), along(p, 0.35, 0.1, 0.0, 0.9), along(p, 0.35, 0.1, 0.0, 0.92), 36, inOut(k), 0.004); },
      draw(t) { const p = arm(WEST, 21, 2.6); dusk(t, p, 5); U.place([sit(X, { nod: 0.38, turn: 0.1, lean: 0.12, handL: [-0.17, 1.16, 0.055], handR: [-0.17, 1.16, -0.055] }, true)], { at: p, turn: 0.35 }); const k = flash(t, CUTS.crush - 0.1); wink.set(w, false, k, 1.1); const v = X.root.localToWorld(new Vector3(-0.235, 1.2, -0.03)); w.show(fone); fone.position.copy(v); fone.rotation.set(0, 0.35 + Math.PI / 2, 0, "YXZ"); fone.rotateX(-0.7); } },
    wala: { bg: ["#6f6aa8", "#2a2a55"], cam: (t, s, k) => studio(t, k, 0.66, { az: [-0.2, 0.04], el: [0.12, 0.07], y: 0.15 }), draw(t) { w.show(chat); w.lit([0, 0.15, 0], 0.4, 2.4); chat.root.position.set(0, 0.012, 0); chat.root.rotation.set(-0.1, 0, 0.0); const [a, b, c] = AT.msg; chat.set(clamp((t - a) / 0.16) + clamp((t - b) / 0.16) + clamp((t - c) / 0.16)); } },
    dulo: loopShot(() => 1, (t) => circle(t - SECONDS), (t) => 1 - ramp(t, CUTS.dulo + 0.25, SECONDS - 0.1)),
  };
}
export const film: Film = { SECONDS, CUTS, CAPTIONS, places: { wala: "gabi" }, bikes: { xrm, mio, trike }, make };
