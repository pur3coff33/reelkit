// npx tsx apps/oddifiles/prepend.ts <video> [--at <seconds>] [--out <file>]: puts the channel intro into a finished video at
// `--at` (default 0; put it after the opening hook, not before it), matching the video's size, frame rate and channels.
// Writes <name>-oddi.mp4 next to the video unless --out says otherwise. Make the intro first: apps/oddifiles/make.ts.
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { ffmpeg, duration } from "../../src/kit/ffmpeg";
import { run } from "../../src/kit/proc";
import { INTRO } from "./cases";
import { INTRO_FILE } from "./make";

export type VideoInfo = { seconds: number; width: number; height: number; fps: number; channels: number };

/** How the intro goes into a video: where (clamped to the video), scaled and padded to its frame, at its rate and channels. */
export function insertPlan(v: VideoInfo, at: number, introSeconds: number) {
  return {
    at: Math.max(0, Math.min(v.seconds, at)),
    scale: `${v.width}:${v.height}:force_original_aspect_ratio=decrease`,
    pad: `${v.width}:${v.height}:(ow-iw)/2:(oh-ih)/2:black`,
    fps: v.fps,
    channels: v.channels,
    total: v.seconds + introSeconds,
  };
}

/** A video's length, frame size, frame rate and audio channels, from ffmpeg's own report (ffmpeg-static has no ffprobe). */
export async function probe(file: string): Promise<VideoInfo> {
  const ff: string = createRequire(import.meta.url)("ffmpeg-static");
  const report = await run(ff, ["-hide_banner", "-i", file, "-t", "0", "-f", "null", "-"], { quiet: true });
  const video = report.match(/Video:.*?(\d{2,5})x(\d{2,5}).*?([\d.]+) fps/), audio = report.match(/Audio:.*?(mono|stereo|5\.1)/);
  if (!video) throw new Error(`no video stream found in ${file}`);
  return { seconds: await duration(file), width: Number(video[1]), height: Number(video[2]), fps: Number(video[3]), channels: audio?.[1] === "mono" ? 1 : 2 };
}

export async function prepend(file: string, at: number, out = file.replace(/\.mp4$/, "-oddi.mp4")) {
  if (!existsSync(INTRO_FILE)) throw new Error(`the intro isn't made yet: npx tsx apps/oddifiles/make.ts`);
  const p = insertPlan(await probe(file), at, INTRO.seconds), layout = p.channels === 1 ? "mono" : "stereo";
  const fit = (i: number) => `[${i}:v]scale=${p.scale},pad=${p.pad},fps=${p.fps},setsar=1,format=yuv420p`;
  const sound = (i: number) => `[${i}:a]aformat=sample_rates=48000:channel_layouts=${layout}`;
  const graph = [
    `[0:v]trim=0:${p.at},setpts=PTS-STARTPTS,fps=${p.fps},setsar=1,format=yuv420p[v0]`,
    `[0:a]atrim=0:${p.at},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=${layout}[a0]`,
    `${fit(1)}[v1]`,
    `${sound(1)}[a1]`,
    `[0:v]trim=${p.at},setpts=PTS-STARTPTS,fps=${p.fps},setsar=1,format=yuv420p[v2]`,
    `[0:a]atrim=${p.at},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=${layout}[a2]`,
    `[v0][a0][v1][a1][v2][a2]concat=n=3:v=1:a=1[v][a]`,
  ].join(";");
  await ffmpeg(["-i", file, "-i", INTRO_FILE, "-filter_complex", graph, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-tune", "film", "-crf", "24", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out]);
  console.log(`intro at ${p.at.toFixed(2)} s → ${out} (${p.total.toFixed(1)} s)`);
  return out;
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("apps/oddifiles/prepend.ts")) {
  const args = process.argv.slice(2), file = args.find((a) => !a.startsWith("--") && !/^[\d.]+$/.test(a));
  if (!file) throw new Error("usage: npx tsx apps/oddifiles/prepend.ts <video> [--at <seconds>] [--out <file>]");
  const opt = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
  await prepend(file, Number(opt("--at") ?? 0), opt("--out"));
}
