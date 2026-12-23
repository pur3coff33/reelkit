// The narration as SubRip captions for YouTube's CC button. Nothing is burned into the picture (the user, 2026-12-03:
// "remove the caption too"); join.ts writes out/ozone-16x9.srt beside the film. Each line's `caption` (digits, the
// real spelling of names) timed to its take, the way the burned-in captions used to be.
// Node-safe on purpose (join.ts runs it under tsx): scripts and layouts only, never films.ts, whose shots load React and
// font files.
import { captionCues } from "../../src/kit/doc/film";
import { LAYOUT as L0 } from "./parts/00-open/layout.gen";
import { SCRIPT as S0 } from "./parts/00-open/script";
import { LAYOUT as L1 } from "./parts/01-graduation/layout.gen";
import { SCRIPT as S1 } from "./parts/01-graduation/script";
import { LAYOUT as L2 } from "./parts/02-fifteen/layout.gen";
import { SCRIPT as S2 } from "./parts/02-fifteen/script";
import { LAYOUT as L3 } from "./parts/03-morning/layout.gen";
import { SCRIPT as S3 } from "./parts/03-morning/script";
import { LAYOUT as L4 } from "./parts/04-why/layout.gen";
import { SCRIPT as S4 } from "./parts/04-why/script";
import { LAYOUT as L5 } from "./parts/05-answers/layout.gen";
import { SCRIPT as S5 } from "./parts/05-answers/script";
import { LAYOUT as L6 } from "./parts/06-same-room/layout.gen";
import { SCRIPT as S6 } from "./parts/06-same-room/script";
import { type Layout, ORDER, type PartId, type PartScript } from "./parts";

const PARTS: Record<PartId, { script: PartScript; layout: Layout }> = {
  "00-open": { script: S0, layout: L0 },
  "01-graduation": { script: S1, layout: L1 },
  "02-fifteen": { script: S2, layout: L2 },
  "03-morning": { script: S3, layout: L3 },
  "04-why": { script: S4, layout: L4 },
  "05-answers": { script: S5, layout: L5 },
  "06-same-room": { script: S6, layout: L6 },
};

type Cue = { at: number; to: number; text: string };

/** Seconds as SubRip writes them: hh:mm:ss,mmm. */
export function srtTime(seconds: number) {
  const ms = Math.round(seconds * 1000), h = Math.floor(ms / 3_600_000), m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000), pad = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms % 1000, 3)}`;
}

export function toSrt(cues: Cue[]) {
  return cues.map((c, i) => `${i + 1}\n${srtTime(c.at)} --> ${srtTime(c.to)}\n${c.text}\n`).join("\n");
}

/** Every part's caption cues in film time (`starts`: each part's start in the joined film, chapters.ts), in order, each
 *  ending no later than the next begins. */
export function filmCues(starts: number[]): Cue[] {
  const all = ORDER.flatMap((id, p) => {
    const { script, layout } = PARTS[id];
    const lines = script.lines.map((l) => ({ id: l.id, caption: l.caption, at: layout.lines[l.id], seconds: layout.spoken[l.id], lead: layout.lead[l.id] }));
    return captionCues(lines).map((c) => ({ at: starts[p] + c.at, to: starts[p] + c.to, text: c.text }));
  }).sort((a, b) => a.at - b.at);
  return all.map((c, i) => ({ ...c, to: i + 1 < all.length ? Math.min(c.to, all[i + 1].at) : c.to })).filter((c) => c.to > c.at);
}
