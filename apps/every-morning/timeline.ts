// "Every Morning": she teleports to work, and teleporting makes a copy. Only her child asks. The script; design and shots:
// the hub, progress/jon-devs/2026-12-16-every-morning/design.md.
import type { VoiceLine } from "../../src/kit/config";
import { LAYOUT } from "./layout.gen";

/** [id, what's said, the pause before it (s)]. Lines in CHILD are the child's. */
export const SCRIPT: [id: string, text: string, pause: number][] = [
  ["a1", "Every morning, she teleports to work.", 0.3],
  ["a2", "But teleporting doesn't move her.", 0.5],
  ["a3", "It builds a copy of her there… and erases the one who stepped in.", 0.3],
  ["b1", "The copy has her face. Her memories. She's sure she's the real one.", 0.8],
  ["b2", "So nobody notices.", 0.4],
  ["b3", "Except her child.", 0.7],
  ["c1", "Are you the same mama from this morning?", 0.9],
  ["c2", "Of course, she says. I remember everything.", 0.7],
  ["c3", "But every copy does.", 0.7],
  ["c4", "Ten years. Five thousand trips. Five thousand mamas, erased.", 0.9],
  ["d1", "Then which one is my mama?", 1.0],
  ["e1", "So she stops. No more teleporting. From now on, it's only me.", 1.8],
  ["f1", "But mama… when you sleep, you go away too. Who wakes up?", 1.0],
  ["g1", "She tries to stay awake.", 1.5],
  ["g2", "And in the morning, somebody opens her eyes.", 1.8],
];
export const CHILD = ["c1", "d1", "f1"];
/** The words on screen: as said, with quotation marks; "|" splits a line in two. */
const SHOWN: Record<string, string> = {
  a3: "It builds a copy of her there…|and erases the one who stepped in.",
  b1: "The copy has her face. Her memories.|She’s sure she’s the real one.",
  c1: "“Are you the same mama|from this morning?”",
  c2: "“Of course,” she says.|“I remember everything.”",
  c4: "Ten years. Five thousand trips.|Five thousand mamas, erased.",
  d1: "“Then which one is my mama?”",
  e1: "So she stops.|No more teleporting.|“From now on, it’s only me.”",
  f1: "“But mama… when you sleep,|you go away too.|Who wakes up?”",
};
export const LINES: VoiceLine[] = SCRIPT.map(([id, text]) => ({ id, text, caption: SHOWN[id] ?? text.replace(/'/g, "’"), beat: LAYOUT.beats[id] ?? 0 }));
export const at = (id: string, frac = 0) => LAYOUT.beats[id] + frac * LAYOUT.seconds[id];
export const end = (id: string) => at(id, 1);
/** It ends on its own first frame: her eyes open, and it's morning again. */
export const SECONDS = Math.round((end("g2") + 1.5) * 30) / 30;
