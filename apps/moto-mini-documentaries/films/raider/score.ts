// The film's own music, in G major: marimba in front, a plucked double bass, harp, a flute that answers, claps. Four notes stand for the four letters
// (D: G4, O: B4, H: D5, C: E5). The marimba plays only the ones we know: one after 2004, two after 2009, three after 2016, and all four, in order,
// on "Double Overhead Camshaft". It stops for every wrong guess and comes back on the answer. The grid lands on the first "D" and on "Double".
//   npx tsx apps/moto-mini-documentaries/films/raider/score.ts  → out/raider/score.wav
import { instrument } from "../../../../src/kit/music/sampler";
import { Session } from "../../../../src/kit/music/studio";
import { clap, hat, kick, writeWav } from "../../../../src/kit/music/synth";
import { AT, CUTS, SECONDS } from "./cues";
import { W } from "./timing.gen";

type Bars = [root: string, fifth: string, tones: string[]][];
const G: Bars[0] = ["G1", "D2", ["G3", "B3", "D4", "G4"]], Em: Bars[0] = ["E1", "B1", ["G3", "B3", "E4", "G4"]], C: Bars[0] = ["C2", "G2", ["G3", "C4", "E4", "G4"]], D: Bars[0] = ["D2", "A2", ["A3", "D4", "F#4", "A4"]], Bm: Bars[0] = ["B1", "F#2", ["F#3", "B3", "D4", "F#4"]];
const LETTER = ["G4", "B4", "D5", "E5"];
/** `known`: which letters the marimba may play (0 D, 1 O, 2 H, 3 C). */
type Act = { from: number; play: "wait" | "groove" | "stop" | "hush" | "drive" | "sneak" | "lift"; bars: Bars; known: number[]; hats?: number };
const V: Bars = [G, Em, C, D], U: Bars = [Em, C, G, D];
const ACTS: Act[] = [
  { from: 0, play: "wait", bars: [G], known: [] }, { from: CUTS.letra, play: "stop", bars: [G], known: [] }, { from: CUTS.tropa, play: "sneak", bars: [G], known: [] }, { from: CUTS.baliktad, play: "stop", bars: [G], known: [] },
  { from: CUTS.y04, play: "groove", bars: V, known: [] }, { from: CUTS.cmali, play: "stop", bars: [G], known: [] }, { from: CUTS.cam, play: "groove", bars: V, known: [3], hats: 1 },
  { from: CUTS.hmali, play: "stop", bars: [G], known: [] }, { from: CUTS.xray, play: "groove", bars: U, known: [2, 3], hats: 1 }, { from: CUTS.y16, play: "lift", bars: U, known: [2, 3], hats: 1 },
  { from: CUTS.omali, play: "stop", bars: [G], known: [] }, { from: W.o[1] - 0.05, play: "groove", bars: V, known: [1, 2, 3], hats: 1 }, { from: CUTS.y17, play: "lift", bars: [C, D, Bm, Em], known: [1, 2, 3], hats: 1 }, { from: CUTS.gsx, play: "groove", bars: U, known: [1, 2, 3], hats: 1 }, { from: CUTS.y25, play: "lift", bars: [C, D, Em, G], known: [1, 2, 3], hats: 1 },
  { from: CUTS.shadow, play: "hush", bars: [Em, C], known: [] }, { from: CUTS.kulang, play: "hush", bars: [Em, D], known: [1, 2, 3] }, { from: CUTS.dalawa, play: "groove", bars: V, known: [1, 2, 3], hats: 1 }, { from: CUTS.hingal, play: "drive", bars: [Em, C, D, D], known: [1, 2, 3], hats: 1 },
  { from: W.buo[0] - 0.4, play: "stop", bars: [G], known: [] }, { from: W.buo[0] + 1.15, play: "lift", bars: [G, C, G, D], known: [0, 1, 2, 3], hats: 1 }, { from: CUTS.joke, play: "sneak", bars: [G], known: [] }, { from: CUTS.diown, play: "stop", bars: [G], known: [] },
  { from: CUTS.tcarb, play: "groove", bars: V, known: [0, 1, 2, 3], hats: 1 }, { from: SECONDS - 1.1, play: "stop", bars: [G], known: [] },
];

async function main() {
  const A = AT.pop[0], B = W.buo[0], N = Math.round((B - A) / (60 / 124) / 4) * 4, beat = (B - A) / N, at = (b: number) => A + b * beat, room = (mix: number) => ({ seconds: 1.1, mix, gap: 0.012 });
  const [bass, marimba, harp, flute, violin] = await Promise.all([instrument("Strings/Solo Contrabass/Pizz"), instrument("Percussion/Marimba"), instrument("Strings/Harp"), instrument("Woodwinds/Flute/susNV"), instrument("Strings/Violin Section/Pizz")]);
  const s = new Session(SECONDS, 23), low = s.stem("bass", { lufs: -20, high: 2000, warmth: 0.45, hall: room(0.07), loose: { time: 0.005, velocity: 0.08 } }), mar = s.stem("marimba", { lufs: -22, low: 110, high: 8000, hall: room(0.2), loose: { time: 0.006, velocity: 0.1 } });
  const hp = s.stem("harp", { lufs: -25, low: 120, high: 7000, hall: room(0.35), loose: { time: 0.008, velocity: 0.1 } }), fl = s.stem("flute", { lufs: -28, low: 250, high: 8000, hall: room(0.4), loose: { time: 0.01, velocity: 0.08 } }), top = s.stem("violins", { lufs: -28, low: 220, high: 7000, hall: room(0.3), loose: { time: 0.008, velocity: 0.1 } }), drums = s.stem("drums", { lufs: -21, hall: { seconds: 0.5, mix: 0.09, gap: 0.01 } });
  const full = (t: number, gap: number[]) => { LETTER.forEach((n, i) => { mar.note(marimba, n, t + gap[i], 1.4, 0.95); hp.note(harp, n, t + gap[i], 2, 0.8); low.note(bass, ["G1", "B1", "D2", "G2"][i], t + gap[i], 0.6, 0.85); }); };
  const land = (t: number) => { low.note(bass, "G1", t, 1.4, 0.95); for (const n of ["G3", "D4", "G4", "B4"]) hp.note(harp, n, t, 2, 0.75); mar.note(marimba, "G3", t, 1.2, 0.8); drums.add(kick(1.25), t, 0.95); };
  full(0, AT.pop); full(0, AT.word); // the four letters, asked and answered
  for (const t of [CUTS.cam + 0.08, CUTS.xray + 0.08, W.o[1], CUTS.y04]) land(t - 0.02);
  // the wrong guesses: two low steps down, like a shrug
  for (const x of [AT.xC, AT.xH, AT.xO - 0.75]) { low.note(bass, "D2", x + 0.02, 0.3, 0.8); low.note(bass, "C#2", x + 0.32, 0.5, 0.7); }
  AT.flip.forEach((t, i) => { mar.note(marimba, ["D4", "C#4", "C4", "B3"][i], t, 0.5, 0.8); low.note(bass, ["D2", "C#2", "C2", "B1"][i], t, 0.4, 0.8); }); land(CUTS.pinsan + 0.05);
  for (let b = -Math.ceil(A / beat); at(b) < SECONDS - 0.3; b++) {
    const t = at(b); if (t < 0.1) continue; let i = 0; while (i + 1 < ACTS.length && t >= ACTS[i + 1].from - 0.02) i++;
    const a = ACTS[i], first = Math.ceil((a.from - 0.02 - A) / beat - 1e-6), n = b - first, q = ((b % 4) + 4) % 4, bar = a.bars[Math.floor(Math.max(0, n) / 4) % a.bars.length], [root, fifth, K] = bar;
    if (a.play === "stop") continue;
    if (a.play === "wait") { mar.note(marimba, q % 2 ? "D4" : "G3", t, 0.5, 0.6); if (q % 2 === 0) low.note(bass, "G1", t, 0.4, 0.5); mar.note(marimba, "B3", t + beat / 2, 0.4, 0.38); continue; }
    if (a.play === "sneak") { const walk = ["G1", "B1", "D2", "E2", "F2", "E2", "D2", "B1"]; low.note(bass, walk[((n % 8) + 8) % 8], t, 0.35, 0.85); if (n % 2) { mar.note(marimba, "B3", t, 0.25, 0.6, { pan: 0.2 }); mar.note(marimba, "F4", t, 0.25, 0.55, { pan: 0.2 }); } drums.add(hat(), t + beat / 2, 0.12, 0.25); continue; }
    if (a.play === "hush") { hp.note(harp, K[q], t, 1.8, 0.5); if (q === 0) low.note(bass, root, t, 1.4, 0.55); if (a.known.length && q) mar.note(marimba, LETTER[q], t + beat / 2, 0.8, 0.42); continue; }
    // groove, lift, drive: bass on one and three, the marimba's off-beat figure, claps on two and four
    const big = a.play !== "groove"; if (q === 0 || q === 2) low.note(bass, q ? fifth : root, t, 0.6, q ? 0.72 : 0.92); if (q === 3 || (big && q === 1)) low.note(bass, q === 3 ? root : fifth, t + beat / 2, 0.3, 0.6);
    for (const [o, k, v] of a.play === "drive" ? ([[0, 0, 0.75], [0.25, 1, 0.5], [0.5, 2, 0.65], [0.75, 1, 0.5]] as const) : ([[0, 0, 0.62], [0.5, 2, 0.55], [0.75, 1, 0.42]] as const)) mar.note(marimba, K[k], t + o * beat, 0.3, v, { pan: -0.18 });
    // the letters we know, one a beat, every other bar
    if (a.known.includes(q) && Math.floor(b / 4) % 2 === 0) { mar.note(marimba, LETTER[q], t, 0.7, 0.92, { pan: 0.15 }); hp.note(harp, LETTER[q], t, 1.2, 0.6); }
    else if (big && Math.floor(b / 4) % 2 && q % 2 === 0) fl.note(flute, q ? K[2] : K[3], t, 1.6 * beat, 0.55, { pan: 0.25 });
    if (big && q % 2) top.note(violin, K[3], t + beat / 2, 0.25, 0.5, { pan: 0.3 });
    if (q === 0 || q === 2) drums.add(kick(), t, q ? 0.62 : 0.82); if (big && q === 1) drums.add(kick(), t + beat * 0.75, 0.4); if (q % 2) drums.add(clap(), t, big ? 0.34 : 0.24); if (a.hats) for (const [o, g] of [[0.5, 0.15], [0.25, 0.05], [0.75, 0.08]]) drums.add(hat(), t + o * beat, g, 0.25);
  }
  land(SECONDS - 0.98);
  const m = s.master({ target: -18, fade: 0.5, ceilingDb: -2 }); writeWav("apps/moto-mini-documentaries/out/raider/score.wav", m.L, m.R); console.log(`${(60 / beat).toFixed(1)} BPM, ${m.loudness.toFixed(1)} LUFS, limiter ${m.reduced.toFixed(1)} dB`);
}
main().catch((e) => { console.error(e); process.exit(1); });
