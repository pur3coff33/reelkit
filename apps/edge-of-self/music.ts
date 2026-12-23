// The sound for "The Edge of Your Self": a three-note question (D E A) that opens the film and loops seamlessly back into frame 0.
// Real instruments bent with subtle tape wow; every one of the eleven particle-explosion bursts gets a reversed chord sucking
// into the blast, a low boom, stereo whoosh, and falling marimba sparks. The music never ducks under the voice.
//   npx tsx apps/edge-of-self/music.ts -> out/music.wav (with the voice) and out/music-only.wav
import { air, hum, readVoice } from "../../src/kit/music/narration";
import { instrument, type Instrument } from "../../src/kit/music/sampler";
import { boom, shimmer, whoosh } from "../../src/kit/music/sfx";
import { Session, above, limit, loudnessOf, lufs, parseChord, voice, type Stem } from "../../src/kit/music/studio";
import { SR, writeWav } from "../../src/kit/music/synth";
import { BLASTS, LINES, SECONDS, at, end } from "./timeline";

const N = SECONDS;
const OUT = "apps/edge-of-self/out/";
const B = Object.fromEntries(BLASTS.map((b) => [b.name, b.at])) as Record<string, number>;
type O = Parameters<Stem["note"]>[5];

/** Plays a stem through a gently drifting tape: subtle wow or slow chorus sweep. */
function tape(st: Stem, depth: number, rate: number, wet = 1) {
  for (const [buf, shift] of [[st.L, 0], [st.R, 1.3]] as const) {
    const dry = Float32Array.from(buf);
    for (let i = 0; i < buf.length; i++) {
      const t = i / SR;
      const d = (0.004 + depth * (1 + 0.7 * Math.sin(2 * Math.PI * rate * t + shift) + 0.3 * Math.sin(2 * Math.PI * rate * 2.7 * t))) * SR;
      const p = i - d, j = Math.floor(p);
      const late = j >= 0 ? dry[j] + ((dry[j + 1] ?? 0) - dry[j]) * (p - j) : 0;
      buf[i] = wet >= 1 ? late : dry[i] * 0.7 + late * wet;
    }
  }
}

/** Gentle compression, 2:1 over -22 dBFS, the only thing done to the voice besides a high-pass. */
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

export async function writeMusic(file = `${OUT}music.wav`) {
  const [upright, harp, marimba, violins, violas, cellos, trem, contra, flute, solo]: Instrument[] = await Promise.all([
    instrument("Keys/Upright Nr1", /_(pp|mf)_/),
    instrument("Strings/Harp"),
    instrument("Percussion/Marimba"),
    instrument("Strings/Violin Section/susVib"),
    instrument("Strings/Viola Section/susvib"),
    instrument("Strings/Cello Section/susvib"),
    instrument("Strings/Cello Section/trem"),
    instrument("Strings/Solo Contrabass/SusNV"),
    instrument("Woodwinds/Flute/susNV"),
    instrument("Strings/Solo Violin/Arco Vib"),
  ]);

  const s = new Session(N, 83), HIT: O = { attack: 0.003, release: 2.5 };
  const piano = s.stem("piano", { lufs: -25, low: 80, high: 5000, hall: { seconds: 4.8, mix: 0.48, gap: 0.045 }, echo: { time: 0.62, feedback: 0.36, mix: 0.28 }, loose: { time: 0.02, velocity: 0.1 } });
  const harps = s.stem("harp", { lufs: -25, low: 110, high: 6500, hall: { seconds: 4.8, mix: 0.45, gap: 0.035 }, echo: { time: 0.44, feedback: 0.45, mix: 0.34 }, loose: { time: 0.012, velocity: 0.12 } });
  const pad = s.stem("strings", { lufs: -25, low: 90, high: 3400, hall: { seconds: 5.5, mix: 0.58, gap: 0.02 }, loose: { time: 0.12, velocity: 0.08 } });
  const high = s.stem("high", { lufs: -29, low: 280, high: 5600, hall: { seconds: 5.5, mix: 0.72, gap: 0.025 }, loose: { time: 0.06, velocity: 0.06 } });
  const sparks = s.stem("marimba", { lufs: -28, low: 120, high: 5600, hall: { seconds: 3.8, mix: 0.42, gap: 0.03 }, echo: { time: 0.38, feedback: 0.35, mix: 0.28 }, loose: { time: 0.01, velocity: 0.14 } });
  const low = s.stem("bass", { lufs: -27, high: 900, warmth: 0.55, hall: { seconds: 3.5, mix: 0.18, gap: 0.02 }, loose: { time: 0.03, velocity: 0.05 } });
  const uneasy = s.stem("trembling", { lufs: -30, low: 80, high: 2800, hall: { seconds: 4.5, mix: 0.55, gap: 0.02 }, loose: { time: 0.06, velocity: 0.08 } });
  const back = s.stem("backwards", { lufs: -28, low: 110, high: 6500, hall: { seconds: 3, mix: 0.28, gap: 0.02 } });
  const blows = s.stem("blasts", { lufs: -26, high: 7500, warmth: 0.48, hall: { seconds: 4, mix: 0.3, gap: 0.02 } });
  const fx = s.stem("fx", { lufs: -28, high: 8000, warmth: 0.4, hall: { seconds: 4, mix: 0.32, gap: 0.02 } });
  const under = s.stem("hum", { lufs: -35, high: 700, warmth: 0.4 });

  let prev: number[] | undefined;
  const bed = (name: string, from: number, to: number, full: number) => {
    const c = parseChord(name), v = voice(c, 50, 72, 4, prev);
    prev = v;
    v.forEach((n, j) => pad.note(n < 60 ? cellos : violas, n, from + j * 0.08, to - from + 0.35, 0.14 + 0.34 * full, { attack: Math.min(1.2, (to - from) * 0.3), release: 2, swell: 0.35, pan: [0.35, 0.13, -0.13, -0.35][j] }));
    low.note(contra, above(c.bass, 28), from, to - from, 0.18 + 0.22 * full, { attack: 0.4, release: 1.4, swell: 0.25 });
  };
  const into = (chord: string, to: number, len: number, v: number) => {
    voice(parseChord(chord), 50, 78, 5).forEach((n, j) => {
      const [L, R] = (j % 2 ? harp : upright).play(n, len, v, { attack: 0.003, release: 0.1 });
      back.add([L.reverse(), R.reverse()], to - len - 0.08, 1, -0.4 + j * 0.2);
    });
  };

  /** The question motif: D E A. */
  const ASK = [62, 64, 69];
  const ask = (st: Stem, inst: Instrument, from: number, step: number, v: number, up = 0, notes = ASK, o: O = HIT) =>
    notes.forEach((m, i) => st.note(inst, m + up, from + i * step, step * 2 + 1.8, v * (i === notes.length - 1 ? 1.1 : 0.95), o));

  // 0. Aperture: "Where do you end?"
  bed("Dm9", 0, B.cells + 0.2, 0.35);
  ask(piano, upright, 0.08, 0.55, 0.5);
  low.note(contra, 38, 0, B.cells + 0.5, 0.24, { attack: 0.5, release: 1.2 });

  // 1. Cells: dissolving honeycomb — shimmering harp & delicate embers.
  bed("Bbmaj9", B.cells, B.canopy, 0.5);
  ask(harps, harp, B.cells + 0.9, 0.52, 0.32, 12, ASK, { ...HIT, pan: 0.42 });
  ask(harps, harp, B.cells + 3.4, 0.52, 0.3, 12, ASK, { ...HIT, pan: -0.42 });
  fx.add(shimmer(4.8, 501, 12), B.cells + 0.4, 0.26);

  // 2. Canopy: bioluminescent forest & twin breath — flute + air breathing in and out.
  bed("Fadd9", B.canopy, B.veins, 0.55);
  for (const [t0, v] of [[B.canopy + 0.4, 0.48], [B.canopy + 3.8, 0.44]] as const) {
    fx.add([air(2.4, 511 + t0), air(2.4, 512 + t0)], t0, v);
    high.note(flute, 81, t0 + 0.45, 2.2, 0.26, { attack: 0.7, release: 1.1, swell: 0.3, pan: 0.25 });
    high.note(flute, 76, t0 + 2.3, 2.0, 0.24, { attack: 0.65, release: 1.1, swell: 0.3, pan: -0.25 });
  }
  harps.note(harp, 57, B.canopy + 0.6, 3, 0.28, { ...HIT, pan: -0.3 });

  // 3. Veins: rushing crimson-gold blood tunnel — urgent pulsing strings & rising marimba.
  bed("Gm9", B.veins, B.supernova, 0.72);
  [55, 62, 65, 69].forEach((n, j) => uneasy.note(trem, n, B.veins + j * 0.2, B.supernova - B.veins, 0.24 + 0.04 * j, { attack: 0.6, release: 0.9, pan: -0.45 + j * 0.3 }));
  const PENT = [62, 65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89];
  for (let i = 0, t = B.veins + 0.35; t < B.supernova - 0.1; i++) {
    const k = (t - B.veins) / (B.supernova - B.veins);
    const n = PENT[Math.min(PENT.length - 1, Math.floor(k * 8 + i * 0.25))];
    sparks.note(marimba, n, t, 0.6, 0.22 + 0.18 * k, { attack: 0.002, release: 0.8, pan: 0.65 * Math.sin(i * 2.1) });
    t += 0.24 - 0.09 * k;
  }

  // 4. Supernova: dying star — blazing wide chord, high violins, shimmer.
  bed("Ebmaj9", B.supernova, B.labyrinth, 0.92);
  high.note(violins, 86, B.supernova + 0.3, B.labyrinth - B.supernova, 0.32, { attack: 0.7, release: 1.4, swell: 0.3, pan: 0.3 });
  high.note(violins, 79, B.supernova + 0.5, B.labyrinth - B.supernova, 0.28, { attack: 0.8, release: 1.4, swell: 0.3, pan: -0.3 });
  fx.add(shimmer(4.2, 521, 24), B.supernova + 0.15, 0.42);
  ask(piano, upright, B.supernova + 0.4, 0.48, 0.42, -12);

  // 5. Labyrinth: infinite receding fractal portals — trembling tension & searching high piano.
  bed("C9sus4", B.labyrinth, B.mandala, 0.78);
  [49, 56, 61, 65, 68].forEach((n, j) => uneasy.note(trem, n, B.labyrinth + j * 0.35, B.mandala - B.labyrinth - j * 0.3, 0.2 + 0.05 * j, { attack: 1.1, release: 1.0, swell: 0.35, pan: -0.5 + j * 0.25 }));
  for (let k = 0; k < 5; k++) piano.note(upright, [74, 77, 81, 74, 79][k], B.labyrinth + 0.5 + k * 1.1, 1.5, 0.24 + 0.03 * k, HIT);

  // 6. Mandala: living standing-wave lotus — warm hypnotic turning harp wheel.
  bed("Bbmaj9", B.mandala, B.ocean, 0.88);
  const LOTUS = [57, 62, 65, 69, 72, 76, 72, 69];
  for (let t = B.mandala + 0.35, i = 0; t < B.ocean - 0.1; t += 0.34, i++) {
    harps.note(harp, LOTUS[i % 8] + (i % 16 > 7 ? 12 : 0), t, 1.7, 0.22 + 0.09 * Math.sin(i * 0.5) ** 2, { attack: 0.003, release: 1.5, pan: 0.6 * Math.sin(i * 0.8) });
  }
  high.note(violins, 81, B.mandala + 0.4, B.ocean - B.mandala, 0.26, { attack: 0.9, release: 1.4, swell: 0.3, pan: 0.25 });

  // 7. Ocean: towering bioluminescent wave — sweeping wide Fadd9 -> Dm9 + soaring solo violin.
  bed("Fadd9", B.ocean, B.ocean + 3.4, 0.95);
  bed("Dm9", B.ocean + 3.4, B.aurora, 0.8);
  for (let t = B.ocean + 0.3, i = 0; t < B.aurora - 0.2; t += 0.36, i++) {
    harps.note(harp, LOTUS[i % 8] + 12, t, 1.8, 0.2 + 0.08 * Math.sin(i * 0.4) ** 2, { attack: 0.003, release: 1.6, pan: -0.6 * Math.sin(i * 0.7) });
  }
  high.note(solo, 74, B.ocean + 0.8, B.aurora - B.ocean - 0.4, 0.24, { attack: 0.8, release: 1.5, swell: 0.3 });

  // 8. Aurora: "Close your eyes. Try to find where you stop." — hushed, sparse, vast.
  fx.add(air(3.2, 551), B.aurora + 0.2, 0.26);
  piano.note(upright, 74, B.aurora + 1.1, 3.2, 0.24, HIT);
  piano.note(upright, 69, B.aurora + 2.8, 3.2, 0.2, HIT);
  pad.note(cellos, 50, B.aurora + 0.1, B.cosmos - B.aurora + 1.5, 0.2, { attack: 1.2, release: 2.5, swell: 0.4 });
  pad.note(cellos, 57, B.aurora + 0.5, B.cosmos - B.aurora + 1.2, 0.16, { attack: 1.2, release: 2.5, swell: 0.4, pan: 0.22 });

  // 9. Cosmos: 3.2 s breathless pause — awe-filled swelling cosmic web!
  bed("Gmaj9", B.cosmos, B.eclipse, 0.75);
  high.note(solo, 81, B.cosmos + 0.3, B.eclipse - B.cosmos + 0.8, 0.24, { attack: 1.0, release: 1.6, swell: 0.35, pan: 0.2 });
  for (let k = 0; k < 5; k++) sparks.note(marimba, [86, 81, 89, 84, 93][k], B.cosmos + 0.5 + k * 0.48, 0.8, 0.15 + 0.015 * k, { attack: 0.002, release: 1.0, pan: 0.75 * Math.sin(k * 2.3) });

  // 10. Eclipse: "And who's the one still looking?" — the question returns: D E, and A lands at frame 0!
  bed("Dm9", B.eclipse, N, 0.58);
  piano.note(upright, 62, B.eclipse + 1.0, 3.2, 0.46, HIT);
  piano.note(upright, 64, B.eclipse + 1.85, 3.2, 0.44, HIT);
  low.note(contra, 38, B.eclipse + 0.3, N - B.eclipse, 0.22, { attack: 0.9, release: 0.8 });

  // Subtle low cosmic hum throughout, dipping gently under the hushed aurora.
  under.add([hum(N, 0.1, 73.42), hum(N, -0.13, 73.42)], 0);
  under.ride([[0, 1], [B.aurora, 1], [B.aurora + 0.5, 0.35], [B.cosmos, 0.55], [B.cosmos + 1, 1], [N, 1]]);

  // ── Every single burst transition gets a reversed chord, low boom, stereo whoosh, and falling marimba sparks!
  const CHORDS: Record<string, string> = {
    cells: "Bbmaj9",
    canopy: "Fadd9",
    veins: "Gm9",
    supernova: "Ebmaj9",
    labyrinth: "C9sus4",
    mandala: "Bbmaj9",
    ocean: "Fadd9",
    aurora: "Dm9",
    cosmos: "Gmaj9",
    eclipse: "Dm9",
    again: "Dm9",
  };
  BLASTS.forEach((b, i) => {
    const ch = CHORDS[b.name] ?? "Dm9";
    const revLen = Math.min(1.4, Math.max(0.75, b.at - 0.15));
    into(ch, b.at + 0.1, revLen, 0.32 + 0.14 * b.power);
    blows.add(boom(0.55 + 0.55 * b.power, 300 + i), b.at + 0.04, 0.48 + 0.42 * b.power);
    blows.add(whoosh(1.25, 320 + i, i % 2 ? 0.72 : -0.72, i % 2 ? -0.72 : 0.72), Math.max(0, b.at - 0.28), 0.22 * b.power);
    // Falling sparks into the newly formed world.
    const c = parseChord(ch), fall = [...voice(c, 74, 93, 6)].reverse();
    for (let j = 0; j < 7; j++) {
      const t = b.at + 0.32 + j * 0.095;
      if (t < N - 0.1) sparks.note(marimba, fall[(j * 2) % fall.length] - (j > 4 ? 12 : 0), t, 0.7, 0.24 - 0.018 * j, { attack: 0.002, release: 0.9, pan: 0.7 * Math.sin(j * 2.1 + i) });
    }
  });

  // Warm analog tape drift on keys, harp, strings, marimba.
  tape(piano, 0.001, 0.55);
  tape(harps, 0.0007, 0.8);
  tape(pad, 0.003, 0.09, 0.65);
  tape(sparks, 0.0008, 0.7);

  const music = s.master({ target: -24, fade: 0.05, width: 0.85 });

  // Section loudness curve: quiet opening -> building intensity -> wide supernova/ocean -> hushed aurora -> awe-filled finale.
  const PARTS: [string, number, number, number][] = [
    ["aperture", 0, B.cells, -25.5],
    ["cells", B.cells, B.canopy, -25],
    ["canopy", B.canopy, B.veins, -25.5],
    ["veins", B.veins, B.supernova, -24.2],
    ["supernova", B.supernova, B.labyrinth, -23.8],
    ["labyrinth", B.labyrinth, B.mandala, -24.2],
    ["mandala", B.mandala, B.ocean, -24.2],
    ["ocean", B.ocean, B.aurora, -24.5],
    ["aurora", B.aurora, B.cosmos, -29.5],
    ["cosmos", B.cosmos, B.eclipse, -23.5],
    ["eclipse", B.eclipse, N, -24.8],
  ];
  const was = PARTS.map(([, a, b]) => loudnessOf(music.L, music.R, a + 0.1, b - 0.05));
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  for (let i = 0; i < music.L.length; i++) {
    const t = i / SR;
    let g = 10 ** ((PARTS[0][3] - was[0]) / 20);
    PARTS.forEach(([, from, , want], j) => {
      if (j) g += (10 ** ((want - was[j]) / 20) - g) * clamp((t - from + 0.6) / 1.2);
    });
    music.L[i] *= g;
    music.R[i] *= g;
  }
  PARTS.forEach(([name, a, b, want], j) => console.log(`  ${a.toFixed(1).padStart(5)} s ${name.padEnd(10)} ${was[j].toFixed(1)} -> ${loudnessOf(music.L, music.R, a + 0.1, b - 0.05).toFixed(1)} (asked ${want})`));

  const speech = new Session(N, 84), him = speech.stem("narrator", { lufs: -16.4, low: 70 });
  for (const l of readVoice("edge-of-self", LINES)) him.add(steady(l.sound), l.at);
  const words = speech.master({ target: -16.4, fade: 0.05 });

  const L = music.L.map((v, i) => v + words.L[i]), R = music.R.map((v, i) => v + words.R[i]);
  const trim = 10 ** ((-14.5 - lufs(L, R)) / 20);
  for (let i = 0; i < L.length; i++) {
    L[i] *= trim;
    R[i] *= trim;
  }
  const took = limit(L, R, 10 ** (-1.5 / 20));
  writeWav(file, L, R);
  writeWav(file.replace(/\.wav$/, "-only.wav"), music.L.map((v) => v * 2), music.R.map((v) => v * 2));
  console.log(`  together ${lufs(L, R).toFixed(1)} LUFS; limiter took at most ${took.toFixed(1)} dB`);
  for (const l of LINES) console.log(`  ${l.id} voice ${loudnessOf(words.L, words.R, at(l.id), end(l.id)).toFixed(1)} over music ${loudnessOf(music.L, music.R, at(l.id), end(l.id)).toFixed(1)}`);
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("apps/edge-of-self/music.ts")) {
  await writeMusic();
}
