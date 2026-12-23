// npx tsx apps/oddifiles/make.ts: the channel intro from scratch: cuts each case's clip from its film, writes the sound,
// renders the picture (composition `oddi-intro`) and muxes them into apps/oddifiles/out/oddi-intro-16x9.mp4.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ffmpeg } from "../../src/kit/ffmpeg";
import { ROOT } from "../../src/kit/paths";
import { CASES } from "./cases";
import { cutClip } from "./clips";
import { writeIntroMusic } from "./music";

export const OUT = join(ROOT, "apps", "oddifiles", "out");
export const INTRO_FILE = join(OUT, "oddi-intro-16x9.mp4");

export async function makeIntro(): Promise<string> {
  mkdirSync(OUT, { recursive: true });
  for (const c of CASES) await cutClip(c);
  // Ozone's dives draw its clay scene, whose people load from out/people/*.glb under the public dir (Recon.tsx): this
  // render's public dir is apps/oddifiles, so bring the models over.
  const people = join(ROOT, "apps", "ozone", "out", "people");
  if (existsSync(people)) cpSync(people, join(OUT, "people"), { recursive: true });
  const wav = join(OUT, "music.wav"), raw = join(OUT, "oddi-intro-raw.mp4");
  await writeIntroMusic(wav);
  execFileSync("npx", ["remotion", "render", "src/index.ts", "oddi-intro", raw, "--public-dir", "apps/oddifiles", "--gl", "angle", "--concurrency", "1", "--timeout", "120000", "--codec", "h264", "--crf", "16", "--log", "error"], { cwd: ROOT, stdio: "inherit", shell: true });
  await ffmpeg(["-i", raw, "-i", wav, "-map", "0:v", "-map", "1:a", "-vf", "scale=in_range=full:out_range=tv,format=yuv420p", "-color_range", "tv", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", INTRO_FILE]);
  console.log(`intro → ${INTRO_FILE}`);
  return INTRO_FILE;
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("apps/oddifiles/make.ts")) await makeIntro();
