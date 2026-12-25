// The whole sound track, all recordings, nothing synthesized: the narrator; "Tennessee Hayride" by Jason Shaw
// (Audionautix, CC BY 4.0), a played string band; a real rooster and hens, motorcycles, party horns, fireworks, cans crushed,
// steel, an alarm clock, a man snoring (sources in post.md). The band stops dead at the gags.
//   npx tsx apps/moto-muffler/sound.ts [gain dB]  → out/mix.wav
import { execFileSync } from "node:child_process";
import ff from "ffmpeg-static";
import { AT, CUTS, SECONDS, VOICE } from "./cues";

const A = "apps/moto-muffler/", S = A + "assets/sound/";
type Bit = { src: string; at: number; from: number; to: number; db: number; fx?: string; in?: number; out?: number };
const ride = "0603.mp3", rev = "0281.mp3", loud = "0884.mp3", hens = "hen2.ogg", hen = "hen.ogg", band = "TennesseeHayride.mp3", horn = "1554.mp3", horn2 = "1556.mp3", clang = "1776.mp3", cans = "0118.mp3", muffled = "lowpass=f=700,";
const sfx: Bit[] = [
  { src: horn, at: AT.blasts[0], from: 0, to: 0.9, db: -11 }, { src: horn, at: AT.blasts[1], from: 0, to: 0.9, db: -12 },
  { src: horn2, at: AT.blasts[2], from: 0, to: 1.5, db: -4 },
  { src: hens, at: AT.launch + 0.2, from: 0, to: 1.5, db: -13, in: 0.03, out: 0.3 },
  { src: rev, at: CUTS.pulse, from: 8.8, to: 12.6, db: -24, fx: muffled, in: 0.1, out: 0.3 },
  { src: clang, at: AT.pop, from: 0, to: 0.7, db: -9, out: 0.3 }, // the muffler flies off
  { src: loud, at: AT.pop + 0.06, from: 31.6, to: 35.6, db: -2, in: 0.02, out: 0.9 }, // and it goes by at night
  { src: ride, at: CUTS.daw, from: 1.2, to: 5.7, db: -18, in: 0.15, out: 0.3 },
  { src: loud, at: CUTS.incar, from: 31.3, to: 34.3, db: -9, fx: "lowpass=f=320,", in: 0.6, out: 0.8 }, // from inside the car
  { src: ride, at: CUTS.ikaw, from: 1.4, to: 5.0, db: -13, in: 0.1, out: 0.2 },
  { src: "2657.mp3", at: AT.ring, from: 0.2, to: 1.15, db: -1, in: 0.01, out: 0.08 },
  { src: hen, at: CUTS.lto + 1.3, from: 0.2, to: 0.95, db: -14 },
  { src: clang, at: AT.off, from: 0, to: 0.7, db: -10, out: 0.3 },
  { src: loud, at: AT.off + 0.06, from: 31.6, to: 33.6, db: -5, in: 0.02, out: 0.4 },
  ...[64.0, 64.6, 65.2, 65.8, 66.4].map((at, i): Bit => ({ src: cans, at, from: [0.55, 2.6, 5.3][i % 3], to: [1.0, 3.1, 5.9][i % 3], db: [-4, 2, 3][i % 3], out: 0.1 })),
  { src: "0144.mp3", at: CUTS.tuyo, from: 3, to: 4.88, db: 4, in: 0.03, out: 0.05 },
  { src: rev, at: AT.revs[0], from: 6.7, to: 9.4, db: -12, in: 0.03, out: 0.2 },
  { src: "0144.mp3", at: 73.4, from: 1, to: 3.65, db: -2, in: 0.4, out: 0.1 },
  { src: "0831.mp3", at: CUTS.alt, from: 34, to: 39.4, db: 6, in: 0.1, out: 0.3 },
  { src: horn, at: AT.toot[0], from: 0, to: 1.0, db: -9 }, { src: horn2, at: AT.toot[1], from: 0, to: 1.4, db: -9 },
  { src: "0170.mp3", at: CUTS.bed + 0.1, from: 4.0, to: 8.0, db: -4, in: 0.05, out: 0.1 }, // asleep at last
  { src: "rooster.ogg", at: AT.crow - 0.05, from: 2.72, to: 4.7, db: -9, in: 0.03, out: 0.35 },
];
const play = (a: number, b: number, db = -11): Bit => ({ src: band, at: a, from: a + 0.05, to: b + 0.05, db, in: 0.006, out: 0.02 });
const music: Bit[] = [ // it plays on underneath, and drops out at the gags
  play(0, AT.launch, -10), play(CUTS.pulse, AT.pop), play(CUTS.daw, AT.ikaw - 0.1), play(CUTS.timer, AT.ring), play(CUTS.lto, AT.off), play(CUTS.fine, CUTS.tuyo), play(CUTS.rev, CUTS.hot + 0.3), play(CUTS.alt, CUTS.bed - 0.02, -10),
];

const inputs: string[] = [], chains: string[] = [];
const place = (x: Bit, i: number) => {
  inputs.push("-i", S + x.src); const d = x.to - x.from;
  chains.push(`[${i}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=${x.from}:${x.to},asetpts=PTS-STARTPTS,${x.fx ?? ""}afade=t=in:d=${x.in ?? 0.004},afade=t=out:st=${(d - (x.out ?? 0.05)).toFixed(3)}:d=${x.out ?? 0.05},volume=${x.db}dB,adelay=${Math.round(x.at * 1000)}:all=1[s${i}]`);
  return `[s${i}]`;
};
const all = [...sfx, ...music], tags = all.map(place), n = all.length;
VOICE.forEach((v, k) => { inputs.push("-i", A + v.file); chains.push(`[${n + k}:a]aresample=48000,aformat=channel_layouts=stereo,adelay=${Math.round(v.voiceAt * 1000)}:all=1[v${k}]`); });
const sum = (t: string[], out: string) => `${t.join("")}amix=inputs=${t.length}:normalize=0:duration=longest,apad=whole_dur=${SECONDS}[${out}]`;
chains.push(sum(tags.slice(0, sfx.length), "fx"), sum(tags.slice(sfx.length), "band"), sum(VOICE.map((_, k) => `[v${k}]`), "voice"));
// The band leans back a little while he speaks; the last mix goes to −14 LUFS with a true-peak ceiling.
chains.push("[voice]loudnorm=I=-16:TP=-3:LRA=9,aresample=48000,asplit=2[vo][vk]", "[band][vk]sidechaincompress=threshold=0.03:ratio=2.5:attack=60:release=450[bd]");
chains.push(`[vo][bd][fx]amix=inputs=3:normalize=0,atrim=0:${SECONDS},volume=${process.argv[2] ?? 2.2}dB,aresample=192000,alimiter=limit=0.8:level=0:attack=3:release=80,aresample=48000[out]`);
execFileSync(ff as unknown as string, ["-y", "-loglevel", "error", ...inputs, "-filter_complex", chains.join(";"), "-map", "[out]", "-c:a", "pcm_s16le", `${A}out/mix.wav`], { stdio: "inherit" });
console.log(`wrote ${A}out/mix.wav, ${SECONDS} s`);
