// The night's clock (the style guide: recurring timestamps through the catalyst). Each mark comes from a source; where
// they disagree, the time is hedged ("≈"); the spread goes in the description. PartFilm draws them top right (ClockStamp, Boards.tsx).
import { said, type Layout, type PartId } from "./parts";

export type ClockMark = { from: number; to: number; day: string; time: string };

const MON = "Monday, 18 March 1996", TUE = "Tuesday, 19 March 1996";

export const CLOCKS: Partial<Record<PartId, (L: Layout) => ClockMark[]>> = {
  // g6 "by eight or nine o'clock, the place was already packed" (Esquire); g9 "By midnight" (AP).
  "01-graduation": (L) => [
    { from: L.lines.g6, to: L.lines.g7, day: MON, time: "8–9 PM" },
    { from: L.lines.g9, to: L.lines.g10 + L.spoken.g10, day: MON, time: "Near midnight" }, // off before the silence
  ],
  // f1 "just before twelve": 11:35 (Wikipedia), 11:45 (FlipScience), about 11:30 (Urban Roamer), "shortly after
  // midnight" (AP). Shown until the seconds counter takes over (f3).
  "02-fifteen": (L) => [
    { from: L.lines.f1, to: L.lines.f3, day: MON, time: "≈ 11:35 PM" },
  ],
  // m1 "About two hours after it started" (AP); m12 "That afternoon" (Manila Bulletin).
  "03-morning": (L) => [
    { from: L.lines.m1, to: L.lines.m2, day: TUE, time: "≈ 2 AM" },
    { from: L.lines.m12, to: L.lines.m13, day: TUE, time: "Afternoon" },
  ],
  // z1: the fire started at 01:26 on 1 January 2026 (Wikipedia, "2026 Crans-Montana bar fire"); z4 "68 seconds later".
  "06-same-room": (L) => [
    { from: L.lines.z1 + 0.4, to: L.lines.z3, day: "1 January 2026 · Crans-Montana", time: "1:26 AM" },
    { from: said(L, "z4", "seconds later"), to: L.lines.z5, day: "1 January 2026 · Crans-Montana", time: "+ 68 s" },
  ],
};
