// Part 02-fifteen (rework 2026-12-04), the picture: the floor from the inner door as the spark catches and the smoke
// gathers → the DJ reaching for the dead microphone → black when the lights go → from above, the floor turning to the one
// door → in the crush at eye level → the jam from behind, lit by the fire → the handle, the door held shut → the
// flashback: chapter 1's door swinging inward, in red → the door with its swing under their feet → the guards outside →
// down the corridor as the doors open and the fire comes. The second silence: the corridor, people knocked down → the jam
// in the fire → from above → the smoke filling the room → black. Then Sherilyn (2015) → the hallway, everyone down →
// her crawl → the handle pulled open → Jhunie at the site (2015) → the foam alight → the smoke coming down → the corridor.
import { AbsoluteFill } from "remotion";
import { Portrait } from "../../Boards";
import type { Layout } from "../../parts";
import { Black, Shade, type Shot } from "../../PartFilm";
import { Recon } from "../../recon/Recon";
import { R, ease } from "../../recon/poses";
import { events } from "./times";

const clamp = (v: number) => Math.max(0, Math.min(1, v));

export function shots(L: Layout): Shot[] {
  const l = L.lines, E = events(L), [b1, b2, b3, b4, b5] = E.beats;
  const smokeAt = (at: number) => 5.3 - 3.3 * ease((at - E.smoke) / 15);
  /** The doors opening: a light from the far end, then the fire's glow over everything. */
  const glow = (at: number) => {
    const r = clamp((at - E.rush) / 1.6), s = Math.sin(Math.PI * r);
    return <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 52%, rgba(255,190,110,${0.95 * s}) 0%, rgba(255,110,30,${0.7 * s}) ${20 + 50 * r}%, rgba(0,0,0,0) ${30 + 70 * r}%)`, mixBlendMode: "screen" }} />;
  };
  return [
    { from: 0, to: l.f3, draw: (t, len) => <Recon pose={R.party(t, len, 0.45 * ease((t - E.sparks) / 6), t > E.smoke ? smokeAt(t) : undefined)} /> },
    { from: l.f3, to: E.lightsOut, cut: true, draw: (t, len) => { const at = l.f3 + t; return <Recon pose={R.djMic(t, len, at < E.micDead ? 0.6 * clamp((at - E.micReach) / (E.micDead - E.micReach)) : 0.6 + 0.4 * clamp((at - E.micDead) / 0.3), 0.1 + 0.15 * ease((at - E.smoke) / 15), smokeAt(at))} />; } },
    { from: E.lightsOut, to: l.f6, cut: true, draw: () => <Black /> },
    { from: l.f6, to: l.f7, cut: true, draw: (t, len) => (<><Recon pose={R.rushAbove(t, len, 0.25 + 0.75 * ease(t / len))} /><Shade o={1 - t / 1.2} /></>) },
    { from: l.f7, to: l.f9, draw: (t, len) => <Recon pose={R.inCrush(t, len)} /> },
    { from: l.f9, to: E.stuck, draw: (t, len) => <Recon pose={R.jam(t, len)} /> },
    { from: E.stuck, to: E.why, cut: true, draw: (t, len) => <Recon pose={R.handle(t, len, 0)} /> },
    { from: E.why, to: l.f8, cut: true, draw: (t, len) => <Recon pose={R.door(t, len, ease((l.f9b + t - E.inward + 0.3) / 1.4))} /> },
    { from: l.f8, to: l.f10, cut: true, draw: (t, len) => <Recon pose={R.crowd(t, len)} /> },
    { from: l.f10, to: l.f11, cut: true, draw: (t, len) => <Recon pose={R.guards(t, len)} /> },
    { from: l.f11, to: b1, cut: true, draw: (t, len) => { const at = l.f11 + t; return (<><Recon pose={R.rush(t, len)} />{glow(at)}<Shade o={0.8 * (1 - clamp((at - E.opened) / 0.6))} /></>); } },
    // The second silence.
    { from: b1, to: b2, cut: true, draw: (t, len) => (<><Recon pose={R.backdraft(t, len, ease((t - 0.6) / (len * 0.55)))} />{glow(E.rush + 0.8 + t * 0.15)}</>) },
    { from: b2, to: b3, cut: true, draw: (t, len) => <Recon pose={R.jam(t, len)} /> },
    { from: b3, to: b4, draw: (t, len) => <Recon pose={R.rushAbove(t, len, 1, 1)} /> },
    { from: b4, to: b5, draw: (t, len) => <Recon pose={R.smokeFills(t, len, 4.6 - 3.8 * ease(t / len))} /> },
    { from: b5, to: l.f13, draw: (t, len) => (<><Recon pose={R.smokeFills(t + 20, len + 20, 0.8)} /><Shade o={t / (len * 0.7)} /></>) },
    { from: l.f13, to: l.f14, cut: true, draw: (t, len) => <Portrait src="assets/people/sherilyn-bruan-2015.jpg" k={t / (len + 1)} pos="33% 28%" zoom={1.35} box={{ w: 700, h: 760 }} name="Sherilyn Bruan" role="" /> },
    { from: l.f14, to: l.f15, cut: true, draw: (t, len) => <Recon pose={R.hallway(t, len)} /> },
    { from: l.f15, to: l.f16, draw: (t, len) => <Recon pose={R.crawl(t, len)} /> },
    { from: l.f16, to: l.f17, cut: true, draw: (t, len) => <Recon pose={R.handle(t, len, clamp((l.f16 + t - E.pull) / 1.2))} /> },
    { from: l.f17, to: E.foam, cut: true, draw: (t, len) => (<><Portrait src="assets/people/jhunie-mallari-2015.jpg" k={t / (len + 1)} name="Jhunie Mallari" role="" /><Shade o={(t - (len - 1)) / 1} /></>) },
    { from: E.foam, to: l.f19, cut: true, draw: (t, len) => <Recon pose={R.materials(t, len, 0.5 + 0.5 * ease(t / len))} /> },
    { from: l.f19, to: E.corridor, draw: (t, len) => <Recon pose={R.smokeLow(t, len, 3.6 - 2.6 * ease(t / len))} /> },
    { from: E.corridor, to: L.seconds, cut: true, draw: (t, len) => (<><Recon pose={R.corridorAfter(t, len)} /><Shade o={Math.max(1 - t / 1.5, (t - (len - 1.2)) / 1.2)} /></>) },
  ];
}
