// A real electric typewriter for quotes typed on screen. The recording is "Smith-Corona Prestige Auto 12 typing" by
// lonemonk (CC BY 3.0, Wikimedia Commons: put TYPEWRITER_CREDIT in the film's post notes). It's fetched once into
// .state/samples/typewriter and cut into single keystrokes. Each keystroke keeps the motor clutch's click, about 30 ms
// before the type hits the platen, so it sounds like a key going down and not just a tick.
//
// typeOn() strikes one keystroke on each character's time from doc/typist.ts (the same times the picture types on),
// with the impact on the time; spaces are a duller, lighter hit, as an electric typewriter's spacebar moves the carriage
// without striking a type.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ffmpeg } from "../ffmpeg";
import { ROOT } from "../paths";
import { parseWav } from "./sampler";
import { seeded } from "./studio";
import { SR, svf } from "./synth";

const SOURCE = "https://upload.wikimedia.org/wikipedia/commons/d/d7/Smith-Corona_Prestige_Auto_12_typing.ogg";
export const TYPEWRITER_CREDIT = "Typewriter sound: “Smith-Corona Prestige Auto 12 typing” by lonemonk, CC BY 3.0, via Wikimedia Commons";
const CACHE = join(ROOT, ".state", "samples", "typewriter");

/** Seconds kept before each impact (the clutch click) and after it. */
const LEAD = 0.06, TAIL = 0.17;

export type Typewriter = { keys: Float32Array[]; spaces: Float32Array[]; lead: number };

/** Finds the clean keystrokes in a recording: loud impacts with no other impact close on either side. */
export function cutKeystrokes(x: Float32Array, rate: number): Float32Array[] {
  const hop = Math.round(rate * 0.001);
  const env = new Float32Array(Math.floor(x.length / hop));
  for (let f = 0; f < env.length; f++) for (let j = 0; j < hop; j++) env[f] = Math.max(env[f], Math.abs(x[f * hop + j]));
  const loudest = env.reduce((m, v) => Math.max(m, v), 0);
  // Impacts: the envelope's local peaks within 12 dB of the loudest (the clutch clicks sit 15–25 dB under them).
  const impacts: number[] = [];
  for (let f = 1; f < env.length - 1; f++) {
    if (env[f] < loudest * 0.25 || env[f] < env[f - 1] || env[f] < env[f + 1]) continue;
    if (impacts.length && f - impacts[impacts.length - 1] < 40) {
      if (env[f] > env[impacts[impacts.length - 1]]) impacts[impacts.length - 1] = f;
      continue;
    }
    impacts.push(f);
  }
  const lead = Math.round(LEAD * rate), tail = Math.round(TAIL * rate), fadeOut = Math.round(0.04 * rate), fadeIn = Math.round(0.003 * rate);
  const keys: Float32Array[] = [];
  impacts.forEach((f, i) => {
    const before = i ? f - impacts[i - 1] : Infinity, after = i < impacts.length - 1 ? impacts[i + 1] - f : Infinity;
    if (before < 150 || after < 230) return;
    // The impact's first sample over half its peak, so every keystroke lines up on the same point.
    let at = f * hop;
    const p = env[f];
    for (let s = Math.max(0, f * hop - 4 * hop); s <= f * hop + hop; s++) if (Math.abs(x[s]) >= p * 0.5) { at = s; break; }
    if (at - lead < 0 || at + tail > x.length) return;
    const k = x.slice(at - lead, at + tail);
    for (let s = 0; s < fadeIn; s++) k[s] *= s / fadeIn;
    for (let s = 0; s < fadeOut; s++) k[k.length - 1 - s] *= (s / fadeOut) ** 2;
    const clean = svf(k, 90, 0.7, "high");
    const peak = clean.reduce((m, v) => Math.max(m, Math.abs(v)), 0) || 1;
    for (let s = 0; s < clean.length; s++) clean[s] *= 0.5 / peak;
    keys.push(clean);
  });
  return keys;
}

/** The keystrokes, fetched and cut on first use. */
export async function loadTypewriter(): Promise<Typewriter> {
  mkdirSync(CACHE, { recursive: true });
  const ogg = join(CACHE, "smith-corona-prestige-auto-12.ogg"), wav = join(CACHE, `smith-corona-prestige-auto-12-${SR}.wav`);
  if (!existsSync(wav)) {
    if (!existsSync(ogg)) {
      const res = await fetch(SOURCE, { headers: { "User-Agent": "reelkit" } });
      if (!res.ok) throw new Error(`could not fetch the typewriter recording: HTTP ${res.status}`);
      if ((res.headers.get("content-type") ?? "").includes("html")) throw new Error("the typewriter recording came back as a web page");
      writeFileSync(ogg, Buffer.from(await res.arrayBuffer()));
    }
    await ffmpeg(["-i", ogg, "-ac", "1", "-ar", String(SR), "-c:a", "pcm_f32le", wav]);
  }
  const keys = cutKeystrokes(parseWav(readFileSync(wav)).channels[0], SR);
  if (keys.length < 12) throw new Error(`only ${keys.length} clean keystrokes found in the typewriter recording`);
  const spaces = keys.map((k) => svf(k, 1500, 0.6, "low"));
  return { keys, spaces, lead: LEAD };
}

type Track = { add(sound: Float32Array, at: number, gain?: number, pan?: number): void };

/** One keystroke on each character of `text`, `times` from typist() counted from `start` (seconds into the track). */
export function typeOn(track: Track, tw: Typewriter, text: string, times: number[], start: number, o: { gain?: number; pan?: number; seed?: number } = {}) {
  if (times.length !== text.length) throw new Error(`typeOn: ${times.length} times for ${text.length} characters`);
  const rnd = seeded(o.seed ?? 1);
  let last = -1;
  for (let i = 0; i < text.length; i++) {
    let k = Math.floor(rnd() * tw.keys.length);
    if (k === last) k = (k + 1) % tw.keys.length;
    last = k;
    const space = text[i] === " ";
    const gain = (o.gain ?? 1) * (space ? 0.5 : 1) * (0.84 + rnd() * 0.32);
    track.add(space ? tw.spaces[k] : tw.keys[k], start + times[i] - tw.lead, gain, (o.pan ?? 0) + (rnd() - 0.5) * 0.12);
  }
}
