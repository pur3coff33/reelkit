// "Your Green": what if your green is my red? (The inverted spectrum: John Locke, 1690.) The script, scene by scene. A voice
// calls a red world green; the viewer stares at a red leaf; it turns grey and they see a green one, which no screen is
// showing. When each line starts comes from layout.gen.ts (`npx tsx apps/your-green/layout.ts`).
import type { VoiceLine } from "../../src/kit/config";
import { LAYOUT } from "./layout.gen";

export const SCENE_NAMES = ["hook", "word", "stare", "ghost", "doubt", "sky"] as const;
export type SceneName = (typeof SCENE_NAMES)[number];

/** [id, what he says, the words on screen ("|" splits them; "" shows none), the pause before it]. */
export type Said = [id: string, text: string, caption?: string, pause?: number];

export const SCRIPT: Record<SceneName, Said[]> = {
  hook: [
    ["h1", "This is green.", undefined, 0.7],
    ["h2", "Grass is green.", undefined, 2.2],
    ["h3", "Forests are green.", undefined, 2.1],
    ["h4", "You want to correct me.", undefined, 1.9],
    ["h5", "But this is what green looks like… to me.", "But this is what green looks like…|to me.", 1],
  ],
  word: [
    ["w1", "When you were small, somebody pointed at a leaf, and gave you a word.", "When you were small, somebody pointed at a leaf,|and gave you a word.", 1.4],
    ["w2", "Somebody pointed at the same leaf, and gave it to me.", "Somebody pointed at the same leaf,|and gave it to me.", 1.2],
    ["w3", "Same leaf. Same word. And nobody ever checked the colour.", "Same leaf. Same word.|And nobody ever checked the colour.", 0.8],
  ],
  // No captions once the stare is on: reading them would move the viewer's eyes. `stareFrom`…`TURN` is at least STARE long.
  stare: [
    ["s1", "Let me show you where colour lives.", undefined, 1.2],
    ["s2", "Look at the dot. Don't move your eyes.", "Look at the dot.\nDon’t move your eyes.", 1.0],
    ["s3", "Light is only a wave. It carries no colour of its own.", "", 1.6],
    ["s4", "It crosses the dark, it falls into you… and you do the painting.", "", 1.0],
    ["s5", "Stay on the dot.", "", 1.0],
  ],
  ghost: [
    ["g1", "If the leaf just turned green… it didn't. It's grey.", "If the leaf just turned green… it didn’t.|It’s grey.", 1.3],
    ["g2", "That green isn't in this video. You made it.", "That green isn’t in this video.|You made it.", 0.8],
    ["g3", "And no one else will ever see it.", undefined, 0.7],
  ],
  doubt: [
    ["d1", "So what does your green look like, to me?", undefined, 1.6],
    ["d2", "People have been asking for more than three hundred years. No one has found a way to check.", "People have been asking|for more than three hundred years.|No one has found a way to check.", 1.2],
    ["d3", "Billions of us. Each one alone, in a private universe of colour.", "Billions of us.|Each one alone, in a private universe of colour.", 1.8],
  ],
  sky: [
    ["e1", "And still… some evening, you'll stop, and point at the sky.", "And still… some evening,|you’ll stop, and point at the sky.", 3.2],
    ["e2", "And someone beside you will look up, and say…", undefined, 0.8],
    ["e3", "Beautiful.", undefined, 1.3],
    ["e4", "And you'll say yes.", undefined, 2.6],
    ["e5", "And neither of you will ever know what the other one saw.", "And neither of you will ever know|what the other one saw.", 1.6],
  ],
};

/** For the narrator: the same words, marked where the first read ran on or rushed. */
const SAY: Record<string, string> = {
  e1: "And still, some evening, you'll stop and point at the sky.",
  e2: "And someone beside you will look up and say:",
  e5: "And neither of you <short pause> will ever know <short pause> what the other one saw.",
};

/** The least time the viewer looks at the dot before the leaf turns grey, and the least it stays grey. */
export const STARE = 15, GHOST = 9;
/** The end: the picture sinks back into the red leaf the film opens on. */
export const TAIL = 3;

export type Layout = { scenes: Record<SceneName, { from: number; to: number }>; beats: Record<string, number>; seconds: Record<string, number>; total: number };

/** Places every line from how long each took to say. Scenes start on whole seconds (a beat of the score). */
export function layOut(secs: Record<string, number>): Layout {
  const scenes = {} as Layout["scenes"], beats: Record<string, number> = {};
  let t = 0;
  for (const name of SCENE_NAMES) {
    const from = Math.ceil(t - 0.05);
    t = from;
    for (const [id, , , pause = 0.8] of SCRIPT[name]) {
      beats[id] = t += pause;
      t += secs[id];
    }
    if (name === "stare") t = Math.max(t + 0.9, beats.s2 + STARE);
    if (name === "ghost") t = Math.max(t + 0.6, from + GHOST);
    if (name === "hook" || name === "word") t += 0.4;
    if (name === "sky") t += TAIL;
    scenes[name] = { from, to: Math.ceil(t - 0.05) };
    t = scenes[name].to;
  }
  return { scenes, beats, seconds: secs, total: t };
}

export const SECONDS = LAYOUT.total;
export const SPAN = LAYOUT.scenes;
/** The moment the leaf turns grey. */
export const TURN = SPAN.ghost.from;

export const LINES: VoiceLine[] = SCENE_NAMES.flatMap((s) => SCRIPT[s].map(([id, text, caption]) => ({ id, text, caption: caption ?? text, beat: LAYOUT.beats[id] ?? 0, ...(SAY[id] ? { narration: { say: SAY[id] } } : {}) })));

/** Where one picture explodes into the next (the old dots films' way; the user asked for it back, 2026-12-15): when, where
 * in the frame, and how hard. The points land about a second and a half later, as he starts to speak. The picture and
 * the score both read this. */
export const BLASTS: { name: string; at: number; x: number; y: number; power: number; core: [number, number, number] }[] = [
  { name: "meadow", at: (LAYOUT.beats.h2 ?? 0) - 1.25, x: 540, y: 830, power: 1, core: [1, 0.25, 0.3] },
  { name: "forest", at: (LAYOUT.beats.h3 ?? 0) - 1.25, x: 540, y: 760, power: 0.9, core: [1, 0.65, 0.15] },
  { name: "word", at: (LAYOUT.beats.w1 ?? 0) - 1.45, x: 430, y: 730, power: 1.1, core: [1, 0.2, 0.3] },
  { name: "rosette", at: (LAYOUT.beats.d1 ?? 0) - 1.4, x: 540, y: 830, power: 1.1, core: [0.2, 1, 0.5] },
  { name: "iris", at: (LAYOUT.beats.d2 ?? 0) - 1.15, x: 540, y: 800, power: 0.9, core: [0.6, 0.4, 1] },
  { name: "sky", at: (LAYOUT.beats.e1 ?? 0) - 2.6, x: 540, y: 740, power: 1.35, core: [1, 0.6, 0.25] },
  { name: "again", at: LAYOUT.total - 1.65, x: 540, y: 830, power: 1, core: [1, 0.45, 0.4] },
];

/** When a line starts, and a moment `frac` of the way through it. */
export const at = (id: string, frac = 0) => LAYOUT.beats[id] + frac * LAYOUT.seconds[id];
export const end = (id: string) => at(id, 1);
