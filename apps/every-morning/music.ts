// The sound. A lullaby of five notes (C A G A F), home on the last. She's copied, and so is her tune: the piano on the
// left is followed by a harp on the right, note for note, until there are two; then the piano goes and the harp carries on as if
// nothing happened. For the child everything stops. Under "of course" the tune comes back without its last note. Five thousand of her
// are the tune on everything at once, and then on nothing. The promise is one piano. As she falls asleep it slows, and the note it
// needs is the one the film starts on.
//   npx tsx apps/every-morning/music.ts → out/music.wav (with the voices) and out/music-only.wav
import { air, hum, readVoice } from "../../src/kit/music/narration";
import { instrument, type Instrument } from "../../src/kit/music/sampler";
import { boom, shimmer, whoosh } from "../../src/kit/music/sfx";
import { Session, above, limit, loudnessOf, lufs, parseChord, voice, type Stem } from "../../src/kit/music/studio";
import { SR, writeWav } from "../../src/kit/music/synth";
import { CUES } from "./film";
import { CHILD, LINES, SECONDS, at, end } from "./timeline";

const TUNE = [72, 69, 67, 69, 65], N = SECONDS, { GO, READ, READ_FOR, CARRY, ERASE, CHILD_CUT, MOTHER_CUT, PULL, LOST, ASK_CUT, PROMISE, BED, TIRED, LEAVE, GATHER, OPEN } = CUES, TWO = READ + READ_FOR + CARRY;
const OUT = "apps/every-morning/out/";
type O = Parameters<Stem["note"]>[5];

const [upright, harp, marimba, violins, violas, cellos, trem, contra, flute, solo]: Instrument[] = await Promise.all([
  instrument("Keys/Upright Nr1", /_(pp|mf)_/), instrument("Strings/Harp"), instrument("Percussion/Marimba"), instrument("Strings/Violin Section/susVib"), instrument("Strings/Viola Section/susvib"),
  instrument("Strings/Cello Section/susvib"), instrument("Strings/Cello Section/trem"), instrument("Strings/Solo Contrabass/SusNV"), instrument("Woodwinds/Flute/susNV"), instrument("Strings/Solo Violin/Arco Vib"),
]);
const s = new Session(N, 71), HIT: O = { attack: 0.003, release: 2.4 };
const piano = s.stem("piano", { lufs: -24, low: 80, high: 5000, hall: { seconds: 4.5, mix: 0.42, gap: 0.045 }, loose: { time: 0.02, velocity: 0.1 } });
const strings2 = s.stem("harp", { lufs: -25, low: 110, high: 6500, hall: { seconds: 4.5, mix: 0.42, gap: 0.035 }, echo: { time: 0.42, feedback: 0.4, mix: 0.28 }, loose: { time: 0.012, velocity: 0.12 } });
const pad = s.stem("strings", { lufs: -25, low: 90, high: 3400, hall: { seconds: 5, mix: 0.55, gap: 0.02 }, loose: { time: 0.12, velocity: 0.08 } });
const high = s.stem("high", { lufs: -31, low: 300, high: 5200, hall: { seconds: 5.5, mix: 0.7, gap: 0.025 }, loose: { time: 0.06, velocity: 0.06 } });
const work = s.stem("marimba", { lufs: -31, low: 120, high: 5000, hall: { seconds: 3.5, mix: 0.35, gap: 0.03 }, loose: { time: 0.01, velocity: 0.14 } });
const low = s.stem("bass", { lufs: -27, high: 900, warmth: 0.55, hall: { seconds: 3.5, mix: 0.18, gap: 0.02 }, loose: { time: 0.03, velocity: 0.05 } });
const uneasy = s.stem("trembling", { lufs: -31, low: 80, high: 2600, hall: { seconds: 4.5, mix: 0.55, gap: 0.02 }, loose: { time: 0.06, velocity: 0.08 } });
const fx = s.stem("machine", { lufs: -27, high: 8000, warmth: 0.4, hall: { seconds: 4, mix: 0.3, gap: 0.02 } });
const back = s.stem("backwards", { lufs: -29, low: 110, high: 6500, hall: { seconds: 3, mix: 0.25, gap: 0.02 } });
const under = s.stem("hum", { lufs: -35, high: 700, warmth: 0.4 });

const tune = (st: Stem, inst: Instrument, from: number, step: number, v: number, notes = TUNE, up = 0, o: O = HIT, ring = 1.4) => notes.forEach((m, i) => st.note(inst, m + up, from + i * step, step + ring, v * (i === 0 || i === 4 ? 1.1 : 0.95), o));
let prev: number[] | undefined;
const bed = (name: string, from: number, to: number, full: number) => {
  const c = parseChord(name), v = voice(c, 50, 72, 4, prev);
  prev = v;
  v.forEach((n, j) => pad.note(n < 60 ? cellos : violas, n, from + j * 0.1, to - from + 0.3, 0.16 + 0.34 * full, { attack: Math.min(1.1, (to - from) * 0.35), release: 1.8, swell: 0.35, pan: [0.35, 0.13, -0.13, -0.35][j] }));
  low.note(contra, above(c.bass, 28), from, to - from, 0.2 + 0.22 * full, { attack: 0.4, release: 1.3, swell: 0.25 });
};
const into = (name: string, to: number, len: number, v: number) => voice(parseChord(name), 50, 78, 5).forEach((n, j) => {
  const [L, R] = (j % 2 ? harp : upright).play(n, len, v, { attack: 0.003, release: 0.1 });
  back.add([L.reverse(), R.reverse()], to - len - 0.1, 1, -0.4 + j * 0.2);
});

// Every morning. The tune, whole.
bed("Fadd9", 0, GO, 0.4);
tune(piano, upright, 0.05, 0.46, 0.5);
into("Dm9", GO + 0.1, 1.2, 0.5);
fx.add(boom(0.9, 401), GO + 0.02, 0.8);
fx.add(whoosh(1.5, 402, -0.6, 0.6), GO - 0.4, 0.22);
// It doesn't move her.
bed("Dm9", GO + 0.1, READ, 0.45);
[62, 69, 72, 76].forEach((n, i) => piano.note(upright, n, GO + 0.65 + i * 0.42, 1.8, 0.3, HIT));
// The copy: piano on the left, harp on the right, a moment behind.
bed("Bbmaj9", READ, TWO, 0.6);
const step = (TWO - 0.3 - READ) / 4;
tune(piano, upright, READ, step, 0.5, TUNE, 0, { ...HIT, pan: -0.6 });
tune(strings2, harp, READ + 0.3, step, 0.55, TUNE, 0, { ...HIT, pan: 0.6 });
fx.add(shimmer(TWO - READ + 0.6, 403), READ, 0.5);
for (let i = 0; i < 12; i++) strings2.note(harp, [65, 69, 72, 74, 77, 81][i % 6] + (i > 5 ? 12 : 0), READ + 0.1 + (i * (TWO - READ)) / 12, 0.8, 0.14 + 0.012 * i, { attack: 0.003, release: 1.2, pan: -0.5 + i / 11 });
// Erased: the piano's chord drawn back into nothing.
into("C9sus4", ERASE + 0.35, 0.9, 0.45);
fx.add([air(1.9, 404), air(1.9, 405)], ERASE - 0.1, 0.9);
fx.add(boom(0.5, 406), ERASE + 0.1, 0.4);
uneasy.note(trem, 49, ERASE, 1.7, 0.34, { attack: 0.3, release: 1 });
uneasy.note(trem, 56, ERASE + 0.1, 1.6, 0.3, { attack: 0.4, release: 1 });
// The harp carries on, alone, as if nothing had happened.
const W = at("b1") - 0.1, mid = at("b1", 0.55);
bed("Fadd9", W, mid, 0.5);
bed("Gm9", mid, at("b2") - 0.1, 0.55);
tune(strings2, harp, W + 0.3, 0.5, 0.5, TUNE, 0, { ...HIT, pan: 0.2 });
tune(high, flute, mid + 0.3, 0.5, 0.45, TUNE, 12, { attack: 0.12, release: 0.8, swell: 0.2, pan: 0.2 }, 0.2);
// Work: everyone busy.
bed("C9sus4", at("b2") - 0.1, CHILD_CUT, 0.55);
for (let t = at("b2") - 0.1, i = 0; t < CHILD_CUT - 0.12; t += 0.17, i++) work.note(marimba, [60, 67, 72, 65, 74, 70][i % 6], t, 0.4, i % 3 ? 0.26 : 0.42, { attack: 0.002, release: 0.35, pan: 0.6 * Math.sin(i * 1.7) });
// The child. One high note, and the room.
high.note(violins, 84, CHILD_CUT + 0.15, MOTHER_CUT - CHILD_CUT - 0.5, 0.2, { attack: 1.1, release: 1.4, swell: 0.3, pan: 0.3 });
high.note(solo, 79, at("c1", 0.5), MOTHER_CUT - at("c1", 0.5), 0.2, { attack: 0.9, release: 1.2, swell: 0.3, pan: -0.3 });
piano.note(upright, 72, CHILD_CUT + 0.2, 2.4, 0.3, HIT);
piano.note(upright, 69, CHILD_CUT + 0.95, 2.4, 0.26, HIT);
low.note(contra, 38, end("c1") + 0.05, 1.1, 0.3, { attack: 0.15, release: 0.9 });
// "Of course." Her tune, without its last note.
bed("Fadd9", MOTHER_CUT, at("c3") - 0.2, 0.45);
tune(piano, upright, at("c2", 0.15), 0.72, 0.42, TUNE.slice(0, 4));
[61, 65, 68, 72].forEach((n, j) => uneasy.note(trem, n - 12, at("c3") - 0.2 + j * 0.12, PULL + 0.5 - at("c3"), 0.22 + 0.04 * j, { attack: 1, release: 1.1, pan: -0.4 + j * 0.27 }));
low.note(contra, 37, at("c3") - 0.1, PULL + 0.5 - at("c3"), 0.36, { attack: 0.6, release: 1.2 });

// Five thousand of her: the same five notes on everything, each a little behind the last, piling up.
const C4 = at("c4"), q = (LOST - C4) / 3;
["Dbmaj9", "Ebadd9", "Fadd9"].forEach((c, n) => bed(c, n ? C4 + q * n : PULL, C4 + q * (n + 1), 0.65 + 0.17 * n));
const crowd: [Stem, Instrument, number, number, number][] = [[piano, upright, 0, -0.5, 0.5], [strings2, harp, 0, 0.5, 0.52], [work, marimba, 12, -0.7, 0.5], [high, flute, 12, 0.7, 0.5], [strings2, harp, 12, -0.2, 0.5], [high, violins, 12, 0.2, 0.5], [piano, upright, -12, 0.3, 0.45], [high, solo, 12, -0.5, 0.5]];
crowd.forEach(([st, inst, up, pan, v], n) => {
  // Each plays it round and round until it's her turn to go.
  const from = PULL + 0.15 + n * 0.3, stop = LOST + 0.25 + (crowd.length - 1 - n) * 0.15, bow = inst === flute || inst === violins || inst === solo;
  for (let t = from, k = 0; t < stop; t += 0.36, k++) st.note(inst, TUNE[k % 5] + up, t, Math.min(0.5, stop - t + 0.1), v * (0.7 + 0.3 * Math.min(1, (t - PULL) / 3)), bow ? { attack: 0.06, release: 0.5, pan } : { attack: 0.003, release: 1, pan });
});
for (let k = 0; k < 9; k++) fx.add(boom(0.35, 420 + k), LOST + k * 0.16, 0.3 - 0.02 * k);
fx.add([air(2.4, 430), air(2.4, 431)], LOST - 0.2, 1);
fx.add(shimmer(LOST - PULL, 432), PULL, 0.45);
// "Then which one is my mama?" Nothing. One note, and, after it, one more.
high.note(violins, 84, ASK_CUT + 0.1, PROMISE - ASK_CUT - 0.5, 0.18, { attack: 0.9, release: 1.2, swell: 0.3, pan: 0.3 });
strings2.note(harp, 81, end("d1") + 0.35, 2.5, 0.3, HIT);
// The promise: the machine runs down, and there's one piano, playing it plainly, all five notes.
const P0 = at("e1"), P1 = at("e1", 0.6);
fx.add(Float32Array.from({ length: Math.round(2.4 * SR) }, (_, i) => { const t = i / SR; return 0.35 * Math.exp(-t * 1.3) * Math.min(1, t * 12) * Math.sin(2 * Math.PI * (26 * t + 130 * (1 - Math.exp(-1.5 * t)) / 1.5)); }), P0 + 0.2, 0.8);
bed("Fadd9", PROMISE, P1, 0.45);
bed("Bbmaj9", P1, BED, 0.5);
tune(piano, upright, P0 + 0.5, 0.75, 0.48);
[65, 69, 72].forEach((n, k) => piano.note(upright, n - 12, P1 + 0.1 + k * 0.06, 2.4, 0.34, HIT));
piano.note(upright, 74, P1 + 0.9, 2, 0.34, HIT);
piano.note(upright, 72, P1 + 1.6, 2.2, 0.32, HIT);
// The bed. Slower, and under the question it stops.
const F = at("f1");
bed("Gm9", BED, F + 2.6, 0.32);
bed("Dm9", F + 2.6, end("f1") - 0.8, 0.3);
tune(piano, upright, F + 0.2, 1.05, 0.32, TUNE.slice(0, 4), 0, HIT, 2);
high.note(violins, 81, F + 2.4, end("f1") - F - 2.2, 0.16, { attack: 1.4, release: 1.8, swell: 0.3, pan: -0.3 });
// Trying to stay awake: the tune, a note at a time, further and further apart, and its last note never comes.
[TIRED + 0.5, TIRED + 1.25, TIRED + 2.15, TIRED + 3.3].forEach((t, k) => piano.note(upright, TUNE[k], t, 3, 0.36 - 0.04 * k, HIT));
bed("Bbmaj9", TIRED, LEAVE + 0.4, 0.3);
[0, 0.3, 1.2, 1.55, 2.7, 3.1].forEach((d, k) => low.note(contra, 29, TIRED + 0.4 + d, 0.22, 0.34 - 0.035 * k, { attack: 0.02, release: 0.3 }));
// She comes apart.
bed("Dbmaj9", LEAVE + 0.4, GATHER + 0.9, 0.6);
fx.add(shimmer(OPEN - LEAVE, 440), LEAVE, 0.5);
fx.add([air(3, 441), air(3, 442)], LEAVE + 0.1, 0.8);
for (let k = 0; k < 16; k++) strings2.note(harp, [61, 65, 68, 72, 75, 77, 80, 84][k % 8] + (k > 7 ? 12 : 0), LEAVE + 0.3 + k * 0.15, 0.9, 0.3 - 0.006 * k, { attack: 0.003, release: 1.4, pan: -0.5 + k / 15 });
// And somebody is put together again: a chord that leads back to the first bar.
into("C9sus4", OPEN + 0.1, 1.9, 0.5);
bed("C9sus4", GATHER + 0.9, N, 0.55);
high.note(flute, 84, OPEN - 0.1, N - OPEN, 0.34, { attack: 0.3, release: 0.8, swell: 0.2 });
under.add([hum(N, 0.1, 87.31), hum(N, -0.13, 87.31)], 0);
under.ride([[0, 1], [CHILD_CUT - 0.05, 1], [CHILD_CUT, 0.45], [MOTHER_CUT, 0.7], [PULL, 1], [ASK_CUT - 0.05, 1], [ASK_CUT, 0.3], [PROMISE, 0.4], [BED, 0.6], [LEAVE, 1], [N, 1]]);

const music = s.master({ target: -24, fade: 0.06, width: 0.85 });
// Each part at its own level (LUFS); for the child it's a cut.
const PARTS: [string, number, number, number][] = [["morning", 0, GO, -24.5], ["moved?", GO, READ, -26], ["copied", READ, ERASE, -25.5], ["erased", ERASE, W, -24], ["the real one", W, at("b2") - 0.1, -25], ["work", at("b2") - 0.1, CHILD_CUT, -24.5], ["child", CHILD_CUT, MOTHER_CUT, -33], ["of course", MOTHER_CUT, at("c3") - 0.2, -26], ["every copy", at("c3") - 0.2, PULL, -27], ["five thousand", PULL, LOST, -24], ["gone", LOST, ASK_CUT, -26], ["which one?", ASK_CUT, PROMISE, -35], ["promise", PROMISE, BED, -25.5], ["bed", BED, TIRED, -29], ["awake", TIRED, LEAVE, -28], ["apart", LEAVE, GATHER + 0.9, -24.5], ["morning", GATHER + 0.9, N, -24.5]];
const was = PARTS.map(([, a, b]) => loudnessOf(music.L, music.R, a + 0.1, b));
for (let i = 0; i < music.L.length; i++) {
  const t = i / SR;
  let g = 10 ** ((PARTS[0][3] - was[0]) / 20);
  PARTS.forEach(([name, from, , want], j) => {
    if (!j) return;
    const over = name === "child" || name === "which one?" ? 0.05 : 0.7;
    g += (10 ** ((want - was[j]) / 20) - g) * clamp((t - from + over / 2) / over);
  });
  music.L[i] *= g;
  music.R[i] *= g;
}
function clamp(x: number) { return Math.min(1, Math.max(0, x)); }
PARTS.forEach(([name, a, b, want], j) => console.log(`  ${a.toFixed(1).padStart(5)} s ${name.padEnd(13)} ${was[j].toFixed(1)} → ${loudnessOf(music.L, music.R, a + 0.1, b).toFixed(1)} (asked ${want})`));

/** Gentle compression, 2:1 over −22 dBFS, the only thing done to the voices but a high-pass. */
function steady(x: Float32Array, over = -22) {
  let env = 0;
  const up = Math.exp(-1 / (0.008 * SR)), down = Math.exp(-1 / (0.18 * SR)), edge = 0.035 * SR;
  return x.map((v, i) => {
    const a = Math.abs(v);
    env = a > env ? a + (env - a) * up : a + (env - a) * down;
    const db = 20 * Math.log10(env + 1e-9);
    return v * 10 ** ((db > over ? (over - db) / 2 : 0) / 20) * Math.min(1, (i + 1) / (edge * 0.15), (x.length - i) / edge);
  });
}
const said = LINES, speech = new Session(N, 72), him = speech.stem("narrator", { lufs: -16.4, low: 70 }), her = speech.stem("child", { lufs: -17, low: 110 });
for (const l of readVoice("every-morning", said)) (CHILD.includes(l.id) ? her : him).add(steady(l.sound), l.at);
const words = speech.master({ target: -16.4, fade: 0.05 });
const L = music.L.map((v, i) => v + words.L[i]), R = music.R.map((v, i) => v + words.R[i]), trim = 10 ** ((-14.3 - lufs(L, R)) / 20);
for (let i = 0; i < L.length; i++) { L[i] *= trim; R[i] *= trim; }
const took = limit(L, R, 10 ** (-1.5 / 20));
writeWav(`${OUT}music.wav`, L, R);
writeWav(`${OUT}music-only.wav`, music.L.map((v) => v * 2), music.R.map((v) => v * 2));
console.log(`  together ${lufs(L, R).toFixed(1)} LUFS; the limiter took at most ${took.toFixed(1)} dB`);
for (const l of said) console.log(`  ${l.id} voice ${loudnessOf(words.L, words.R, at(l.id), end(l.id)).toFixed(1)} over music ${loudnessOf(music.L, music.R, at(l.id), end(l.id)).toFixed(1)}`);
