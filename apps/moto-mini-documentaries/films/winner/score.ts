// The film's own music: a small detective band in C minor, about 116 BPM. Tuba and clarinet walk on tiptoe, brushes of hat and clap. One tune stands for one motorcycle: the clarinet
// (Supra GTR), the xylophone (Winner X) and a muted trumpet (Winner R) all play the same five notes; only the bassoon (RS150) plays other ones, so the answer is in the music from the
// first seconds. With the engine open they play together, in C major, and fit. Nanay stops the band.
//   npx tsx apps/moto-mini-documentaries/films/winner/score.ts  → out/winner/score.wav
import { instrument } from "../../../../src/kit/music/sampler";
import { Session } from "../../../../src/kit/music/studio";
import { clap, hat, kick, note, writeWav } from "../../../../src/kit/music/synth";
import { AT, CUTS, SECONDS } from "./cues";
import { W } from "./timing.gen";

type Chord = { bass: [string, string]; tones: string[] };
const Cm: Chord = { bass: ["C2", "G2"], tones: ["D#4", "G4", "C5"] }, Fm: Chord = { bass: ["F2", "C2"], tones: ["F4", "G#4", "C5"] }, G7: Chord = { bass: ["G2", "D2"], tones: ["F4", "G4", "B4"] }, Ab: Chord = { bass: ["G#1", "D#2"], tones: ["D#4", "G#4", "C5"] }, Eb: Chord = { bass: ["D#2", "A#1"], tones: ["D#4", "G4", "A#4"] }, Bb: Chord = { bass: ["A#1", "F2"], tones: ["D4", "F4", "A#4"] };
const C: Chord = { bass: ["C2", "G2"], tones: ["E4", "G4", "C5"] }, F: Chord = { bass: ["F2", "C2"], tones: ["F4", "A4", "C5"] };
type Who = "rs" | "gtr" | "wx" | "wr";
type Act = { from: number; play: "none" | "tick" | "sneak" | "march" | "lift" | "wait"; bars: Chord[]; tune?: Who[] };
const ACTS: Act[] = [
  { from: 0, play: "none", bars: [Cm] }, { from: CUTS.apat - 0.02, play: "march", bars: [Cm, Fm] }, { from: CUTS.isa - 0.02, play: "sneak", bars: [Cm] }, { from: CUTS.hula, play: "tick", bars: [Cm] },
  { from: CUTS.y15 - 0.05, play: "march", bars: [Cm, Fm, G7, Cm], tune: ["rs"] }, { from: CUTS.mapa - 0.05, play: "lift", bars: [Eb, Bb, Cm, Ab], tune: ["gtr"] }, { from: CUTS.teka - 0.05, play: "none", bars: [Cm] }, { from: CUTS.meron, play: "sneak", bars: [Cm] },
  { from: CUTS.y19 - 0.05, play: "march", bars: [Cm, Ab, Eb, G7], tune: ["gtr"] }, { from: AT.off, play: "none", bars: [Cm] }, { from: CUTS.under, play: "march", bars: [Cm] }, { from: CUTS.clue - 0.05, play: "sneak", bars: [Cm] },
  { from: CUTS.vn19 - 0.05, play: "march", bars: [Eb, Bb], tune: ["wx"] }, { from: CUTS.tayo, play: "wait", bars: [Cm] }, { from: CUTS.y24 - 0.05, play: "lift", bars: [Eb, Bb, Cm, Ab], tune: ["wx"] }, { from: CUTS.down - 0.05, play: "sneak", bars: [Fm, Cm] },
  { from: CUTS.champ - 0.05, play: "lift", bars: [C, F], tune: ["wx"] }, { from: CUTS.nga, play: "none", bars: [C] }, { from: CUTS.y26 - 0.05, play: "lift", bars: [Eb, Bb, Cm, Ab], tune: ["wr"] }, { from: CUTS.sino, play: "tick", bars: [Cm] }, { from: AT.wheel - 0.05, play: "none", bars: [Cm] },
  { from: CUTS.sonic - 0.05, play: "march", bars: [Cm, Fm], tune: ["rs"] }, { from: CUTS.web - 0.05, play: "sneak", bars: [Cm] }, { from: AT.stampHuli - 0.35, play: "none", bars: [Cm] }, { from: CUTS.pareho - 0.02, play: "march", bars: [Cm, G7], tune: ["rs"] }, { from: CUTS.iba - 0.05, play: "march", bars: [Eb, Bb], tune: ["gtr", "wx"] },
  { from: CUTS.buksan - 0.05, play: "sneak", bars: [Cm] }, { from: CUTS.quad - 0.05, play: "lift", bars: [C, F], tune: ["rs", "gtr", "wx", "wr"] }, { from: CUTS.pinoy - 0.05, play: "march", bars: [C, F], tune: ["wx"] }, { from: CUTS.nanay - 0.03, play: "tick", bars: [Cm] }, { from: AT.shout - 0.05, play: "none", bars: [Cm] },
  { from: CUTS.ikaw - 0.05, play: "march", bars: [Cm] }, { from: AT.write + 0.5, play: "none", bars: [Cm] },
];
/** beat, pitch, beats long. The odd one falls where the others climb. */
const SAME: [number, string, number][] = [[0, "G4", 0.45], [0.5, "C5", 0.45], [1, "D#5", 0.7], [1.75, "D5", 0.25], [2, "C5", 1]], ODD: [number, string, number][] = [[0, "C4", 0.45], [0.5, "G#3", 0.45], [1, "G3", 0.7], [1.75, "F3", 0.25], [2, "G3", 1]];

async function main() {
  const A = CUTS.y15, B = CUTS.sonic, N = 4 * Math.round((B - A) / (60 / 116) / 4), beat = (B - A) / N, at = (b: number) => A + b * beat, room = (mix: number) => ({ seconds: 1.0, mix, gap: 0.012 });
  const [tuba, bassoon, clar, xylo, trum, bass, cello] = await Promise.all([instrument("Brass/Tuba/stac"), instrument("Woodwinds/Bassoon/stac"), instrument("Woodwinds/Clarinet/stac"), instrument("Percussion/Xylo"), instrument("Brass/Trumpet/harmonM-sus"), instrument("Strings/Solo Contrabass/Pizz"), instrument("Strings/Cello Section/pizzT")]);
  /** These five folders sound an octave above their file names (measured), so ask for the note an octave lower. */
  const low = (n: string) => { const m = note(n) - 12, k = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]; return `${k[m % 12]}${Math.floor(m / 12) - 1}`; };
  const s = new Session(SECONDS, 58), deep = s.stem("tuba", { lufs: -21, high: 1700, warmth: 0.4, hall: room(0.08), loose: { time: 0.006, velocity: 0.1 } }), pizz = s.stem("pizz", { lufs: -23, high: 4500, hall: room(0.12), loose: { time: 0.006, velocity: 0.1 } }), reed = s.stem("reeds", { lufs: -24, low: 120, high: 7000, hall: room(0.25), loose: { time: 0.008, velocity: 0.12 } }), lead = s.stem("lead", { lufs: -22.5, low: 90, high: 8000, hall: room(0.3), loose: { time: 0.006, velocity: 0.1 } }), drums = s.stem("drums", { lufs: -24, hall: { seconds: 0.5, mix: 0.12, gap: 0.01 } });
  /** One bike's voice: which instrument, how high above the written tune. */
  const say = (w: Who, n: string, t: number, d: number, v = 0.8) => { if (w === "rs") lead.note(bassoon, low(n), t, d, v, { pan: -0.25 }); else if (w === "gtr") lead.note(clar, low(n), t, d, v * 0.9, { pan: 0.1 }); else if (w === "wx") lead.note(xylo, n, t, d, v * 0.62, { pan: 0.3 }); else lead.note(trum, low(n), t, d, v * 0.7, { pan: -0.05, release: 0.05 }); };
  const major = (n: string) => n.replace("D#", "E").replace("G#", "A");
  const tune = (w: Who, t: number, v = 0.8, maj = false) => { for (const [o, n, d] of w === "rs" ? ODD : SAME) say(w, maj ? major(n) : n, t + o * beat, d * beat, v); };
  const hit = (t: number, v = 1, maj = false) => { deep.note(tuba, low("C2"), t, 0.5, v); pizz.note(bass, "C2", t, 0.8, v); for (const n of ["C3", maj ? "E3" : "D#3", "G3"]) pizz.note(cello, n, t, 0.6, 0.7 * v); reed.note(clar, low("C5"), t, 0.3, 0.7 * v); drums.add(kick(1.1), t, 0.9 * v); drums.add(clap(), t, 0.25 * v); };
  // the four names, each in its own voice; the first one falls, the others answer it
  const four: [Who, string, string][] = [["rs", "C4", "G#3"], ["gtr", "G4", "C5"], ["wx", "G4", "C5"], ["wr", "G4", "C5"]]; [Math.max(0.12, W.hook[0] - 0.12), CUTS.h2, CUTS.h3, CUTS.h4].forEach((t, i) => { const [w, a, b] = four[i]; say(w, a, t, 0.2, 0.9); say(w, b, t + 0.24, 0.35, 0.9); pizz.note(bass, "C2", t, 0.4, 0.8); });
  AT.slaps.forEach((t, i) => { const [w, , b] = four[i]; say(w, b, t + 0.1, 0.25, 0.85); }); hit(CUTS.apat, 0.8); hit(CUTS.teka, 0.8); hit(AT.off + 0.2, 0.7); hit(CUTS.nga, 1, true); ["G4", "C5", "E5"].forEach((n, i) => say("wr", n, CUTS.nga + 0.1 + i * 0.11, i > 1 ? 0.7 : 0.12, 0.95));
  AT.spot.forEach((t, i) => say(four[i][0], four[i][1], t + 0.05, 0.3, 0.6)); hit(CUTS.una + 0.02, 1); tune("rs", CUTS.una + 0.3, 0.95); hit(AT.stampHuli + 0.08, 1); hit(CUTS.quad, 0.8, true);
  ["G5", "F5", "D#5", "D5", "C5", "B4", "G#4", "G4", "F4", "D#4"].forEach((n, i) => say("wx", n, AT.throw - 0.02 + i * 0.055, 0.2, 0.7)); hit(AT.throw + 0.7, 0.75); ["G4", "C5"].forEach((n, i) => say("rs", ["C4", "G#3"][i], AT.write + 0.75 + i * 0.24, 0.3, 0.8));
  for (let i = 0; i * 0.5 < CUTS.y24 - CUTS.tayo - 0.3; i++) { const t = CUTS.tayo + 0.1 + i * 0.5; drums.add(hat(), t, i % 2 ? 0.08 : 0.16, 0.2); if (i % 2 === 0) lead.note(bassoon, low(["C3", "G2", "D#3", "C3"][(i >> 1) % 4]), t, 0.25, 0.55, { pan: -0.2 }); }
  for (let b = -28; at(b) < SECONDS - 0.4; b++) {
    const t = at(b); if (t < 0.15) continue; let i = 0; while (i + 1 < ACTS.length && t >= ACTS[i + 1].from) i++;
    const a = ACTS[i], first = Math.ceil((a.from - A) / beat - 1e-6), n = b - first, q = ((b % 4) + 4) % 4, bar = Math.max(0, Math.floor((Math.floor(b / 4) - Math.ceil(first / 4)) + 1e-6)), c = a.bars[bar % a.bars.length];
    if (a.play === "none" || a.play === "wait") continue;
    if (a.play === "tick") { drums.add(hat(), t, 0.15, 0.2); drums.add(hat(), t + 0.5 * beat, 0.06, 0.2); if (q % 2 === 0) pizz.note(bass, q ? "G1" : "C2", t, 0.3, 0.55); continue; }
    if (a.play === "sneak") { const line = ["C2", "D2", "D#2", "F2", "F#2", "F2", "D#2", "B1"]; pizz.note(bass, line[((n % 8) + 8) % 8], t, 0.35, 0.85); if (q % 2) for (const k of c.tones.slice(0, 2)) reed.note(clar, low(k), t + 0.5 * beat, 0.14, 0.45); if (q === 0) deep.note(tuba, low("C2"), t, 0.2, 0.5); drums.add(hat(), t + 0.5 * beat, 0.09, 0.2); continue; }
    const big = a.play === "lift", maj = c === C || c === F; if (q % 2 === 0) { deep.note(tuba, low(c.bass[q >> 1]), t, 0.28, big ? 0.9 : 0.75); pizz.note(bass, c.bass[q >> 1], t, 0.4, 0.8); drums.add(kick(), t, q ? 0.45 : 0.75); } else { for (const k of c.tones) reed.note(clar, low(k), t, 0.16, big ? 0.6 : 0.48); drums.add(clap(), t, big ? 0.32 : 0.2); }
    if (big) { const k = c.tones; pizz.note(cello, k[1].replace(/\d/, (d) => String(Number(d) - 1)), t + 0.5 * beat, 0.2, 0.5); if (q === 3) deep.note(tuba, low(c.bass[1]), t + 0.5 * beat, 0.15, 0.55); } drums.add(hat(), t + 0.5 * beat, big ? 0.16 : 0.1, 0.22);
    if (a.tune && q === 0 && t + 2.6 * beat < (ACTS[i + 1]?.from ?? SECONDS) + 0.4) { if (a.tune.length > 2) a.tune.forEach((w) => tune(w, t, 0.7, maj)); else tune(a.tune[(b >> 2) % a.tune.length] ?? a.tune[0], t, big ? 0.8 : 0.68, maj); }
  }
  const m = s.master({ target: -18, fade: 0.5, ceilingDb: -2 }); writeWav("apps/moto-mini-documentaries/out/winner/score.wav", m.L, m.R); console.log(`${(60 / beat).toFixed(1)} BPM, ${m.loudness.toFixed(1)} LUFS, limiter ${m.reduced.toFixed(1)} dB`);
}
main().catch((e) => { console.error(e); process.exit(1); });
