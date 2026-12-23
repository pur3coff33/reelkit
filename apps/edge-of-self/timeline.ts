// "The Edge of Your Self": where do you end? Eleven psychedelic worlds of points of light exploding into one another.
// One narrator; the script, the bursts, then the shots in shots.ts. Idea and sources: hub progress/jon-devs/2026-12-16-edge-of-self.md.
import type { VoiceLine } from "../../src/kit/config";
import { LAYOUT } from "./layout.gen";

/** [id, what's said, the pause before it (s)]. */
export const SCRIPT: [id: string, text: string, pause: number][] = [
  ["a1", "Where do you end?", 0.3],
  ["a2", "Not at your skin. You shed thousands of cells from it every minute.", 0.6],
  ["b1", "Not at your breath. Every breath is borrowed, and given back.", 0.6],
  ["b2", "Not at your body. The iron in your blood was made inside a dying star.", 0.6],
  ["c1", "So you search for the edge. And it keeps moving.", 0.9],
  ["c2", "Maybe there is no edge. Only a pattern that holds its shape for a while… like a wave that thinks it's separate from the sea.", 0.8],
  ["c3", "Close your eyes. Try to find where you stop.", 1.2],
  ["d1", "And who's the one still looking?", 3.2],
];

/** The words on screen: as said; "|" splits a line into timed halves. */
const SHOWN: Record<string, string> = {
  a2: "Not at your skin.|You shed thousands of cells from it every minute.",
  b1: "Not at your breath.|Every breath is borrowed, and given back.",
  b2: "Not at your body.|The iron in your blood was made inside a dying star.",
  c1: "So you search for the edge.|And it keeps moving.",
  c2: "Maybe there is no edge.|Only a pattern that holds its shape for a while…|like a wave that thinks it’s separate from the sea.",
  c3: "Close your eyes.|Try to find where you stop.",
  d1: "And who’s the one still looking?",
};

export const LINES: VoiceLine[] = SCRIPT.map(([id, text]) => ({
  id,
  text,
  caption: SHOWN[id] ?? text.replace(/'/g, "’"),
  beat: LAYOUT.beats[id] ?? 0,
}));

export const at = (id: string, frac = 0) => (LAYOUT.beats[id] ?? 0) + frac * (LAYOUT.seconds[id] ?? 0);
export const end = (id: string) => at(id, 1);

/** Exact film length, rounded to a whole 30 fps frame count so the loop lands cleanly on frame 0. */
export const SECONDS = Math.round((end("d1") + 2.6) * 30) / 30;

/** Seconds from the first spark to the last point landing in the new scene. */
export const FLIGHT = 1.15;

export type Blast = { name: string; at: number; x: number; y: number; power: number; core: [number, number, number] };

/** Eleven particle-explosion transitions: every scene shatters into the next, and the last lands back on frame 0. */
export const BLASTS: Blast[] = [
  { name: "cells", at: 1.8, x: 540, y: 800, power: 1.05, core: [1, 0.35, 0.25] },
  { name: "canopy", at: 7.35, x: 540, y: 780, power: 1.0, core: [0.15, 0.95, 0.72] },
  { name: "veins", at: 14.2, x: 540, y: 800, power: 1.1, core: [1, 0.16, 0.26] },
  { name: "supernova", at: 17.75, x: 540, y: 780, power: 1.35, core: [1, 0.78, 0.32] },
  { name: "labyrinth", at: 22.0, x: 540, y: 800, power: 1.15, core: [0.35, 0.65, 1] },
  { name: "mandala", at: 28.4, x: 540, y: 800, power: 1.05, core: [0.95, 0.28, 0.85] },
  { name: "ocean", at: 34.6, x: 540, y: 840, power: 1.15, core: [0.1, 0.9, 1] },
  { name: "aurora", at: 40.6, x: 540, y: 760, power: 0.95, core: [0.35, 1, 0.65] },
  { name: "cosmos", at: 45.8, x: 540, y: 780, power: 1.1, core: [0.72, 0.38, 1] },
  { name: "eclipse", at: 48.95, x: 540, y: 780, power: 1.2, core: [1, 0.75, 0.35] },
  { name: "again", at: SECONDS - FLIGHT, x: 540, y: 800, power: 1.05, core: [0.95, 0.55, 1] },
];
