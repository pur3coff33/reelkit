// Part 04-why, "But Why?" (event first, 2026-12-04: the club's history after the night, as the answer to its questions),
// the picture: the plan filling, 35 then almost 400, its doors in red, under the three questions → the building (2008
// photo) → Timog at night, the front → the empty white model while Chua's name goes on the company → students dancing →
// the papers stamped → the model with 35 people on its floor → the inner door turned inward (its swing in red) → all
// three doors in red → the room with its foam and cartons → the 1995 certificate stamped, every paper. No re-enactment of
// the night is shown again: records, the plan and the model.
import { PaperStack, PlanBoard, Photo, type Sheet } from "../../Boards";
import type { Layout } from "../../parts";
import type { Shot } from "../../PartFilm";
import { Recon } from "../../recon/Recon";
import { R, ease } from "../../recon/poses";
import { events } from "./times";

export function shots(L: Layout): Shot[] {
  const l = L.lines, e = events(L);
  const sheets = (from: number): Sheet[] => [
    { title: "Building permit", sub: "Construction · 1991", stamp: "Approved", in: Math.min(e.arrive[0], e.stamps[0] - 0.5) - from, at: e.stamps[0] - from },
    { title: "Building permit", sub: "Renovation · 1992", stamp: "Approved", in: Math.min(e.arrive[1], e.stamps[1] - 0.4) - from, at: e.stamps[1] - from },
    { title: "Certificate of occupancy", sub: "Ozone Disco · Timog Avenue", stamp: "Approved", in: e.stamps[2] - 0.5 - from, at: e.stamps[2] - from },
  ];
  const later = (from: number): Sheet[] => [...sheets(from), { title: "Certificate of annual inspection", sub: "1995", stamp: "Approved", in: l.p11 + 0.2 - from, at: e.stamp1995 - from }];
  const q = e.questions;
  return [
    { from: q.from, to: q.to, draw: (t) => <PlanBoard k={Math.min(1, (t + 0.4) / Math.max(1, l.w2 - 0.5))} red={ease((t - (l.w2 - 0.3)) / 1.2)} counter={false} /> },
    { from: l.w4, to: l.b6, cut: true, draw: (t, len) => <Photo src="assets/ozone-2008.jpg" size={{ width: 2592, height: 1944 }} move={{ from: [0.5, 0.5, 1.0], to: [0.52, 0.42, 1.15] }} k={t / (len + 0.6)} /> },
    { from: l.b6, to: l.b9, draw: (t, len) => <Recon pose={R.street(t, len)} /> },
    { from: l.b9, to: l.b12, draw: (t, len) => <Recon pose={R.capacity(t, len, 0)} /> },
    { from: l.b12, to: l.p2, draw: (t, len) => <Recon pose={R.party(t, len)} /> },
    { from: l.p2, to: l.p3, cut: true, draw: (t) => <PaperStack t={t} sheets={sheets(l.p2)} /> },
    { from: l.p3, to: l.p7, draw: (t, len) => <Recon pose={R.capacity(t, len, 35)} /> },
    { from: l.p7, to: l.p8, cut: true, draw: (t, len) => <Recon pose={R.door(t, len, ease((l.p7 + t - e.inward + 0.4) / 1.4))} /> },
    { from: l.p8, to: l.p10, draw: (t, len) => <Recon pose={R.arc(t, len)} /> },
    { from: l.p10, to: l.p11, draw: (t, len) => <Recon pose={R.materials(t, len, 0)} /> },
    { from: l.p11, to: L.seconds, cut: true, draw: (t) => <PaperStack t={t} sheets={later(l.p11).slice(3)} /> },
  ];
}
