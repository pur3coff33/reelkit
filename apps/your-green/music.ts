// The soundtrack, at 60 BPM round D. One theme of four notes (D E A G) belongs to your world; his is the same theme turned
// upside down (D C G A), as his colours are. The film opens on his; each child gets their own; the two play together, and
// fit, on "beautiful". In between: a tone that never stops rising while the viewer stares (Shepard's, in octaves), cut to
// almost nothing when the leaf turns grey; then the doubt, where the harmony keeps stepping up by thirds and never lands,
// harp and marimba turning against each other in threes and fours. Real instruments, bent: tape wow on the piano and harp,
// a slow sweep through the strings, notes played backwards into each change of scene. It never dips under the voice, and
// every explosion of the picture is a chord
// played backwards into it, a soft low drum and the air it throws; and it ends on the chord that leads back to the first bar, because the film loops.
import { air, hum, readVoice } from "../../src/kit/music/narration";
import { instrument, type Instrument } from "../../src/kit/music/sampler";
import { boom, shimmer, whoosh } from "../../src/kit/music/sfx";
import { Session, above, limit, loudnessOf, lufs, parseChord, voice, type Chord, type Stem } from "../../src/kit/music/studio";
import { SR, writeWav } from "../../src/kit/music/synth";
import { BLASTS, LINES, SCENE_NAMES, SECONDS, SPAN, TURN, at, end, type SceneName } from "./timeline";

const D4 = 62, YOURS = [0, 2, 7, 5], HIS = YOURS.map((n) => -n);
/** How loud the music is in each scene (LUFS); his voice is at −16.4. */
const LEVEL: Record<SceneName, number> = { hook: -25.5, word: -26, stare: -26, ghost: -32, doubt: -22.5, sky: -24 };

type Bar = { at: number; len: number; chord: Chord; i: number };
const bars = (marks: number[], chords: string[]): Bar[] => marks.slice(0, -1).map((from, i) => ({ at: from, len: marks[i + 1] - from, chord: parseChord(chords[i % chords.length]), i }));
const every = (from: number, to: number, n: number) => Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);

/** A tone that seems to rise for ever: octaves of one note climbing together, the top fading out as the bottom fades in. */
function rising(seconds: number, detune: number) {
  const OCT = 7, ph = new Float64Array(OCT * 2), n = Math.round(seconds * SR), out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR, climb = (t / seconds) * 1.5;
    for (let k = 0; k < OCT; k++)
      for (let f = 0; f < 2; f++) {
        // Two voices a fifth apart.
        const o = (k + climb) % OCT, bell = Math.exp(-((o - OCT / 2) ** 2) / 2.6), j = k * 2 + f;
        ph[j] += (2 * Math.PI * 36.71 * 2 ** o * (f ? 1.4983 : 1) * (1 + detune * (f ? -1 : 1))) / SR;
        out[i] += bell * (f ? 0.45 : 1) * (Math.sin(ph[j]) + 0.18 * Math.sin(2 * ph[j]));
      }
    out[i] *= (t / seconds) ** 1.7 * Math.min(1, (seconds - t) / 0.02);
  }
  return out;
}

/** Plays a stem through a moving tape: `depth` seconds of drift at `rate` (wow), or, mixed with itself, a slow sweep (`wet`). */
function tape(st: Stem, depth: number, rate: number, wet = 1) {
  for (const [buf, shift] of [[st.L, 0], [st.R, 1.3]] as const) {
    const dry = Float32Array.from(buf);
    for (let i = 0; i < buf.length; i++) {
      const t = i / SR, d = (0.004 + depth * (1 + 0.7 * Math.sin(2 * Math.PI * rate * t + shift) + 0.3 * Math.sin(2 * Math.PI * rate * 2.7 * t))) * SR, p = i - d, j = Math.floor(p);
      const late = j >= 0 ? dry[j] + ((dry[j + 1] ?? 0) - dry[j]) * (p - j) : 0;
      buf[i] = wet >= 1 ? late : dry[i] * 0.7 + late * wet;
    }
  }
}

type Kit = Record<"upright" | "harp" | "marimba" | "cpizz" | "violins" | "violas" | "cellos" | "trem" | "contra" | "flute" | "solo", Instrument>;
function compose(s: Session, k: Kit) {
  const piano = s.stem("piano", { lufs: -27, low: 80, high: 4800, hall: { seconds: 5.5, mix: 0.5, gap: 0.045 }, echo: { time: 0.75, feedback: 0.5, mix: 0.35 }, loose: { time: 0.03, velocity: 0.12 } });
  const harp = s.stem("harp", { lufs: -28, low: 120, high: 6000, hall: { seconds: 5, mix: 0.45, gap: 0.035 }, echo: { time: 0.375, feedback: 0.58, mix: 0.5 }, loose: { time: 0.012, velocity: 0.14 } });
  const mallets = s.stem("marimba", { lufs: -30, low: 120, high: 5200, hall: { seconds: 4.5, mix: 0.45, gap: 0.03 }, echo: { time: 0.5, feedback: 0.5, mix: 0.45 }, loose: { time: 0.012, velocity: 0.14 } });
  const pad = s.stem("strings", { lufs: -25, low: 90, high: 3200, hall: { seconds: 5.5, mix: 0.6, gap: 0.02 }, loose: { time: 0.14, velocity: 0.08 } });
  const sky = s.stem("violins and flute", { lufs: -28, low: 220, high: 5200, hall: { seconds: 5.5, mix: 0.75, gap: 0.025 }, echo: { time: 1, feedback: 0.35, mix: 0.2 }, loose: { time: 0.08, velocity: 0.07 } });
  const line = s.stem("solo lines", { lufs: -26, low: 90, high: 4400, hall: { seconds: 5, mix: 0.55, gap: 0.035 }, loose: { time: 0.04, velocity: 0.06 } });
  const shiver = s.stem("trembling cellos", { lufs: -30, low: 80, high: 2800, hall: { seconds: 4.5, mix: 0.55, gap: 0.02 }, loose: { time: 0.08, velocity: 0.08 } });
  const low = s.stem("bass", { lufs: -27, high: 900, warmth: 0.55, hall: { seconds: 3.5, mix: 0.18, gap: 0.02 }, loose: { time: 0.03, velocity: 0.05 } });
  const heart = s.stem("pulse", { lufs: -29, low: 40, high: 1200, warmth: 0.5, hall: { seconds: 3, mix: 0.25, gap: 0.02 }, loose: { time: 0.008, velocity: 0.08 } });
  const drone = s.stem("hum", { lufs: -33, high: 800, warmth: 0.45 });
  const climb = s.stem("rising", { lufs: -27, low: 60, high: 3600, hall: { seconds: 4, mix: 0.3, gap: 0.02 } });
  const back = s.stem("backwards", { lufs: -28, low: 110, high: 6500, hall: { seconds: 3, mix: 0.25, gap: 0.02 } });
  const breath = s.stem("air", { lufs: -37, low: 250, high: 6000, hall: { seconds: 4, mix: 0.6, gap: 0.02 } });
  const glints = s.stem("glints", { lufs: -38, low: 2500, high: 12000, hall: { seconds: 5, mix: 0.6, gap: 0.02 } });

  type O = Parameters<Stem["note"]>[5];
  const theme = (st: Stem, inst: Instrument, root: number, notes: number[], from: number, step: number, v: number, o: O = {}, ring = 0.5) =>
    notes.forEach((m, i) => st.note(inst, root + m, from + i * step, step * (i === 3 ? 1.8 : 1) + ring, v * (i === 3 ? 1.12 : 1), o));
  const BOW: O = { attack: 0.3, release: 1.6, swell: 0.3 }, HIT: O = { attack: 0.003, release: 2.2 };
  let prev: number[] | undefined;
  /** The strings under a bar, players coming in low to high, and a contrabass. `full` 0…1. */
  const bed = (b: Bar, full: number, lo = 50, hi = 72) => {
    const v = voice(b.chord, lo, hi, 4, prev);
    prev = v;
    v.forEach((n, j) => pad.note(n < 60 ? k.cellos : k.violas, n, b.at + j * Math.min(0.28, b.len * 0.08), b.len + 0.4 - j * 0.1, 0.14 + 0.34 * full, { attack: Math.min(1.2, b.len * 0.35), release: 2, swell: 0.35, pan: [0.35, 0.13, -0.13, -0.35][j], gain: 0.4 + 0.6 * full }));
    if (full > 0.3) low.note(k.contra, above(b.chord.bass, 28), b.at, b.len - 0.1, 0.2 + 0.24 * full, { attack: 0.5, release: 1.4, swell: 0.25 });
  };
  /** A wheel of notes, round and round the two sides. */
  const wheel = (st: Stem, inst: Instrument, b: Bar, rate: number, order: number[], v: number, spin: number, up = 0) => {
    const notes = [...voice(b.chord, 60 + up, 76 + up, 4), ...voice(b.chord, 72 + up, 88 + up, 4)];
    for (let j = 0; j * rate < b.len - 0.01; j++) {
      const t = b.at + j * rate;
      st.note(inst, notes[order[j % order.length]], t, 1.2, v * (j % order.length === 0 ? 1.3 : 1) * (0.85 + 0.15 * Math.sin(t * 0.9)), { attack: 0.003, release: 1.6, pan: 0.65 * Math.sin(t * spin) });
    }
  };
  /** A chord played backwards, so that it arrives at `to`. */
  const into = (chord: string, to: number, len: number, v: number) => {
    voice(parseChord(chord), 50, 78, 5).forEach((n, j) => {
      const [L, R] = (j % 2 ? k.harp : k.upright).play(n, len, v, { attack: 0.003, release: 0.1 });
      back.add([L.reverse(), R.reverse()], to - len - 0.1, 1, -0.4 + j * 0.2);
    });
  };

  // ── His world. The theme upside down, the pulse of something alive, the harp turning in its own echo.
  const H = SPAN.hook, W = SPAN.word;
  for (const b of bars(every(H.from, H.to, 4), ["Dm9", "Bbmaj7#11", "Gm9", "A9sus4"])) {
    bed(b, 0.45 + 0.12 * b.i);
    wheel(harp, k.harp, b, 0.25, [0, 2, 4, 1, 5, 3], 0.2 + 0.015 * b.i, 1.1);
    for (let j = 0; j < b.len; j++) {
      heart.note(k.cpizz, above(b.chord.bass, 36), b.at + j, 0.5, j % 2 ? 0.3 : 0.5, { attack: 0.002, release: 0.8 });
      if (j % 2 === 0) heart.note(k.cpizz, above(b.chord.bass, 36), b.at + j + 0.3, 0.4, 0.24, { attack: 0.002, release: 0.6 });
    }
    if (b.i > 1) [above(b.chord.pcs[1], 76), above(b.chord.pcs[2], 81)].forEach((n, j) => sky.note(k.violins, n, b.at + 0.2 + j * 0.3, b.len, 0.26, { attack: 1.4, release: 2.2, swell: 0.4, pan: j ? -0.4 : 0.35 }));
  }
  theme(piano, k.upright, D4 + 12, HIS, 0.05, 0.5, 0.42, HIT, 2);
  theme(line, k.cellos, D4, HIS, at("h3") - 1, 1, 0.42, BOW);
  theme(piano, k.upright, D4 + 12, HIS, at("h5", 0.5), 0.5, 0.36, HIT, 2);

  // ── The word. Two children, a theme each: hers as it is, his upside down, and nobody notices.
  for (const b of bars(every(W.from, W.to, 4), ["Gmaj9", "Dadd9", "Em9", "A9sus4"])) {
    bed(b, 0.4, 52, 74);
    const notes = voice(b.chord, 55, 76, 5);
    [0, 2, 4, 1, 3, 4].forEach((n, j) => (j * 0.75 < b.len ? piano.note(k.upright, notes[n % notes.length], b.at + j * 0.75, 1.6, 0.24 + (j ? 0 : 0.07), { ...HIT, pan: -0.25 + j * 0.1 }) : 0));
  }
  theme(sky, k.flute, D4 + 12, YOURS, at("w1", 0.45), 0.75, 0.46, { attack: 0.14, release: 0.8, swell: 0.25, pan: 0.45 }, 0.3);
  theme(line, k.cellos, D4, HIS, at("w2", 0.4), 0.75, 0.46, { ...BOW, pan: -0.45 });
  theme(sky, k.flute, D4 + 12, YOURS, end("w3") - 1.6, 0.5, 0.4, { attack: 0.12, release: 0.8, pan: 0.45 }, 0.3);
  theme(line, k.solo, D4 + 12, HIS, end("w3") - 1.6, 0.5, 0.36, { ...BOW, attack: 0.15, pan: -0.45 });

  // ── The stare. One note, and everything climbing away from it, until it's cut.
  const S = SPAN.stare, from = at("s2") - 0.5;
  for (const b of bars([S.from, at("s2"), at("s3"), at("s4"), TURN], ["Dsus2", "Dsus4", "Bbmaj7#11", "A9sus4"])) {
    const full = 0.25 + 0.2 * b.i;
    if (b.at + b.len < TURN - 0.1) bed(b, full, 50, 70);
    else voice(b.chord, 50, 74, 5, prev).forEach((n, j) => pad.note(n < 60 ? k.cellos : k.violas, n, b.at, b.len - 0.12, 0.5, { attack: 1.5, release: 0.1, pan: -0.4 + j * 0.2, gain: 0.95 }));
    [above(b.chord.bass, 38), above(b.chord.pcs[1], 45), above(b.chord.pcs[2], 50)].forEach((n, j) => shiver.note(k.trem, n, b.at, b.at + b.len > TURN - 0.1 ? b.len - 0.12 : b.len, 0.2 + 0.13 * b.i, { attack: 0.8, release: 0.12, pan: -0.3 + j * 0.3, gain: 0.5 + 0.2 * b.i }));
  }
  climb.add([rising(TURN - from, 0.0012), rising(TURN - from, -0.0015)], from);
  for (let t = at("s2"), j = 0; t < TURN - 0.3; t += 1, j++) {
    heart.note(k.cpizz, 38, t, 0.4, 0.34 + 0.014 * j, { attack: 0.002, release: 0.5 });
    heart.note(k.cpizz, 38, t + 0.28, 0.3, 0.2 + 0.01 * j, { attack: 0.002, release: 0.4 });
  }
  const st = bars(every(at("s3"), TURN, 3), ["Dsus4", "Bbmaj7#11", "A9sus4"]);
  for (const b of st) wheel(mallets, k.marimba, { ...b, len: b.i === 2 ? b.len - 0.2 : b.len }, 0.25, [0, 3, 1, 4, 2], 0.14 + 0.05 * b.i, 1.6);

  // ── The ghost. A note struck, and the room it leaves. Then your theme, once, as if from next door.
  const G = SPAN.ghost;
  piano.note(k.upright, D4 + 19, TURN + 0.5, 5, 0.34, { attack: 0.002, release: 4 });
  piano.note(k.upright, D4 + 24, TURN + 0.52, 5, 0.24, { attack: 0.002, release: 4, pan: 0.2 });
  [D4 + 19, D4 + 26].forEach((n, j) => sky.note(k.violins, n, TURN + 0.4 + j * 1.5, G.to - TURN - 1.5 - j * 1.5, 0.2, { attack: 2.4, release: 2.6, swell: 0.3, pan: j ? -0.35 : 0.3 }));
  theme(piano, k.upright, D4 + 12, YOURS, at("g2", 0.98), 0.5, 0.26, HIT, 2.6);
  theme(piano, k.upright, D4 + 12, YOURS, end("g3") + 0.1, 0.5, 0.22, HIT, 2.6);

  // ── The doubt. Major sevenths stepping up by minor thirds, for ever arriving; threes against fours, round and round.
  const Q = SPAN.doubt, ladder = bars(every(Q.from, Q.to, 8), ["Dmaj9", "Fmaj9", "G#maj9", "Bmaj9", "Dmaj9", "Fmaj9", "G#maj9", "A9sus4"]);
  for (const b of ladder) {
    const g = b.i / 7;
    bed(b, 0.5 + 0.5 * g, 50 + Math.round(3 * g), 74 + Math.round(4 * g));
    wheel(harp, k.harp, b, Q.to - Q.from > 16 ? b.len / 10 : 0.25, [0, 2, 4, 6, 7, 5, 3], 0.2 + 0.1 * g, 1.7);
    if (b.i > 0) wheel(mallets, k.marimba, b, b.len / 7.5, [0, 3, 5, 1, 6], 0.18 + 0.12 * g, -1.3, b.i > 3 ? 5 : 0);
    for (let j = 0; j < 4; j++) heart.note(k.cpizz, above(b.chord.bass, 36), b.at + (j * b.len) / 4, 0.4, (j ? 0.28 : 0.5) + 0.15 * g, { attack: 0.002, release: 0.7 });
    [above(b.chord.pcs[1], 74 + b.i), above(b.chord.pcs[2], 78 + b.i)].forEach((n, j) => sky.note(k.violins, n, b.at + j * 0.2, b.len + 0.2, 0.26 + 0.22 * g, { attack: 0.8, release: 1.6, swell: 0.35, pan: j ? -0.45 : 0.4, gain: 0.5 + 0.5 * g }));
  }
  theme(line, k.cellos, D4, YOURS, at("d3") - 0.6, 0.75, 0.6, BOW);
  theme(line, k.solo, D4 + 12, HIS.map((n) => n + 12), at("d3", 0.5), 0.75, 0.6, { ...BOW, pan: 0.3 });
  glints.add(shimmer(Q.to - Q.from + 1, 510), Q.from);

  // ── The sky. It lets go. The two themes find each other on "beautiful".
  const K = SPAN.sky, evening = bars([K.from, at("e1", 0.35), at("e2"), at("e3"), at("e4") - 0.1, at("e5"), end("e5") + 0.3, SECONDS], ["Gmaj9", "Em9", "A9sus4", "Dadd9", "Bm9", "Gmaj9", "A9sus4"]);
  for (const b of evening) {
    const full = [0.4, 0.4, 0.55, 1, 0.85, 0.7, 0.55][b.i];
    bed(b, full, 50, 74);
    if (b.i > 1) [above(b.chord.pcs[1], 76), above(b.chord.pcs[2], 81)].forEach((n, j) => sky.note(k.violins, n, b.at + j * 0.35, b.len + 0.3, 0.24 + 0.16 * full, { attack: 1.1, release: 2.6, swell: 0.35, pan: j ? -0.4 : 0.35, gain: 0.4 + 0.6 * full }));
    const notes = voice(b.chord, 57, 78, 5);
    for (let j = 0; j * 0.5 < b.len - 0.2; j++) harp.note(k.harp, notes[[0, 2, 4, 3, 1][j % 5]], b.at + j * 0.5, 2, 0.17 + 0.07 * full, { attack: 0.003, release: 2, pan: -0.4 + (j % 5) * 0.2 });
    piano.note(k.upright, above(b.chord.root, 45), b.at, 3, 0.26 + 0.1 * full, HIT);
  }
  theme(line, k.solo, D4 + 12, YOURS, K.from + 0.6, 0.8, 0.4, { ...BOW, pan: 0.2 });
  const meet = at("e3", 0.6);
  theme(line, k.solo, D4 + 12, YOURS, meet, 0.75, 0.62, { ...BOW, pan: 0.35 }, 0.8);
  theme(line, k.cellos, D4, HIS, meet, 0.75, 0.6, { ...BOW, pan: -0.35 }, 0.8);
  theme(sky, k.flute, D4 + 24, YOURS, end("e4"), 0.6, 0.36, { attack: 0.14, release: 1, pan: 0.2 });
  theme(piano, k.upright, D4 + 12, HIS, end("e5") + 0.3, 0.5, 0.34, HIT, 2);
  glints.add(shimmer(SECONDS - at("e3"), 520), at("e3"));

  drone.add([hum(SECONDS, 0.1), hum(SECONDS, -0.13)], 0);
  // Silence means silence: the hum stops with the rest, and comes back as the ghost fades.
  drone.ride([[0, 1], [from, 1], [TURN - 0.05, 1.7], [TURN, 0.12], [TURN + 4, 0.2], [Q.from, 1], [SECONDS, 1]]);
  const blows = s.stem("blasts", { lufs: -27, high: 7000, warmth: 0.5, hall: { seconds: 4, mix: 0.3, gap: 0.02 } });
  const CHORDS: Record<string, string> = { meadow: "Bbmaj7#11", forest: "Gm9", word: "Gmaj9", rosette: "Dmaj9", iris: "Fmaj9", sky: "Gmaj9", again: "Dm9" };
  BLASTS.forEach((b, i) => {
    into(CHORDS[b.name], b.at + 0.12, b.name === "meadow" || b.name === "forest" ? 1.1 : 2, 0.35 + 0.15 * b.power);
    blows.add(boom(0.6 + 0.6 * b.power, 300 + i), b.at + 0.06, 0.5 + 0.45 * b.power);
    blows.add(whoosh(1.5, 320 + i, i % 2 ? 0.7 : -0.7, i % 2 ? -0.7 : 0.7), b.at - 0.35, 0.22 * b.power);
    // And the sparks coming down into the new shape.
    const c = parseChord(CHORDS[b.name]), fall = [...voice(c, 74, 93, 6)].reverse();
    for (let j = 0; j < 10; j++) mallets.note(k.marimba, fall[(j * 2) % fall.length] - (j > 5 ? 12 : 0), b.at + 0.45 + j * 0.1, 0.8, 0.3 - 0.015 * j, { attack: 0.002, release: 1, pan: 0.7 * Math.sin(j * 2.1) });
  });
  into("A9sus4", TURN, 3, 0.3);
  into("Bmaj9", at("d3") - 0.4, 2, 0.55);
  for (const [i, t] of [S.from, at("d3")].entries()) breath.add([air(3.4, 40 + i), air(3.4, 70 + i)], t - 1.8);
  // Bent: wow on the keys and harp, a slow sweep through the strings.
  tape(piano, 0.0011, 0.55);
  tape(harp, 0.0007, 0.8);
  tape(pad, 0.0035, 0.09, 0.65);
  tape(mallets, 0.0009, 0.7);
}

/** Gentle compression, 2:1 over `over` dBFS: the only thing done to the voice but a high-pass. */
function steady(x: Float32Array, over = -22) {
  let env = 0;
  const up = Math.exp(-1 / (0.008 * SR)), down = Math.exp(-1 / (0.18 * SR));
  const edge = 0.035 * SR;
  return x.map((v, i) => {
    const a = Math.abs(v);
    env = a > env ? a + (env - a) * up : a + (env - a) * down;
    const db = 20 * Math.log10(env + 1e-9);
    return v * 10 ** ((db > over ? (over - db) / 2 : 0) / 20) * Math.min(1, (i + 1) / (edge * 0.15), (x.length - i) / edge);
  });
}

export async function writeMusic(file: string) {
  const [upright, harp, marimba, cpizz, violins, violas, cellos, trem, contra, flute, solo] = await Promise.all([
    instrument("Keys/Upright Nr1", /_(pp|mf)_/),
    instrument("Strings/Harp"),
    instrument("Percussion/Marimba"),
    instrument("Strings/Cello Section/pizzT"),
    instrument("Strings/Violin Section/susVib"),
    instrument("Strings/Viola Section/susvib"),
    instrument("Strings/Cello Section/susvib"),
    instrument("Strings/Cello Section/trem"),
    instrument("Strings/Solo Contrabass/SusNV"),
    instrument("Woodwinds/Flute/susNV"),
    instrument("Strings/Solo Violin/Arco Vib"),
  ]);
  const score = new Session(SECONDS, 53);
  compose(score, { upright, harp, marimba, cpizz, violins, violas, cellos, trem, contra, flute, solo });
  const music = score.master({ target: -24, fade: 0.05, width: 0.85 });

  // Each scene brought to its level, easing over a second and a half; into the ghost it's a cut.
  const measure = () => SCENE_NAMES.map((n) => loudnessOf(music.L, music.R, SPAN[n].from + (n === "ghost" ? 1.5 : 0.8), SPAN[n].to - 0.8));
  const was = measure(), gain = SCENE_NAMES.map((n, j) => 10 ** ((LEVEL[n] - was[j]) / 20));
  for (let i = 0; i < music.L.length; i++) {
    const t = i / SR;
    let g = gain[0];
    SCENE_NAMES.forEach((n, j) => {
      const ease = n === "ghost" ? 0.04 : 1.5;
      if (j) g += (gain[j] - g) * Math.min(1, Math.max(0, (t - SPAN[n].from + ease / 2) / ease));
    });
    // The cut takes the hall with it, then the room comes back round the struck note.
    if (t > TURN - 0.02 && t < TURN + 1.2) g *= t < TURN + 0.02 ? 1 - 23.5 * (t - TURN + 0.02) : 0.06 + 0.94 * Math.min(1, Math.max(0, (t - TURN - 0.4) / 0.8)) ** 2;
    music.L[i] *= g;
    music.R[i] *= g;
  }
  const now = measure();
  SCENE_NAMES.forEach((n, j) => console.log(`  ${String(SPAN[n].from).padStart(3)} s  ${n.padEnd(6)} music ${was[j].toFixed(1)} as written, ${now[j].toFixed(1)} LUFS now`));

  const speech = new Session(SECONDS, 54), him = speech.stem("voice", { lufs: -16.4, low: 70 });
  for (const l of readVoice("your-green", LINES)) him.add(steady(l.sound), l.at);
  const said = speech.master({ target: -16.4, fade: 0.05 });
  const L = music.L.map((v, i) => v + said.L[i]), R = music.R.map((v, i) => v + said.R[i]), trim = 10 ** ((-16 - lufs(L, R)) / 20);
  for (let i = 0; i < L.length; i++) {
    L[i] *= trim;
    R[i] *= trim;
  }
  const reduced = limit(L, R, 10 ** (-1.5 / 20));
  writeWav(file, L, R);
  // The score alone, to listen to.
  writeWav(file.replace(/\.wav$/, "-only.wav"), music.L.map((v) => v * 2), music.R.map((v) => v * 2));
  console.log(`  music ${lufs(music.L, music.R).toFixed(1)}, together ${lufs(L, R).toFixed(1)} LUFS, limiter took at most ${reduced.toFixed(1)} dB`);
}
