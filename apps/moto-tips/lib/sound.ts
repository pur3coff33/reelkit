// The sound of a film, all recordings, nothing synthesized: the narrator, a played band that stops dead at the gags, and real
// effects (each film's sound.ts says which, where; sources in its post.md). → out/<film>/mix.wav
//   npx tsx apps/moto-tips/lib/sound.ts <film> [gain dB] [seconds]
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import ff from "ffmpeg-static";

/** A stretch (`from`–`to`) of a recording placed at `at` seconds. */
export type Bit = { src: string; at: number; from: number; to: number; db: number; /** instead of db: how loud its loudest tenth of a second should be, dBFS (the narrator speaks at about -12) */ lv?: number; fx?: string; in?: number; out?: number };
const APP = process.env.APP ?? "apps/moto-tips"; // APP=apps/moto-mini-documentaries for a film of another app
export const TIPS = "apps/moto-tips/assets/sound/", GAS = "apps/moto-gas/assets/sound/", BELT = "apps/moto-belt/assets/sound/";
/** A stretch of one of this folder's recordings, set to a loudness. */
export const f = (n: string, at: number, from: number, to: number, lv: number, o: Partial<Bit> = {}): Bit => ({ src: n.includes("/") ? n : `${TIPS}${n}.mp3`, at, from, to, db: 0, lv, ...o, ...(FLIPPED.test(n) ? { fx: `aformat=channel_layouts=stereo,pan=stereo|c0=c0|c1=-1*c1,${o.fx ?? ""}` } : {}) });
/** Tracks whose right channel is the left upside down: on a phone's one speaker they vanish. Their right channel is turned back over. */
const FLIPPED = /HappyUkulele/;
export const muffled = "lowpass=f=700,", inside = "lowpass=f=1100,";
/** A dull thump: one knock on a door, darkened and dropped in pitch. */
export const thud = (at: number, db = -4, deep = 0.7): Bit => ({ src: GAS + "knock2.ogg", at, from: 0.212, to: 0.42, db, fx: `asetrate=${Math.round(44100 * deep)},aresample=48000,lowpass=f=900,`, out: 0.08 });

/** The gain that brings a stretch's loudest 100 ms to `lv`. */
function gainFor(x: Bit) {
  const pcm = execFileSync(ff as unknown as string, ["-loglevel", "error", "-ss", String(x.from), "-t", String(x.to - x.from), "-i", x.src, "-af", `aresample=44100,${x.fx ?? ""}aresample=16000`, "-ac", "2", "-f", "f32le", "-"], { maxBuffer: 1 << 28 }), lr = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.length >> 2), a = new Float32Array(lr.length >> 1); for (let i = 0; i < a.length; i++) a[i] = Math.sqrt((lr[2 * i] ** 2 + lr[2 * i + 1] ** 2) / 2); // both sides' power, not their sum: a wide track cancels in mono and came out far too loud
  let top = 0; for (let i = 0; i < a.length; i += 400) { let s = 0, n = 0; for (let k = i; k < Math.min(a.length, i + 1600); k++) { s += a[k] * a[k]; n++; } top = Math.max(top, s / Math.max(1, n, 800)); }
  const now = 10 * Math.log10(top + 1e-12), g = x.lv! - now; if (now < -50 || g > 34) console.warn(`quiet: ${x.src} ${x.from}-${x.to} at ${x.at.toFixed(2)} (${now.toFixed(1)} dB)`); return Math.min(34, g);
}
async function main() {
  const [id, gain = "1.5", stop] = process.argv.slice(2), { sfx, music } = (await import(`../../../${APP}/films/${id}/sound`)) as { sfx: Bit[]; music: Bit[] }, { VOICE, SECONDS } = (await import(`../../../${APP}/films/${id}/timing.gen`)) as { VOICE: { file: string; from: number }[]; SECONDS: number }, S = Number(stop ?? SECONDS);
  const inputs: string[] = [], chains: string[] = [], keep = (b: Bit) => b.at < S;
  const place = (x: Bit, i: number) => {
    const slow = x.fx?.includes("asetrate") ? 44100 / Number(/asetrate=(\d+)/.exec(x.fx)![1]) : 1, d = (x.to - x.from) * slow; inputs.push("-i", x.src);
    chains.push(`[${i}:a]aresample=${slow === 1 ? 48000 : 44100},aformat=channel_layouts=stereo,atrim=${x.from}:${x.to},asetpts=PTS-STARTPTS,${x.fx ?? ""}afade=t=in:d=${x.in ?? 0.004},afade=t=out:st=${Math.max(0, d - (x.out ?? 0.05)).toFixed(3)}:d=${x.out ?? 0.05},volume=${(x.lv === undefined ? x.db : gainFor(x)).toFixed(2)}dB,adelay=${Math.round(x.at * 1000)}:all=1[s${i}]`); return `[s${i}]`;
  };
  const fx = sfx.filter(keep), band = music.filter(keep), said = VOICE.filter((v) => v.from < S), tags = [...fx, ...band].map(place), n = tags.length;
  said.forEach((v, k) => { inputs.push("-i", `${APP}/${v.file}`); chains.push(`[${n + k}:a]aresample=48000,aformat=channel_layouts=stereo,adelay=${Math.round(v.from * 1000)}:all=1[v${k}]`); });
  if (!said.length) chains.push(`anullsrc=r=48000:cl=stereo:d=${S}[v0]`); // a draft, before the voice is paid for
  const sum = (t: string[], out: string) => `${t.join("")}amix=inputs=${t.length}:normalize=0:duration=longest,apad=whole_dur=${S}[${out}]`;
  chains.push(sum(tags.slice(0, fx.length), "fx"), sum(tags.slice(fx.length), "band"), sum(said.length ? said.map((_, k) => `[v${k}]`) : ["[v0]"], "voice"));
  // The band leans back a little while the narrator speaks, the effects lean back more; then −14 LUFS with a true-peak ceiling.
  chains.push("[voice]loudnorm=I=-16:TP=-3:LRA=9,aresample=48000,asplit=3[vo][vk][vf]", "[band][vk]sidechaincompress=threshold=0.03:ratio=2.5:attack=60:release=450[bd]", "[fx][vf]sidechaincompress=threshold=0.035:ratio=4:attack=25:release=220[fd]");
  // ONLY=voice or ONLY=rest writes that half alone (mix-voice.wav, mix-rest.wav), to compare their levels.
  const only = process.env.ONLY; chains.push(`[vo]volume=${only === "rest" ? 0 : 1}[a]`, `[bd]volume=${only === "voice" ? 0 : 1}[b]`, `[fd]volume=${only === "voice" ? 0 : 1}[c]`);
  chains.push(`[a][b][c]amix=inputs=3:normalize=0,atrim=0:${S},${stop ? `afade=t=out:st=${S - 0.35}:d=0.35,` : ""}volume=${gain}dB,aresample=192000,alimiter=limit=0.8:level=0:attack=3:release=80,aresample=48000[out]`);
  const out = `${APP}/out/${id}/mix${only ? `-${only}` : ""}.wav`, graph = `${out}.txt`; writeFileSync(graph, chains.join(";\n")); // in a file: Windows stops a command line at 32,767 characters
  execFileSync(ff as unknown as string, ["-y", "-loglevel", "error", ...inputs, "-filter_complex_script", graph, "-map", "[out]", "-c:a", "pcm_s16le", out], { stdio: "inherit" }); console.log(`wrote ${out}, ${S} s`);
}
if (process.argv[1]?.replace(/\\/g, "/").endsWith("lib/sound.ts")) main().catch((e) => { console.error(e); process.exit(1); });
