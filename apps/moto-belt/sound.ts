// The whole sound track, all recordings, nothing synthesized: the narrator; "Big Blues (no lead)" by Jason Shaw (Audionautix,
// CC BY 4.0), a played blues band; and a few real sounds for what is on screen (BigSoundBank, Joseph Sardin, CC0): a 75 cc
// motorcycle, a motorcycle revving on the spot, whip cracks for the belt's snap. The band stops dead when the belt goes.
//   npx tsx apps/moto-belt/sound.ts  → out/mix.wav
import { execFileSync } from "node:child_process";
import ff from "ffmpeg-static";
import { CUTS, SECONDS, SNAP, VOICE } from "./cues";

const A = "apps/moto-belt/", S = A + "assets/sound/";
type Bit = { src: string; at: number; from: number; to: number; db: number; fx?: string; in?: number; out?: number };
const ride = "0603", rev = "0281", band = "BigBluesBed", muffled = "lowpass=f=700,";
const sfx: Bit[] = [
  { src: ride, at: 0, from: 2.4, to: 7.2, db: -13, in: 0.02, out: 0.6 }, // riding, then rolling to a stop
  { src: ride, at: CUTS.ghost, from: 0.5, to: 3.9, db: -13, fx: muffled, in: 0.15, out: 0.4 }, // through the cover
  { src: ride, at: CUTS.grip, from: 1.7, to: 3.4, db: -13, in: 0.1, out: 0.15 }, // the throttle opens
  { src: ride, at: CUTS.rush, from: 1.6, to: 4.35, db: -11, in: 0.05, out: 0.1 },
  { src: rev, at: CUTS.before, from: 8.8, to: 8.8 + SNAP - CUTS.before, db: -17, fx: muffled, in: 0.1, out: 0.02 },
  { src: "2949", at: SNAP - 0.261 / 0.82, from: 0, to: 2.1, db: 3, fx: "asetrate=39360,aresample=48000," },
  { src: "2950", at: SNAP + 0.03 - 0.255 / 0.7, from: 0, to: 2.1, db: 1, fx: "asetrate=33600,aresample=48000,lowpass=f=3500," },
  { src: rev, at: SNAP + 0.35, from: 6.8, to: 8.1, db: -19, fx: muffled, in: 0.4, out: 0.3 }, // the engine, suddenly free
  { src: rev, at: CUTS.dead, from: 1.8, to: 5.3, db: -20, fx: muffled, in: 0.2, out: 0.3 },
  { src: rev, at: CUTS.squeeze + 0.02, from: 6.7, to: 8.2, db: -16, in: 0.12, out: 0.25 }, // each twist of the grip
  { src: rev, at: CUTS.squeeze + 1.36, from: 8.9, to: 10.1, db: -16, in: 0.15, out: 0.25 },
  { src: rev, at: CUTS.squeeze + 2.62, from: 10.1, to: 11.0, db: -16, in: 0.15, out: 0.25 },
];
const music: Bit[] = [
  { src: band, at: 0, from: 0.18, to: 0.18 + SNAP, db: -11, out: 0.015 },
  { src: band, at: CUTS.worn - 0.1, from: 0.18, to: 0.18 + SECONDS - CUTS.worn, db: -11, out: 2.0 },
];

const inputs: string[] = [], chains: string[] = [];
const place = (b: Bit, i: number) => {
  inputs.push("-i", `${S}${b.src}.mp3`);
  const d = b.to - b.from, ms = Math.round(b.at * 1000), rate = b.fx?.includes("asetrate") ? 48000 / Number(/asetrate=(\d+)/.exec(b.fx)![1]) : 1;
  chains.push(`[${i}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=${b.from}:${b.to},asetpts=PTS-STARTPTS,${b.fx ?? ""}afade=t=in:d=${b.in ?? 0.005},afade=t=out:st=${(d * rate - (b.out ?? 0.05)).toFixed(3)}:d=${b.out ?? 0.05},volume=${b.db}dB,adelay=${ms}:all=1[s${i}]`);
  return `[s${i}]`;
};
const all = [...sfx, ...music], tags = all.map(place), n = all.length;
VOICE.forEach((v, k) => { inputs.push("-i", A + v.file); chains.push(`[${n + k}:a]aresample=48000,aformat=channel_layouts=stereo,volume=0dB,adelay=${Math.round(v.voiceAt * 1000)}:all=1[v${k}]`); });
const sum = (t: string[], out: string) => `${t.join("")}amix=inputs=${t.length}:normalize=0:duration=longest,apad=whole_dur=${SECONDS}[${out}]`;
chains.push(sum(tags.slice(0, sfx.length), "fx"), sum(tags.slice(sfx.length), "band"), sum(VOICE.map((_, k) => `[v${k}]`), "voice"));
// The band leans back a little while he speaks; the last mix goes to −14 LUFS with a true-peak ceiling.
chains.push("[voice]loudnorm=I=-16:TP=-3:LRA=9,aresample=48000,asplit=2[vo][vk]", "[band][vk]sidechaincompress=threshold=0.03:ratio=2.5:attack=60:release=450[bd]");
chains.push(`[vo][bd][fx]amix=inputs=3:normalize=0,atrim=0:${SECONDS},volume=${process.argv[2] ?? 1.5}dB,alimiter=limit=0.8:level=0:attack=3:release=80,aresample=48000[out]`);
execFileSync(ff as unknown as string, ["-y", "-loglevel", "error", ...inputs, "-filter_complex", chains.join(";"), "-map", "[out]", "-c:a", "pcm_s16le", `${A}out/mix.wav`], { stdio: "inherit" });
console.log(`wrote ${A}out/mix.wav, snap at ${SNAP.toFixed(2)} s`);
