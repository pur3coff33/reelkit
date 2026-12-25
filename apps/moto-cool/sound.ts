// The whole sound track, all recordings, nothing synthesized: the narrator; "Chasin' It" by Jason Shaw
// (Audionautix, CC BY 4.0), a played string band; a real rooster and hens, a motorcycle, steak frying, water boiling, a pressure cooker
// (sources in post.md). The band stops dead at the gags: the motorcycle melting, the frying pan, the radiator cap, the egg.
//   npx tsx apps/moto-cool/sound.ts [gain dB]  → out/mix.wav
import { execFileSync } from "node:child_process";
import ff from "ffmpeg-static";
import { AT, CUTS, SECONDS, VOICE } from "./cues";

const A = "apps/moto-cool/", S = A + "assets/sound/";
type Bit = { src: string; at: number; from: number; to: number; db: number; fx?: string; in?: number; out?: number };
const ride = "0603.mp3", rev = "0281.mp3", hens = "hen2.ogg", hen = "hen.ogg", band = "ChasinIt.mp3", sizzle = "0144.mp3", boil = "0149.mp3", steam = "0805.mp3", muffled = "lowpass=f=700,";
const sfx: Bit[] = [
  { src: rev, at: 0, from: 8.8, to: 12.6, db: -24, fx: muffled, in: 0.1, out: 0.3 },
  { src: sizzle, at: AT.sag, from: 1, to: 2.75, db: 0, in: 0.25, out: 0.04 }, // it slumps
  { src: hens, at: 7.6, from: 0, to: 1.75, db: -17, in: 0.1, out: 0.3 },
  { src: ride, at: CUTS.air, from: 1.2, to: 6.0, db: -17, in: 0.15, out: 0.25 },
  { src: rev, at: CUTS.jam, from: 6.7, to: 7.9, db: -19, in: 0.05, out: 0.25 },
  { src: sizzle, at: CUTS.pan, from: 3, to: 5.68, db: 5, in: 0.03, out: 0.05 },
  { src: ride, at: CUTS.mio, from: 1.6, to: 4.8, db: -18, in: 0.15, out: 0.3 },
  { src: ride, at: CUTS.gix, from: 2.0, to: 5.6, db: -15, in: 0.15, out: 0.3 },
  { src: hen, at: AT.aerox + 0.02, from: 0.2, to: 0.95, db: -12 },
  { src: boil, at: CUTS.boil + 0.5, from: 1, to: 4.2, db: -6, in: 0.4, out: 0.25 },
  { src: steam, at: AT.pop, from: 22.5, to: 24.3, db: 9, in: 0.01, out: 0.5 }, // the cap comes off
  { src: hens, at: AT.pop + 0.25, from: 0, to: 1.75, db: -11, in: 0.03, out: 0.3 },
  { src: sizzle, at: CUTS.fry, from: 0.5, to: 8.9, db: 1, in: 0.1, out: 0.9 },
  { src: hen, at: 88.95, from: 0.9, to: 1.9, db: -14 },
  { src: "rooster.ogg", at: AT.crow - 0.05, from: 2.72, to: 4.7, db: -8, in: 0.03, out: 0.35 },
];
const music: Bit[] = [ // it picks up where it stopped, and stops again
  { src: band, at: 0, from: 0.05, to: 0.05 + AT.sag, db: -10, out: 0.02 },
  { src: band, at: AT.back, from: 4.4, to: 4.4 + 27.85 - AT.back, db: -11, out: 0.02 },
  { src: band, at: CUTS.mio, from: 26.13, to: 26.13 + AT.pop - CUTS.mio, db: -11, out: 0.02 },
  { src: band, at: CUTS.best, from: 8.8, to: 8.8 + AT.stare - 0.1 - CUTS.best, db: -11, out: 0.03 },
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
