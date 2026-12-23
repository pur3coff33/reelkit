// Sound shared by every part: the narration's processing, the club's own track, the power-down, the street at night, the
// instruments (VSCO 2 CE, CC0) and real recorded effects (src/kit/music/foley-sources.ts). No synthesized drums or effects:
// the user's rule since 2026-12-02 (sound.test.ts checks it). Each part's music.ts builds its session from these.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ffmpeg } from "../../src/kit/ffmpeg";
import { ROOT } from "../../src/kit/paths";
import { cutHits, fetchFoley, loadFoley, loopTo, mono } from "../../src/kit/music/foley";
import { parseWav } from "../../src/kit/music/sampler";
import type { FoleyId } from "../../src/kit/music/foley-sources";
import { readVoice } from "../../src/kit/music/narration";
import { type Instrument, instrument } from "../../src/kit/music/sampler";
import { Session, type Stem, limit, seeded } from "../../src/kit/music/studio";
import { SR, note as noteNumber, svf } from "../../src/kit/music/synth";
import { loadTypewriter, typeOn } from "../../src/kit/music/typewriter";
import type { Layout, PartScript } from "./parts";
import type { Heard } from "./recon/hear";
import type { Typed } from "./typed";

/** The part's narration as one stem: compressed (−27 dBFS, 3.5:1), each line's consonant spikes taken down 5 dB, so the
 *  master limiter isn't left to flatten the voice. Returns the lines (for the music to lean back under). */
export function narrate(s: Session, script: PartScript, layout: Layout) {
  const lines = readVoice("ozone", script.lines.map(({ hold: _h, sources: _s, ...l }) => ({ ...l, beat: layout.lines[l.id] })), `parts/${script.id}/voice.json`);
  if (process.env.OZONE_SCORE_ONLY) return lines;
  const voice = s.stem("voice", { lufs: -16.5, low: 70, high: 11000, hall: { seconds: 1.8, mix: 0.08, gap: 0.03 } });
  for (const l of lines) {
    const x = compress(l.sound, -27, 3.5), peak = x.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-9);
    limit(x, Float32Array.from(x), peak * 10 ** (-5 / 20));
    voice.add(x, l.at);
  }
  return lines;
}

/** Fails if the voice was re-recorded since layout.gen.ts was written. */
export function checkFresh(script: PartScript, layout: Layout, recorded: { id: string; seconds: number }[]) {
  const stale = recorded.filter((l) => Math.abs((layout.spoken[l.id] ?? -1) - l.seconds) > 0.02).map((l) => l.id);
  if (stale.length) throw new Error(`${script.id}: the voice changed since the layout (${stale.join(", ")}): run part.ts ${script.id} layout`);
}

export function compress(x: Float32Array, thresholdDb = -22, ratio = 3) {
  const out = new Float32Array(x.length), th = 10 ** (thresholdDb / 20);
  const att = Math.exp(-1 / (0.005 * SR)), rel = Math.exp(-1 / (0.12 * SR));
  let env = 0;
  for (let i = 0; i < x.length; i++) {
    const a = Math.abs(x[i]);
    env = a > env ? att * env + (1 - att) * a : rel * env + (1 - rel) * a;
    out[i] = x[i] * (env > th ? (th * (env / th) ** (1 / ratio)) / env : 1);
  }
  return out;
}

/** The typewriter: a real keystroke on each character of each typed quote (typed.ts), on its own stem, the impact on the
 *  frame the character appears. A 1970s–80s Smith-Corona electric (credit in post.md: TYPEWRITER_CREDIT). */
export async function typeQuotes(s: Session, quotes: Typed[], lufs = -27) {
  const tw = await loadTypewriter();
  const keys = s.stem("typewriter", { lufs, low: 80, high: 9000 });
  quotes.forEach((q, i) => typeOn(keys, tw, q.text, q.times, q.start, { seed: 11 + i, pan: 0.05 }));
}

/** Seconds a part's sound runs past its picture: its last chord rings under the next chapter's title, and join.ts mixes
 *  it there, so no chapter ends on silence and no score starts cold (the user, 2026-12-03: "the music are not
 *  transitioning smoothly"). music.wav is this much longer than the part's video; the render's <Audio> stops at the
 *  picture's end, the join plays all of it. */
export const RING = 3;
/** A part's session: the picture's length plus the ring. */
export const partSession = (L: Layout, seed: number) => new Session(L.seconds + RING, seed);
/** Master a part at the film's level: full until `fade` seconds before the picture ends, then fading out over the ring. */
export const finish = (s: Session, fade = 1.2) => s.master({ target: process.env.OZONE_SCORE_ONLY ? -20 : -18, fade: RING + fade });

/** Under a chapter title the score comes forward (the style guide: louder on chapter cards than under the voice): a
 *  cello and bass swell on the chapter's opening key, from the first frame to just after the title leaves, so the
 *  previous chapter's ring hands over to it. `key` is a note name without its octave ("D"): cellos in octave 2, the bass
 *  in octave 1 (above the 30 Hz cut). */
export const titleSwell = (strings: Stem, cellos: Instrument, contra: Instrument, intro: number, key: string) => {
  const len = intro + 1.6;
  strings.note(cellos, `${key}2`, 0.2, len, 0.32, { attack: 1.4, release: 2.4, swell: 0.35 });
  strings.note(contra, `${key}1`, 0.6, len - 0.4, 0.24, { attack: 1.8, release: 2.4 });
};

export const loadInstruments = () =>
  Promise.all([instrument("Keys/Upright Nr1", /_(pp|mf)_/), instrument("Strings/Cello Section/susvib"), instrument("Strings/Solo Contrabass/SusNV")]).then(([upright, cellos, contra]) => ({ upright, cellos, contra }));

/** The club's track (original, A minor): a real Roland TR-909 playing a house beat (recording by Sylvain87, CC BY 1.0,
 *  foley `tr909`), a real upright piano's stabs on the "and" of 2 and 4 and a plucked double bass on the offbeats (VSCO 2
 *  CE), played on the machine's own grid. The machine was measured: a kick every 0.446954 s (134.24 BPM, 2.7 ms rms) from 2.621 s into
 *  the recording (the track starts 5 ms before, keeping the attack), steady through its breaks. Piano stabs over a 909 is how house sounded in 1996. */
export const BEAT = 0.446954;
const FIRST = 2.616, BAR = 4 * BEAT, LOOP_BARS = 28;
/** Am7 – Fmaj7 – G6 – Em7, a bar each. */
const PROG: [string, string[]][] = [["A1", ["A3", "C4", "E4", "G4"]], ["F1", ["F3", "A3", "C4", "E4"]], ["G1", ["G3", "B3", "D4", "E4"]], ["E1", ["G3", "B3", "D4", "E4"]]];

export type Band = { upright: Instrument; pizz: Instrument; drums: [Float32Array, Float32Array] };
export const clubBand = async (): Promise<Band> => {
  const [upright, pizz] = await Promise.all([instrument("Keys/Upright Nr1", /_(pp|mf)_/), instrument("Strings/Solo Contrabass/Pizz")]);
  return { upright, pizz, drums: loadFoley("tr909") };
};

/** `seconds` of the track, starting on a downbeat; `seed` picks where in the machine's recording it starts and how the
 *  piano and bass are played. */
export function clubTrack(seconds: number, seed: number, band: Band): [Float32Array, Float32Array] {
  const n = Math.round(seconds * SR), L = new Float32Array(n), R = new Float32Array(n);
  const rnd = seeded(seed);
  // The drums: the recording from a bar the seed picks, looped over its first 28 bars with an exact period, each wrap
  // crossfaded (12 ms) from the recording's own continuation, so the beat never slips.
  const [dl, dr] = band.drums, s0 = Math.round(FIRST * SR), period = Math.round(LOOP_BARS * BAR * SR), xf = Math.round(0.012 * SR);
  const from = Math.round(((seed * 7) % LOOP_BARS) * BAR * SR), lead = Math.round(0.002 * SR);
  for (let i = 0; i < n; i++) {
    const pos = from + i, p = pos % period;
    let l = dl[s0 + p], r = dr[s0 + p];
    if (pos >= period && p < xf) {
      const k = p / xf;
      l = l * k + dl[s0 + period + p] * (1 - k);
      r = r * k + dr[s0 + period + p] * (1 - k);
    }
    const g = 0.8 * Math.min(1, i / lead);
    L[i] = l * g;
    R[i] = r * g;
  }
  const put = ([l, r]: [Float32Array, Float32Array], at: number, g: number, pan = 0) => {
    const gl = g * Math.cos(((pan + 1) * Math.PI) / 4) * Math.SQRT2, gr = g * Math.sin(((pan + 1) * Math.PI) / 4) * Math.SQRT2;
    const a = Math.round(at * SR);
    for (let i = Math.max(0, -a); i < l.length && a + i < n; i++) {
      L[a + i] += l[i] * gl;
      R[a + i] += r[i] * gr;
    }
  };
  const loose = () => (rnd() * 2 - 1) * 0.005;
  for (let bar = 0; bar * BAR < seconds; bar++) {
    const [root, notes] = PROG[bar % 4], t0 = bar * BAR;
    for (let b = 0; b < 4; b++) {
      const v = 0.62 + (rnd() - 0.5) * 0.16;
      put(band.pizz.play(noteNumber(root) + (b % 2 ? 12 : 0), BEAT * 0.45, v, { release: 0.08 }), t0 + b * BEAT + BEAT / 2 + loose(), 0.75);
    }
    for (const b of [1.5, 3.5]) {
      const v = 0.5 + (rnd() - 0.5) * 0.12, at = t0 + b * BEAT + loose();
      notes.forEach((nn, k) => put(band.upright.play(noteNumber(nn), BEAT * 0.5, v, { release: 0.12 }), at + k * 0.004, 0.34, -0.15 + k * 0.1));
    }
  }
  for (let i = 0; i < n; i++) {
    L[i] = Math.max(-1, Math.min(1, L[i]));
    R[i] = Math.max(-1, Math.min(1, R[i]));
  }
  return [L, R];
}

/** As heard through the club's walls from the street. */
export const throughWalls = (x: Float32Array) => svf(svf(x, 300, 0.8, "low"), 300, 0.7, "low");

/** The power failing: the last `seconds` before `at` slow to a stop, as a turntable does when its motor dies. */
export function powerDown(x: Float32Array, at: number, seconds: number) {
  const a = Math.round((at - seconds) * SR), n = Math.round(seconds * SR), src = x.slice(a, a + n);
  let pos = 0;
  for (let i = 0; i < n; i++) {
    const k = i / n, rate = (1 - k) ** 1.6;
    const j = Math.floor(pos), f = pos - j;
    x[a + i] = ((src[j] ?? 0) * (1 - f) + (src[j + 1] ?? 0) * f) * (1 - k * 0.3);
    pos += rate;
  }
  x.fill(0, a + n);
}

/** Fades in place: `rise` seconds in at the start, `fall` seconds out at the end. */
export function fades(x: Float32Array, rise: number, fall: number) {
  const a = Math.round(rise * SR), b = Math.round(fall * SR);
  for (let i = 0; i < x.length; i++) x[i] *= Math.min(1, a ? i / a : 1, b ? (x.length - i) / b : 1);
}

/** A slice of a real recording `seconds` long, starting where `seed` says, looped (crossfaded) if it runs out. */
function bed(id: FoleyId, seconds: number, seed: number): [Float32Array, Float32Array] {
  const [l, r] = loadFoley(id), len = l.length / SR, n = Math.round(seconds * SR);
  const start = Math.round(((seed * 0.6180339) % 1) * Math.max(0, len - seconds - 1) * SR);
  const part: [Float32Array, Float32Array] = [l.slice(start), r.slice(start)];
  return part[0].length >= n ? [part[0].slice(0, n), part[1].slice(0, n)] : loopTo(part, seconds, 0.8);
}

/** The street at night: a real night soundscape (Cebu Provincial Capitol, Lady01v, CC BY-SA 4.0), kept as a distant wash. */
export function street(seconds: number, seed: number): [Float32Array, Float32Array] {
  const [l, r] = bed("night", seconds, seed);
  return [svf(l, 5000, 0.7, "low"), svf(r, 5000, 0.7, "low")];
}

/** Beds of real recordings, `seconds` long: a fire's crackle (a campfire), the fire's roar (a forge), and the demolition
 *  (an excavator on gravel over a crushing plant). */
export const fireBed = (seconds: number, seed: number) => bed("campfire", seconds, seed);
export const roarBed = (seconds: number, seed: number) => bed("forge", seconds, seed);
export function demolition(seconds: number, seed: number): [Float32Array, Float32Array] {
  const [a, b] = bed("excavator", seconds, seed), [c, d] = bed("crusher", seconds, seed + 1);
  return [Float32Array.from(a, (v, i) => v * 0.8 + c[i] * 0.5), Float32Array.from(b, (v, i) => v * 0.8 + d[i] * 0.5)];
}

/** Single real hits, cut once: rubber stamps, heartbeats (lub and dub kept together), sparks, mechanical clicks (the
 *  typewriter's clutch), a wooden tick (a marimba bar, damped), concert bass drum booms, a crash, cymbal swells, a snare
 *  roll, low timpani. */
export type Hits = {
  stamps: Float32Array[];
  beats: Float32Array[];
  sparks: Float32Array[];
  clicks: Float32Array[];
  tick: Float32Array;
  booms: Float32Array[];
  impacts: Float32Array[];
  crash: [Float32Array, Float32Array];
  swellLong: [Float32Array, Float32Array];
  swellShort: [Float32Array, Float32Array];
  roll: [Float32Array, Float32Array];
  timpani: [Float32Array, Float32Array][];
  timpaniRoll: [Float32Array, Float32Array];
};
let hits: Promise<Hits> | undefined;
export const loadHits = () =>
  (hits ??= (async () => {
    const tw = await loadTypewriter(), marimba = await instrument("Percussion/Marimba");
    const clicks = tw.keys.map((k) => {
      const c = k.slice(0, Math.round(0.05 * SR));
      fades(c, 0.001, 0.012);
      return c;
    });
    const [tick] = marimba.play(noteNumber("C6"), 0.05, 0.55, { release: 0.03 });
    return {
      stamps: cutHits(mono(loadFoley("stamp")), { threshold: 0.3, minGap: 0.25, tail: 0.45 }),
      beats: cutHits(mono(loadFoley("heartbeat")), { threshold: 0.35, minGap: 0.4, tail: 0.7 }),
      sparks: cutHits(mono(loadFoley("sparklers")), { threshold: 0.45, minGap: 0.04, tail: 0.12 }),
      clicks,
      tick: svf(tick, 700, 0.7, "high"),
      booms: [mono(loadFoley("bassDrum5a")), mono(loadFoley("bassDrum5b"))],
      impacts: [mono(loadFoley("bassDrum7a")), mono(loadFoley("bassDrum7b"))],
      crash: loadFoley("crash"),
      swellLong: loadFoley("swellLong"),
      swellShort: loadFoley("swellMedium"),
      roll: loadFoley("snareRoll"),
      timpani: [loadFoley("timpaniA"), loadFoley("timpaniB")],
      timpaniRoll: loadFoley("timpaniRoll"),
    };
  })());

/** The build-up of a real cymbal swell, cut so its peak lands at the end: place it at `peak - seconds`. */
export function swellInto(sw: [Float32Array, Float32Array], seconds: number): [Float32Array, Float32Array] {
  const [l, r] = sw;
  let peak = 0;
  for (let i = 0; i < l.length; i++) if (Math.abs(l[i]) > Math.abs(l[peak])) peak = i;
  const a = Math.max(0, peak - Math.round(seconds * SR));
  const out: [Float32Array, Float32Array] = [l.slice(a, peak), r.slice(a, peak)];
  fades(out[0], Math.min(0.5, seconds / 3), 0);
  fades(out[1], Math.min(0.5, seconds / 3), 0);
  return out;
}

/** Footsteps on concrete: Kenney's "Impact Sounds" (CC0, assets/sfx, its licence beside them), five takes. */
async function loadSteps(): Promise<Float32Array[]> {
  const cache = join(ROOT, ".state", "samples", "steps");
  mkdirSync(cache, { recursive: true });
  const out: Float32Array[] = [];
  for (let i = 0; i < 5; i++) {
    const src = join(ROOT, "apps", "ozone", "assets", "sfx", `footstep_concrete_00${i}.ogg`), wav = join(cache, `concrete-${i}-${SR}.wav`);
    if (!existsSync(wav)) await ffmpeg(["-i", src, "-ac", "1", "-ar", String(SR), "-c:a", "pcm_f32le", wav]);
    out.push(parseWav(readFileSync(wav)).channels[0]);
  }
  return out;
}

/** A sound played `rate` times faster (a little higher and shorter): no two footfalls quite the same. */
function varied(x: Float32Array, rate: number) {
  const n = Math.floor(x.length / rate), y = new Float32Array(n);
  for (let i = 0; i < n; i++) { const p = i * rate, j = Math.floor(p), f = p - j; y[i] = x[j] * (1 - f) + (x[j + 1] ?? 0) * f; }
  return y;
}

/** A piece of a recording from `at` seconds, `seconds` long, faded in and out. */
function piece([l, r]: [Float32Array, Float32Array], at: number, seconds: number, fade = 0.12): [Float32Array, Float32Array] {
  const a = Math.round(at * SR), n = Math.min(Math.round(seconds * SR), l.length - a), f = Math.round(fade * SR);
  const g = (i: number) => Math.min(1, i / f, (n - 1 - i) / f);
  return [Float32Array.from({ length: n }, (_, i) => l[a + i] * g(i)), Float32Array.from({ length: n }, (_, i) => r[a + i] * g(i))];
}

/** What the camera hears of people (recon/hear.ts) into a stem: each footfall a take of concrete steps, a little
 *  faster or slower and louder or softer; one laugh at a time from the two who laugh (every head thrown back would be
 *  laughing without a break: at most one every `laughGap` seconds, the rest silent chuckles); the lighter's strike on
 *  the drag that lights the cigarette. Real recordings only: laughter (Ch0cchi, CC BY 3.0), the lighter (stephan, PD). */
export async function peopleFoley(stem: Stem, heard: Heard[], o: { laughGap?: number; seed?: number } = {}) {
  await fetchFoley(["laughter", "lighter"]);
  const steps = await loadSteps(), laughs = loadFoley("laughter"), lighter = loadFoley("lighter");
  const strike = cutHits(mono(lighter), { threshold: 0.3, tail: 0.6 })[0];
  const rnd = seeded(o.seed ?? 77), gap = o.laughGap ?? 6;
  const laughLen = laughs[0].length / SR;
  let lastLaugh = -Infinity, lastWho = -1;
  for (const h of heard) {
    if (h.kind === "step") {
      const take = steps[Math.floor(rnd() * steps.length)];
      stem.add(varied(take, 0.92 + rnd() * 0.16), h.t - 0.005, h.gain * (0.75 + rnd() * 0.35), h.pan);
    } else if (h.kind === "laugh") {
      if (h.t - lastLaugh < gap || h.who === lastWho || h.gain < 0.1) continue;
      stem.add(piece(laughs, rnd() * Math.max(0, laughLen - 1.8), 1.6), h.t - 0.1, h.gain * 0.9, h.pan);
      lastLaugh = h.t; lastWho = h.who;
    } else if (h.kind === "light" && strike) {
      stem.add(strike, h.t - 0.01, Math.max(0.35, h.gain), h.pan);
    }
  }
}
