// "Huling Patak", the sound: the voices; a light comedy score on real plucked strings, bassoon and percussion (VSCO 2 CE, CC0)
// that stops for each punchline; and recordings from BigSoundBank (CC0), only for what is on screen. AT.song is the song's: the
// user's own copy, .state/ospital/song.<mp3|m4a|wav…> (never in git). Without the file a short ballad of our own plays there.
//   npx tsx apps/moto-ospital/sound.ts [where the chorus starts in the song, seconds]  → out/mix.wav
// "gap" instead of the seconds leaves AT.song without music: the song is then added in Facebook's editor (the user, 2026-12-26).
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import ff from "ffmpeg-static";
import { instrument, parseWav } from "../../src/kit/music/sampler";
import { Session } from "../../src/kit/music/studio";
import { writeWav } from "../../src/kit/music/synth";
import { AT, CUTS, SECONDS, VOICE } from "./cues";

const A = "apps/moto-ospital/", S = A + "assets/sound/", dir = ".state/ospital";
const gap = process.argv[2] === "gap", found = !gap && existsSync(dir) ? readdirSync(dir).find((x) => /^song\.(mp3|m4a|wav|flac|ogg|opus|aac|mp4|webm)$/i.test(x)) : undefined;
const says = (id: string) => { const v = VOICE.find((x) => x.id === id)!; return { at: v.at, end: v.at + v.to - v.from }; };
// ---- the score ----
const [cello, violin, bass, pBass, pCello, pViolin, bassoon, fagot, clarinet, marimba, harp, piano, solo] = await Promise.all(["Strings/Cello Section/susvib", "Strings/Violin Section/susVib", "Strings/Solo Contrabass/SusNV", "Strings/Solo Contrabass/Pizz", "Strings/Cello Section/pizzT", "Strings/Violin Section/Pizz", "Woodwinds/Bassoon/stac", "Woodwinds/Bassoon/vib", "Woodwinds/Clarinet/stac", "Percussion/Marimba", "Strings/Harp", "Keys/Upright Nr1", "Strings/Solo Violin/Arco Vib"].map((f) => instrument(f)));
type Pair = [Float32Array, Float32Array];
const even = (file: string, rate = 1): Pair => { const w = parseWav(readFileSync(file)), p = 0.9 / w.channels[0].reduce((a, v) => Math.max(a, Math.abs(v)), 1e-9), k = (w.rate / 48000) * rate, up = (c: Float32Array) => Float32Array.from({ length: Math.floor((c.length - 1) / k) }, (_, i) => { const x = i * k, j = Math.floor(x); return p * (c[j] + (c[j + 1] - c[j]) * (x - j)); }); return [up(w.channels[0]), up(w.channels[1] ?? w.channels[0])]; };
const PERC = "https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/Percussion/", perc = async (n: string) => { const f = `.state/samples/perc/${n}.wav`; if (!existsSync(f)) { mkdirSync(".state/samples/perc", { recursive: true }); writeFileSync(f, Buffer.from(await (await fetch(`${PERC}${n}.wav`)).arrayBuffer())); } return even(f); };
const [claves, logHi, logLo, bells, guiro] = await Promise.all(["Claves1_Hit_v2_rr1_Sum", "LogDrumHi_MedM_v2_rr1_Sum", "LogDrumLo_MedM_v2_rr1_Sum", "BellTree_Stroke1_v1_Sum", "Guiro-Slow_v1_Sum"].map(perc)), hit = (n: string) => even(`.state/samples/foley/${n}-48000.wav`);
const song = new Session(SECONDS, 5), room = { seconds: 0.9, mix: 0.22 };
const low = song.stem("low", { lufs: -25, low: 55, hall: room, warmth: 0.45 }), chop = song.stem("chop", { lufs: -27, low: 120, hall: room }), tune = song.stem("tune", { lufs: -24, low: 90, hall: room, warmth: 0.15 }), sting = song.stem("sting", { lufs: -14, low: 45, hall: { seconds: 1.1, mix: 0.2 }, loose: { time: 0.004, velocity: 0.03 }, warmth: 0.3 }), drums = song.stem("drums", { lufs: -18, hall: room }), ballad = song.stem("ballad", { lufs: -18, low: 60, hall: { seconds: 2.4, mix: 0.5 } });
/** A plucked "oom-pah": bass notes on the beat, chords after it. Stops dead at `to`. One chord every two beats. */
function vamp(from: number, to: number, bpm: number, bars: [string, string[]][], v = 0.6) { const b = 60 / bpm; for (let i = 0; from + i * b < to - 0.05; i++) { const at = from + i * b, [root, ch] = bars[Math.floor(i / 2) % bars.length]; if (i % 2 === 0) low.note(pBass, root, at, 0.3, v + 0.15, { release: 0.15 }); else low.note(pBass, ch[2] ?? root, at, 0.25, v - 0.1, { release: 0.12, gain: 0.6 }); if (at + b / 2 < to - 0.05) for (const [k, n] of ch.slice(0, 2).entries()) chop.note(k ? pViolin : pCello, n, at + b / 2, 0.2, v, { release: 0.12, pan: k ? 0.25 : -0.25 }); } }
/** A melody in eighths: "." rests. */
function line(inst: typeof cello, from: number, to: number, bpm: number, notes: string, v = 0.7, o = {}) { const e = 30 / bpm; notes.trim().split(/\s+/).forEach((n, i) => { const at = from + i * e; if (n !== "." && at < to - 0.05) tune.note(inst, n, at, e * 0.8, v, { release: 0.12, ...o }); }); }
const Am: [string, string[]] = ["A2", ["E4", "C5", "E2"]], E7: [string, string[]] = ["E2", ["D4", "G#4", "B2"]], Dm: [string, string[]] = ["D2", ["F4", "A4", "A2"]], C: [string, string[]] = ["C2", ["E4", "C5", "G2"]], G: [string, string[]] = ["G2", ["D4", "B4", "D2"]], F: [string, string[]] = ["F2", ["C4", "A4", "C2"]];
// The dash to the hospital, and one plink for the last drop.
vamp(0, AT.title - 0.05, 156, [Am, Am, Dm, E7], 0.7); line(clarinet, 0, AT.title - 0.05, 156, "A4 C5 E5 C5 A4 C5 E5 A5 G5 E5 C5 E5 D5 F5 A5 F5 E5 G#4 B4 D5 A4 C5 E5 C5 A4 C5 E5 A5 F5 D5 A4 D5 E5 D5 B4 G#4 A4 . A4", 0.6);
tune.note(pViolin, "E6", AT.drop + 0.35, 0.5, 0.9, { gain: 2 }); tune.note(bassoon, "A2", AT.drop + 0.8, 0.3, 0.9, { gain: 1.6 });
// The doctor comes on tiptoe; nothing under his question.
const creep = "A2 . C3 . E3 . D#3 . E3 . C3 . A2 . . . A2 . C3 . E3 . F3 . E3 . D#3 . E3 . . .";
const tip = (from: number, to: number) => { line(bassoon, from, to, 104, creep, 0.8, { gain: 1.2 }); vamp(from, to, 104, [Am, Am, E7, Am], 0.45); };
tip(CUTS.doors + 0.35, says("r1").end + 0.1);
// Dun, dun, DUN. The second time it is about the chain.
for (const S3 of [AT.sting, AT.sting2]) S3.forEach((at, i) => { const last = i === 2, d = last ? 0.45 : 0.22, v = last ? 1 : 0.85; for (const [n, p] of last ? ([["D#2", bass], ["D#3", cello], ["A3", cello], ["C5", violin], ["F#5", violin]] as const) : ([["A1", bass], ["A2", cello], ["E3", cello], ["C5", violin]] as const)) sting.note(p, n, at - 0.03, d, v, { attack: 0.005, release: last ? 0.35 : 0.08, skip: 0.06 }); drums.add(hit(last ? "timpaniB" : "timpaniA"), at, last ? 0.9 : 0.65); });
drums.add(guiro, AT.sting[2] + 0.62, 0.35);
// Where the song goes: until it is here, a ballad of our own, cut off by the doctor.
if (!found) { const a = AT.song[0], h = (AT.song[1] - a) / 4; [["C3", "G3", "E4", "G4", "C5"], ["B2", "G3", "D4", "G4", "B4"], ["A2", "E3", "C4", "E4", "A4"], ["F2", "C3", "A3", "C4", "F4"]].forEach((ch, i) => { for (let k = 0; k < 4; k++) ballad.note(piano, ch[[1, 2, 3, 2][k]], a + i * h + (k * h) / 4 + 0.02, h / 3, 0.45, { release: 0.3 }); ballad.note(piano, ch[0], a + i * h, h * 0.9, 0.6, { release: 0.05 }); ballad.note(cello, ch[0], a + i * h, h * 0.96, 0.5, { attack: 0.15, release: 0.05, gain: 1.4 }); }); for (const [n, at, d] of [["G4", 0, 0.5], ["E5", 0.5, 1.2], ["D5", 1.75, 0.8], ["G5", 2.6, 0.85], ["E5", 3.5, 0.6], ["C5", 4.15, 0.4], ["E5", 4.6, 0.6], ["A5", 5.25, 1.72]] as const) ballad.note(solo, n, a + at, d, 0.85, { attack: 0.06, release: 0.06, gain: 3.2 }); }
// The ward; it stops so that "Dapat." falls into silence.
tip(CUTS.stick + 0.1, says("d3").end + 0.05); tune.note(bassoon, "E2", says("d4").end + 0.02, 0.25, 0.95, { gain: 1.8 });
// The X-ray: a clean little clockwork, which goes sour with the oil.
vamp(CUTS.xray + 0.05, AT.old, 126, [F, C, F, G], 0.5); line(marimba, CUTS.xray + 0.05, AT.old, 126, "F4 A4 C5 F5 C5 A4 C5 F5 E5 C5 G4 C5 E5 G5 E5 C5 F4 A4 C5 F5 C5 A4 C5 F5", 0.55);
line(bassoon, AT.old, AT.rub, 88, "A2 G#2 G2 F#2 F2 E2 D#2 D2", 0.8, { gain: 1.3 }); for (let i = 0; i < 8; i++) drums.add(guiro.map((c) => c.slice(4000, 17000)) as Pair, AT.rub + 0.15 + i * 0.3, 0.16);
// The ex: the smallest violin, until he is told to focus.
for (const [n, at, d] of [["E5", 0.05, 0.5], ["D5", 0.55, 0.3], ["C5", 0.85, 0.45], ["B4", 1.3, 0.88]] as const) if (CUTS.ex + at < CUTS.focus - 0.1) tune.note(solo, n, CUTS.ex + at, Math.min(d, CUTS.focus - CUTS.ex - at - 0.04), 0.8, { attack: 0.05, release: 0.03, gain: 2 });
// The operation: tick-tock, a knock for each thing handed over, a run up the harp as she fills, ta-da… and the monitor.
{ const a = CUTS.op1, z = CUTS.full, b = 60 / 132; for (let i = 0; a + i * b < z - 0.1; i++) { drums.add(claves, a + i * b, i % 2 ? 0.1 : 0.16); low.note(pBass, ["A2", "E2", "A2", "E2", "D2", "A2", "E2", "B2"][i % 8], a + i * b, 0.25, 0.7, { release: 0.12 }); chop.note(pCello, i % 8 < 4 ? "C4" : i % 8 < 6 ? "F4" : "G#3", a + (i + 0.5) * b, 0.15, 0.5, { release: 0.1 }); } }
drums.add(logHi, CUTS.nurse1 + 0.05, 0.4); drums.add(logLo, CUTS.nurse2 + 0.05, 0.4);
["C4", "D4", "E4", "G4", "A4", "C5", "D5", "E5", "G5", "A5", "C6", "D6", "E6", "G6"].forEach((n, i) => tune.note(harp, n, AT.fill[0] + ((AT.fill[1] - AT.fill[0]) * i) / 13, 0.4, 0.45 + i * 0.03, { gain: 1.2 })); drums.add(bells, AT.fill[1], 0.12);
for (const [n, p] of [["C2", bass], ["C3", cello], ["G3", cello], ["E4", cello], ["C5", violin], ["G5", violin], ["E5", violin]] as const) for (const [at, d] of [[0, 0.1], [0.17, 0.1], [0.34, 0.45]]) sting.note(p, n, CUTS.cheer + at, d, 0.55, { attack: 0.005, release: 0.06, skip: 0.06, gain: 0.55 });
drums.add(hit("timpaniB"), CUTS.hala, 0.5);
// Riding out.
{ const a = CUTS.exit, z = CUTS.gate - 0.02; vamp(a, z, 144, [C, C, F, G, C, G], 0.75); line(clarinet, a, z, 144, "G4 C5 E5 G5 . E5 G5 . A5 F5 C5 A4 B4 D5 G5 B4 C5 E5 G5 E5 D5 B4 C5", 0.65); }
// The chain: tiptoe again, then the last word.
tip(CUTS.gate + 0.3, says("d11").end - 0.9); tune.note(pCello, "G2", CUTS.stare + 0.42, 0.25, 0.95, { gain: 1.8 }); tune.note(pCello, "C3", CUTS.stare + 0.66, 0.4, 0.95, { gain: 1.8 }); low.note(pBass, "C2", CUTS.stare + 0.66, 0.4, 0.9);
if (found || gap) song.stems = song.stems.filter((x) => x !== ballad);
const m = song.master({ target: -19, fade: 0.15 }); writeWav(`${A}out/score.wav`, m.L, m.R); console.log("score", m.loudness.toFixed(1), "LUFS, limiter", m.reduced.toFixed(1), "dB");

// ---- what is on screen ----
type Bit = { src: string; at: number; from: number; to: number; db: number; fx?: string; in?: number; out?: number };
const ecg = "1309.mp3", beep = (at: number, db = -24): Bit => ({ src: ecg, at, from: 1.545, to: 1.8, db, out: 0.02 }), thick = (r: number) => `asetrate=${Math.round(48000 * r)},aresample=48000,`;
const roll = (at: number, d: number, db: number): Bit[] => [{ src: "1316.mp3", at, from: 3.6, to: 3.6 + d, db: -8 + db, in: 0.03, out: 0.08 }, { src: "0344.mp3", at, from: 1.2, to: 1.2 + d, db: -14 + db, in: 0.05, out: 0.08 }];
const sfx: Bit[] = [
  ...roll(0, CUTS.wipe, 0), ...roll(CUTS.side, CUTS.doors - CUTS.side, -1), // the trolley and its bad wheel
  { src: "3314.mp3", at: CUTS.bath + 0.1, from: 0.9, to: 3.2, db: -4, in: 0.05, out: 0.2 },
  { src: "0539.mp3", at: CUTS.doors, from: 13.4, to: 14.4, db: -12, in: 0.03, out: 0.3 }, // the doors
  { src: "0555.mp3", at: CUTS.rain, from: 2, to: 4.4, db: 0, fx: "alimiter=limit=0.12:level=0,", in: 0.25, out: 0.15 }, { src: "0144.mp3", at: CUTS.fish, from: 3, to: 5.3, db: -1, in: 0.12, out: 0.15 }, { src: "0265.mp3", at: CUTS.sunset, from: 8, to: 10.35, db: -9, in: 0.15, out: 0.1 }, // the memories, quiet
  beep(CUTS.kape + 0.1), beep(CUTS.kape + 1.2), beep(CUTS.hope + 0.2, -27), beep(CUTS.hope + 1.7, -27), beep(CUTS.hope + 3.0, -27),
  { src: "3314.mp3", at: CUTS.drain + 0.3, from: 0.95, to: 2.2, db: -5, fx: thick(0.72), in: 0.03, out: 0.12 }, { src: "3314.mp3", at: CUTS.pour + 0.2, from: 0.95, to: 2.35, db: -8, fx: thick(0.86), in: 0.03, out: 0.12 },
  ...[0, 0.36, 0.66, 0.92, 1.15].map((d) => beep(AT.fill[0] + d, -23)),
  { src: ecg, at: AT.flat, from: 14.7, to: 14.7 + CUTS.plug - AT.flat + 0.35, db: -23, out: 0.01 }, // the monitor, until we see its plug
  { src: "hen.ogg", at: AT.look + 0.12, from: 0.2, to: 0.95, db: -11 }, { src: "hen.ogg", at: CUTS.stare + 0.18, from: 0.2, to: 0.6, db: -15 },
  { src: "0884.mp3", at: AT.crank, from: 1.5, to: 1.5 + CUTS.exit - AT.crank + 0.2, db: 3, in: 0.03, out: 0.2 }, { src: "0603.mp3", at: CUTS.exit - 0.05, from: 0.5, to: 0.5 + CUTS.gate - CUTS.exit, db: -13, in: 0.15, out: 0.3 }, { src: "0884.mp3", at: CUTS.gate, from: 20, to: 20 + SECONDS - CUTS.gate, db: -8, in: 0.2, out: 0.1 },
];
const GAIN: Record<string, number> = { stammer: -5, hala: 1 }, ECHO: Record<string, string> = { r9: "aecho=1:1:150|300:0.22|0.10," };
const spawn = (a: string[]) => spawnSync(ff as unknown as string, a, { encoding: "utf8" });
const inputs: string[] = [], chains: string[] = [];
const place = (x: Bit, i: number) => { inputs.push("-i", S + x.src); const d = x.to - x.from; chains.push(`[${i}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=${x.from}:${x.to},asetpts=PTS-STARTPTS,${x.fx ?? ""}afade=t=in:d=${x.in ?? 0.004},afade=t=out:st=${(d - (x.out ?? 0.05)).toFixed(3)}:d=${x.out ?? 0.05},volume=${x.db}dB,adelay=${Math.round(x.at * 1000)}:all=1[s${i}]`); return `[s${i}]`; };
const tags = sfx.map(place), n = sfx.length;
/** Each line is brought to one loudness by itself: the shy answer was read far quieter than the rest. */
VOICE.forEach((v, k) => {
  const file = `${A}out/voice/raw/${v.take}.wav`, cut = `atrim=${v.from}:${v.to},asetpts=PTS-STARTPTS,highpass=f=70`;
  inputs.push("-i", file); chains.push(`[${n + k}:a]aresample=48000,aformat=channel_layouts=stereo,${cut},volume=${(LOUD(file, cut) + (GAIN[v.id] ?? 0)).toFixed(2)}dB,acompressor=threshold=0.18:ratio=2.2:attack=8:release=160,afade=t=out:st=${(v.to - v.from - 0.04).toFixed(3)}:d=0.04,apad=pad_dur=1,${ECHO[v.id] ?? ""}adelay=${Math.round(v.at * 1000)}:all=1[v${k}]`);
});
function LOUD(file: string, cut: string) { const { stderr } = spawn(["-hide_banner", "-i", file, "-af", `${cut},ebur128`, "-f", "null", "-"]); const I = Number(stderr.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold/)![1]); if (I < -40) console.log("very quiet:", file, I); return -16 - I; }
inputs.push("-i", `${A}out/score.wav`);
const chorus = Number(process.argv[2] ?? 0), extra: string[] = [];
if (found) { // it swells in on his guilty answer and is cut dead by the doctor
  const file = `${dir}/${found}`, d = AT.song[1] - AT.song[0] + 0.15, cut = `atrim=${chorus}:${chorus + d},asetpts=PTS-STARTPTS`; inputs.push("-i", file); extra.push("[song]");
  chains.push(`[${n + VOICE.length + 1}:a]aresample=48000,aformat=channel_layouts=stereo,${cut},volume=${(LOUD(file, cut) - 2).toFixed(2)}dB,afade=t=in:d=0.25,afade=t=out:st=${(d - 0.02).toFixed(3)}:d=0.02,adelay=${Math.round((AT.song[0] - 0.15) * 1000)}:all=1[song]`);
} else console.log(gap ? "no music at AT.song: add the song in Facebook" : `no song in ${dir}: our own ballad plays there`);
const sum = (t: string[], out: string) => `${t.join("")}amix=inputs=${t.length}:normalize=0:duration=longest,apad=whole_dur=${SECONDS}[${out}]`;
chains.push(sum(tags, "fx"), sum(VOICE.map((_, k) => `[v${k}]`), "voice"));
chains.push(`[voice][fx][${n + VOICE.length}:a]${extra.join("")}amix=inputs=${3 + extra.length}:normalize=0,atrim=0:${SECONDS},volume=4dB,aresample=192000,alimiter=limit=0.8:level=0:attack=3:release=80,aresample=48000[out]`);
execFileSync(ff as unknown as string, ["-y", "-loglevel", "error", ...inputs, "-filter_complex", chains.join(";"), "-map", "[out]", "-c:a", "pcm_s16le", `${A}out/mix.wav`], { stdio: "inherit" });
console.log(`wrote ${A}out/mix.wav, ${SECONDS} s`);
