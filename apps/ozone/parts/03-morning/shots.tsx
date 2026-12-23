// Part 03-morning (rework 2026-12-04), the picture: the club gutted, from a rooftop (AP) → firefighters kneeling among the
// dead at the inner door → two firefighters carrying one of the dead out to the street → the table: shoes, makeup kits,
// jewelry → the guard alone at the open doors → President Ramos at the scene (AP, name card: his first appearance). The
// third silence: dawn down the corridor → the table from above → one pair of shoes. Then the vigil (AP).
import { Photo, Portrait } from "../../Boards";
import type { Layout } from "../../parts";
import { Shade, type Shot } from "../../PartFilm";
import { Recon } from "../../recon/Recon";
import { R } from "../../recon/poses";
import { events } from "./times";

export function shots(L: Layout): Shot[] {
  const l = L.lines, E = events(L);
  return [
    { from: 0, to: l.m2, draw: (t, len) => <Photo src="assets/ap-1996-rooftop.jpg" size={{ width: 976, height: 549 }} move={{ from: [0.5, 0.55, 1.0], to: [0.56, 0.3, 1.3] }} k={t / (len + 0.5)} /> },
    { from: l.m2, to: l.m4, cut: true, draw: (t, len) => <Recon pose={R.firefighters(t, len)} /> },
    { from: l.m4, to: l.m7, cut: true, draw: (t, len) => <Recon pose={R.carryOut(t, len)} /> },
    { from: l.m7, to: l.m10, cut: true, draw: (t, len) => (<><Recon pose={R.table(t, len)} /><Shade o={1 - t / 1.0} /></>) },
    { from: l.m10, to: l.m12, cut: true, draw: (t, len) => <Recon pose={R.guardAlone(t, len)} /> },
    { from: l.m12, to: E.silent, cut: true, draw: (t, len) => <Portrait src="assets/ap-1996-ramos.jpg" card k={t / (len + 1)} name="Fidel V. Ramos" role="President of the Philippines" /> },
    { from: E.silent, to: E.table, cut: true, draw: (t, len) => (<><Recon pose={R.after(t, len, Math.min(1, t / (len * 0.8)))} /><Shade o={1 - t / 2.0} /></>) },
    { from: E.table, to: E.alone, draw: (t, len) => <Recon pose={R.tableHigh(t, len)} /> },
    { from: E.alone, to: E.vigil, draw: (t, len) => (<><Recon pose={R.alone(t, len)} /><Shade o={(t - (len - 1.2)) / 1.2} /></>) },
    { from: E.vigil, to: L.seconds, cut: true, draw: (t, len) => <Photo src="assets/ap-1996-vigil.jpg" size={{ width: 976, height: 549 }} move={{ from: [0.5, 0.5, 1.0], to: [0.4, 0.68, 1.22] }} k={t / len} /> },
  ];
}
