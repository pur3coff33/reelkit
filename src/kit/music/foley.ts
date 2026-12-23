// Real recordings for sound effects (foley-sources.ts lists them, with licences): fetched once into .state/samples/foley,
// converted to 48 kHz stereo, then cut into single hits (cutHits) or stretched into beds (loopTo). Credit the CC BY ones
// with foleyCredits() in the film's post notes.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ffmpeg } from "../ffmpeg";
import { ROOT } from "../paths";
import { FOLEY_SOURCES, type FoleyId } from "./foley-sources";
import { parseWav } from "./sampler";
import { SR } from "./synth";

const CACHE = join(ROOT, ".state", "samples", "foley");
const raw = (id: FoleyId) => join(CACHE, `${id}.${FOLEY_SOURCES[id].title.split(".").pop()}`);
const wav = (id: FoleyId) => join(CACHE, `${id}-${SR}.wav`);

/** Downloads (once) and converts the recordings to 48 kHz stereo float WAVs. */
export async function fetchFoley(ids: FoleyId[] = Object.keys(FOLEY_SOURCES) as FoleyId[]) {
  mkdirSync(CACHE, { recursive: true });
  for (const id of ids) {
    if (existsSync(wav(id))) continue;
    if (!existsSync(raw(id))) {
      let res = await fetch(FOLEY_SOURCES[id].url, { headers: { "User-Agent": "reelkit (local film tooling)" } });
      // Wikimedia answers bursts with 429: wait as long as it asks (or 30 s, doubling) and try again, up to 5 times.
      for (let tries = 0; res.status === 429 && tries < 5; tries++) {
        const wait = Number(res.headers.get("retry-after")) || 30 * 2 ** tries;
        console.log(`foley ${id}: rate-limited, waiting ${wait} s`);
        await new Promise((ok) => setTimeout(ok, wait * 1000));
        res = await fetch(FOLEY_SOURCES[id].url, { headers: { "User-Agent": "reelkit (local film tooling)" } });
      }
      if (!res.ok) throw new Error(`foley ${id}: HTTP ${res.status} for ${FOLEY_SOURCES[id].url}`);
      if ((res.headers.get("content-type") ?? "").includes("html")) throw new Error(`foley ${id}: got a web page, not audio`);
      writeFileSync(raw(id), Buffer.from(await res.arrayBuffer()));
      await new Promise((ok) => setTimeout(ok, 1500));
    }
    await ffmpeg(["-i", raw(id), "-ac", "2", "-ar", String(SR), "-c:a", "pcm_f32le", wav(id)]);
  }
}

/** A recording as [left, right] at 48 kHz. Run fetchFoley first. */
export function loadFoley(id: FoleyId): [Float32Array, Float32Array] {
  if (!existsSync(wav(id))) throw new Error(`foley ${id} isn't fetched yet: run fetchFoley(["${id}"])`);
  const ch = parseWav(readFileSync(wav(id))).channels;
  return [ch[0], ch[1] ?? ch[0]];
}

/** Mono mix of a recording. */
export const mono = ([l, r]: [Float32Array, Float32Array]) => Float32Array.from(l, (v, i) => (v + r[i]) / 2);

/** The single hits in a recording: onsets well above the quiet between them, each piece starting `lead` seconds before
 *  its onset and running to the next onset (or `tail` seconds), faded at both ends. */
export function cutHits(x: Float32Array, o: { threshold?: number; minGap?: number; lead?: number; tail?: number } = {}): Float32Array[] {
  const threshold = o.threshold ?? 0.2, minGap = o.minGap ?? 0.08, lead = o.lead ?? 0.002, tail = o.tail ?? 1.5;
  const hop = Math.round(SR * 0.001), frames = Math.floor(x.length / hop);
  const env = new Float32Array(frames);
  for (let f = 0; f < frames; f++) for (let j = 0; j < hop; j++) env[f] = Math.max(env[f], Math.abs(x[f * hop + j]));
  const loudest = env.reduce((m, v) => Math.max(m, v), 0) || 1;
  const onsets: number[] = [];
  let quiet = true;
  for (let f = 0; f < frames; f++) {
    const v = env[f] / loudest;
    if (quiet && v >= threshold && (!onsets.length || f - onsets[onsets.length - 1] >= minGap * 1000)) {
      let s = f * hop;
      while (s > (f - 1) * hop && s > 0 && Math.abs(x[s - 1]) >= env[f] * 0.05) s--;
      onsets.push(f);
      quiet = false;
      onsets[onsets.length - 1] = s / hop;
    } else if (v < threshold * 0.3) quiet = true;
  }
  const fadeIn = Math.round(SR * 0.0015), fadeOut = Math.round(SR * 0.02);
  return onsets.map((f, i) => {
    const start = Math.max(0, Math.round(f * hop - lead * SR));
    const end = Math.min(x.length, i < onsets.length - 1 ? Math.round(onsets[i + 1] * hop - lead * SR) : start + Math.round(tail * SR), start + Math.round(tail * SR));
    const piece = x.slice(start, end);
    for (let s = 0; s < Math.min(fadeIn, piece.length); s++) piece[s] *= s / fadeIn;
    for (let s = 0; s < Math.min(fadeOut, piece.length); s++) piece[piece.length - 1 - s] *= s / fadeOut;
    return piece;
  });
}

/** A recording stretched to `seconds` by looping it, each join crossfaded over `fade` seconds (equal power). */
export function loopTo([l, r]: [Float32Array, Float32Array], seconds: number, fade = 0.5): [Float32Array, Float32Array] {
  const n = Math.round(seconds * SR), f = Math.min(Math.round(fade * SR), Math.floor(l.length / 3));
  const step = l.length - f, L = new Float32Array(n), R = new Float32Array(n);
  for (let start = 0; start < n; start += step) {
    for (let i = 0; i < l.length && start + i < n; i++) {
      const a = start > 0 && i < f ? Math.sin((Math.PI / 2) * (i / f)) : 1;
      const b = i >= step && start + l.length < n ? Math.cos((Math.PI / 2) * ((i - step) / f)) : 1;
      L[start + i] += l[i] * a * b;
      R[start + i] += r[i] * a * b;
    }
  }
  return [L, R];
}

/** One credit line per recording that needs attribution (CC BY / CC BY-SA), for the post notes. */
export function foleyCredits(ids: FoleyId[]): string[] {
  return [...new Set(ids)]
    .map((id) => FOLEY_SOURCES[id])
    .filter((s) => s.licence.startsWith("CC BY"))
    .map((s) => `“${s.title}” by ${s.credit}, ${s.licence}`);
}
