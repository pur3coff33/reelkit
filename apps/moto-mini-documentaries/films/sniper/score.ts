// The film's own music: plucked cellos and bass, a dry upright piano, a light beat. The grid is hung so that beats land on the first "Sniper" and
// on "58.7 mm". Each act has its own playing (ACTS): a groove for the history, low and tight for the last race, nothing at all while the
// rival's result comes in, major for the championship, almost nothing for the reveal, a sneaky walk under the belly.
//   npx tsx apps/moto-mini-documentaries/films/sniper/score.ts  → out/sniper/score.wav
import { instrument } from "../../../../src/kit/music/sampler";
import { Session } from "../../../../src/kit/music/studio";
import { clap, hat, kick, writeWav } from "../../../../src/kit/music/synth";
import { AT, CUTS, SECONDS } from "./cues";
import { W } from "./timing.gen";

type Bars = [root: string, fifth: string, tones: string[]][];
const Dm: Bars[0] = ["D2", "A2", ["D3", "A3", "D4", "F4"]], Bb: Bars[0] = ["A#1", "F2", ["D3", "A#3", "D4", "F4"]], Fa: Bars[0] = ["F2", "C3", ["C3", "A3", "C4", "F4"]], Ce: Bars[0] = ["C2", "G2", ["C3", "G3", "C4", "E4"]], Gm: Bars[0] = ["G1", "D2", ["D3", "A#3", "D4", "G4"]], Am: Bars[0] = ["A1", "E2", ["C3", "A3", "C4", "E4"]];
type Act = { from: number; play: "wait" | "groove" | "race" | "none" | "lift" | "hush" | "sneak"; bars: Bars; tops: number; hats: number };
const ACTS: Act[] = [
  { from: 0, play: "wait", bars: [Dm], tops: 0, hats: 0 }, { from: W.hook[2] - 0.05, play: "groove", bars: [Dm, Bb, Fa, Ce], tops: 0, hats: 0 }, { from: CUTS.lock, play: "hush", bars: [Dm, Bb], tops: 0, hats: 0 },
  { from: CUTS.una, play: "groove", bars: [Dm, Bb, Fa, Ce], tops: 0, hats: 0 }, { from: CUTS.mx, play: "groove", bars: [Dm, Ce, Bb, Ce], tops: 1, hats: 0 }, { from: CUTS.rossi, play: "lift", bars: [Fa, Ce, Dm, Bb], tops: 1, hats: 1 },
  { from: CUTS.mxi, play: "groove", bars: [Dm, Bb, Fa, Ce], tops: 1, hats: 1 }, { from: CUTS.tanda, play: "hush", bars: [Dm], tops: 0, hats: 0 }, { from: CUTS.y19, play: "groove", bars: [Gm, Dm, Bb, Ce], tops: 1, hats: 1 },
  { from: CUTS.grid, play: "race", bars: [Dm, Dm, Gm, Am], tops: 0, hats: 1 }, { from: AT.nil + 0.55, play: "none", bars: [Dm], tops: 0, hats: 0 }, { from: CUTS.flag - 0.05, play: "lift", bars: [Fa, Ce, Bb, Ce], tops: 2, hats: 1 },
  { from: CUTS.vva0, play: "groove", bars: [Dm, Bb, Fa, Ce], tops: 2, hats: 1 }, { from: CUTS.y24, play: "groove", bars: [Gm, Bb, Fa, Ce], tops: 2, hats: 1 }, { from: CUTS.ano, play: "none", bars: [Dm], tops: 0, hats: 0 },
  { from: CUTS.stroke, play: "hush", bars: [Dm, Bb], tops: 0, hats: 0 }, { from: CUTS.mm - 0.08, play: "lift", bars: [Dm, Bb, Fa, Ce], tops: 2, hats: 1 }, { from: CUTS.lapad, play: "sneak", bars: [Dm], tops: 0, hats: 0 },
  { from: AT.tummy + 0.6, play: "none", bars: [Dm], tops: 0, hats: 0 }, { from: CUTS.tanong, play: "groove", bars: [Dm, Bb, Fa, Ce], tops: 1, hats: 1 }, { from: SECONDS - 1.6, play: "none", bars: [Dm], tops: 0, hats: 0 },
];

async function main() {
  const A = W.hook[2], B = CUTS.mm + 0.02, N = 172, beat = (B - A) / N, at = (b: number) => A + b * beat, room = (mix: number) => ({ seconds: 1.3, mix, gap: 0.012 });
  const [bass, cello, violin, keys] = await Promise.all([instrument("Strings/Solo Contrabass/Pizz"), instrument("Strings/Cello Section/pizzT"), instrument("Strings/Violin Section/Pizz"), instrument("Keys/Upright Nr1", /_(pp|mf)_/)]);
  const s = new Session(SECONDS, 17), low = s.stem("bass", { lufs: -20, high: 1800, warmth: 0.5, hall: room(0.08), loose: { time: 0.005, velocity: 0.08 } }), mid = s.stem("cellos", { lufs: -23, low: 90, high: 5000, hall: room(0.22), loose: { time: 0.008, velocity: 0.1 } });
  const top = s.stem("violins", { lufs: -27, low: 220, high: 7000, hall: room(0.35), loose: { time: 0.009, velocity: 0.1 } }), piano = s.stem("piano", { lufs: -23, low: 70, high: 6000, hall: room(0.3), loose: { time: 0.007, velocity: 0.08 } }), drums = s.stem("drums", { lufs: -21, hall: { seconds: 0.6, mix: 0.1, gap: 0.01 } });
  const boom = (t: number) => { piano.note(keys, "D2", t, 2.6, 0.95); piano.note(keys, "D3", t, 2.6, 0.8); piano.note(keys, "A3", t, 2.2, 0.6); low.note(bass, "D2", t, 1.6, 0.95); drums.add(kick(1.3), t, 1); };
  piano.note(keys, "D2", 0.05, 2.4, 0.5); let hits = 0;
  for (let b = -5; at(b) < SECONDS - 0.4; b++) {
    const t = at(b); if (t < 0.4) continue; let i = 0; while (i + 1 < ACTS.length && t >= ACTS[i + 1].from) i++;
    const a = ACTS[i], first = Math.ceil((a.from - A) / beat - 1e-6), n = b - first, q = ((b % 4) + 4) % 4, [root, fifth, C] = a.bars[Math.floor((((b - (((first % 4) + 4) % 4)) - first + 400) % 400) / 4) % a.bars.length] ?? a.bars[0];
    if (b === 0 || b === N) { boom(t); hits++; }
    if (a.play === "none") continue;
    if (a.play === "wait") { piano.note(keys, q % 2 ? "A3" : "D3", t, 0.9, 0.42); continue; }
    if (a.play === "hush") { mid.note(cello, q % 2 ? "A2" : "D3", t, 0.4, 0.36); if (q === 0) piano.note(keys, C[2], t, 1.8, 0.42); if (q === 2) piano.note(keys, C[1], t, 1.4, 0.3); continue; }
    if (a.play === "sneak") { const walk = ["D2", "F2", "G2", "G#2", "A2", "G#2", "G2", "F2"]; low.note(bass, walk[n % 8], t, 0.35, 0.85); if (n % 2) top.note(violin, n % 4 === 1 ? "F4" : "G#4", t, 0.2, 0.6, { pan: 0.25 }); if (n % 4 === 3) top.note(violin, "A4", t + beat / 2, 0.2, 0.5, { pan: 0.25 }); continue; }
    if (a.play === "race") { for (const o of [0, 0.25, 0.5, 0.75]) mid.note(cello, o === 0.5 ? C[1] : C[0], t + o * beat, 0.2, o === 0 ? 0.75 : 0.42, { pan: o % 0.5 ? -0.25 : 0.1 }); if (q !== 3) low.note(bass, root, t, 0.5, q ? 0.6 : 0.9); drums.add(kick(), t, q % 2 ? 0.4 : 0.75); drums.add(hat(), t + 0.5 * beat, 0.13, 0.25); if (q === 3) piano.note(keys, C[2], t, 0.9, 0.42); continue; }
    const big = a.play === "lift";
    if (q === 0 || q === 2) low.note(bass, q ? fifth : root, t, 0.8, q ? 0.7 : 0.9); if (q === 3) low.note(bass, root, t + beat / 2, 0.35, 0.6);
    for (const [o, k, v] of [[0, 0, 0.75], [0.5, 1, 0.5], [0.75, 2, 0.55]] as const) mid.note(cello, C[k], t + o * beat, 0.3, v * (q === 0 ? 1.1 : 0.95), { pan: -0.2 });
    if (a.tops && q % 2) top.note(violin, C[3], t + 0.5 * beat, 0.3, 0.55, { pan: 0.3 }); if (a.tops > 1) top.note(violin, q % 2 ? C[2] : C[3], t, 0.3, 0.5, { pan: 0.3 });
    drums.add(kick(), t, q === 0 ? 0.85 : q === 2 ? 0.7 : 0); if (q === 1 || q === 3) drums.add(clap(), t, big ? 0.36 : 0.26); if (a.hats) for (const [o, g] of [[0.5, 0.16], [0.25, 0.05], [0.75, 0.07]]) drums.add(hat(), t + o * beat, g, 0.25);
    if (big) { for (const k of [1, 2, 3]) piano.note(keys, C[k], t + (q % 2 ? 0.5 * beat : 0), 0.7, 0.5); } else if (q === 0) piano.note(keys, C[1], t, 1.6, 0.4);
  }
  boom(SECONDS - 1.55);
  const m = s.master({ target: -18, fade: 0.9, ceilingDb: -2 }); writeWav("apps/moto-mini-documentaries/out/sniper/score.wav", m.L, m.R); console.log(`${(60 / beat).toFixed(1)} BPM, ${hits} hits, ${m.loudness.toFixed(1)} LUFS, limiter ${m.reduced.toFixed(1)} dB`);
}
main().catch((e) => { console.error(e); process.exit(1); });
