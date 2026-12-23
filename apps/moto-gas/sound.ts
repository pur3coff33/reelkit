// The whole sound track, all recordings, nothing synthesized: the narrator; "Hillbilly Music Bed" by Jason Shaw
// (Audionautix, CC BY 4.0), a played string band; a real rooster and hens, a real door knock, and a motorcycle
// (sources in post.md). The band stops dead at the gags: the rocket dying, the knock at the door, the sign going limp.
//   npx tsx apps/moto-gas/sound.ts [gain dB]  → out/mix.wav
import { execFileSync } from "node:child_process";
import ff from "ffmpeg-static";
import { AT, CUTS, SECONDS, VOICE } from "./cues";

const A = "apps/moto-gas/", S = A + "assets/sound/";
type Bit = { src: string; at: number; from: number; to: number; db: number; fx?: string; in?: number; out?: number };
const ride = "0603.mp3", rev = "0281.mp3", hens = "hen2.ogg", hen = "hen.ogg", door = "knock2.ogg", band = "HillbillyBed.mp3", muffled = "lowpass=f=700,", inside = "lowpass=f=1100,";
const HIT = [0.212, 0.486, 0.756]; // where each knock starts in the recording
const sfx: Bit[] = [
  { src: ride, at: CUTS.rocket, from: 1.6, to: 3.85, db: -10, in: 0.05, out: 0.12 },
  { src: rev, at: CUTS.fizzle, from: 8.9, to: 9.9, db: -17, fx: muffled, in: 0.02, out: 0.5 },
  { src: hens, at: CUTS.manok + 0.05, from: 0, to: 1.75, db: -13, in: 0.05, out: 0.15 }, // it runs past
  { src: "rooster2.ogg", at: AT.crow - 0.05, from: 2.5, to: 4.2, db: -9, in: 0.03, out: 0.6 },
  { src: rev, at: CUTS.squeeze + 0.1, from: 8.8, to: 13.0, db: -23, fx: muffled, in: 0.4, out: 0.6 },
  { src: rev, at: AT.boom, from: 0.42, to: 1.35, db: -9, in: 0.01, out: 0.3 }, // it fires
  { src: ride, at: CUTS.go, from: 1.7, to: 3.4, db: -13, in: 0.05, out: 0.25 },
  ...AT.knocks.map((at, i): Bit => ({ src: door, at, from: HIT[i % 3], to: HIT[i % 3] + 0.2, db: -4, fx: inside, out: 0.08 })),
  ...AT.rap.map((at, i): Bit => ({ src: door, at, from: HIT[i], to: HIT[i] + (i < 2 ? 0.24 : 0.7), db: 0, out: 0.08 })),
  { src: hen, at: 37.35, from: 0.2, to: 0.95, db: -12 },
  { src: ride, at: CUTS.drag, from: 1.2, to: 5.6, db: -17, in: 0.2, out: 0.3 },
  { src: ride, at: CUTS.finish, from: 2.6, to: 6.0, db: -17, in: 0.15, out: 0.8 },
  { src: hens, at: CUTS.finish + 0.5, from: 2.95, to: 4.9, db: -18, in: 0.1, out: 0.3 },
  { src: ride, at: CUTS.signs, from: 2.4, to: 5.3, db: -20, in: 0.2, out: 0.4 },
  { src: rev, at: CUTS.throttle + 1.2, from: 6.7, to: 7.9, db: -18, in: 0.1, out: 0.25 }, // twisting the grip for nothing
  { src: rev, at: CUTS.throttle + 2.1, from: 8.9, to: 10.0, db: -18, in: 0.1, out: 0.2 },
  { src: hen, at: AT.hop, from: 0.9, to: 1.9, db: -11 },
  { src: ride, at: CUTS.steal, from: 1.6, to: 6.0, db: -13, in: 0.15, out: 1.2 },
  { src: "rooster.ogg", at: AT.crowEnd - 0.05, from: 2.72, to: 4.7, db: -8, in: 0.03, out: 0.35 },
];
const P0 = 0.15, a = CUTS.fizzle, b = CUTS.door - CUTS.jars, c = AT.deflate - CUTS.book91, END = 91.0;
const music: Bit[] = [ // it picks up where it stopped; the last stretch is the band's own ending
  { src: band, at: 0, from: P0, to: P0 + a, db: -11, out: 0.02 },
  { src: band, at: CUTS.jars, from: P0 + a, to: P0 + a + b, db: -12, out: 0.02 },
  { src: band, at: CUTS.book91, from: P0 + a + b, to: P0 + a + b + c, db: -12, out: 0.02 },
  { src: band, at: CUTS.throttle, from: END - (SECONDS - CUTS.throttle), to: END, db: -12, out: 0.3 },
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
chains.push(`[vo][bd][fx]amix=inputs=3:normalize=0,atrim=0:${SECONDS},volume=${process.argv[2] ?? 1.5}dB,alimiter=limit=0.77:level=0:attack=3:release=80,aresample=48000[out]`);
execFileSync(ff as unknown as string, ["-y", "-loglevel", "error", ...inputs, "-filter_complex", chains.join(";"), "-map", "[out]", "-c:a", "pcm_s16le", `${A}out/mix.wav`], { stdio: "inherit" });
console.log(`wrote ${A}out/mix.wav, ${SECONDS} s`);
