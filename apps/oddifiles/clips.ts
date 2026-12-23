// Cuts each case's second of footage from its finished film into apps/oddifiles/out/clips/<id>.mp4 (the intro plays them).
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ffmpeg } from "../../src/kit/ffmpeg";
import { ROOT } from "../../src/kit/paths";
import type { Case } from "./cases";

export const CLIPS = join(ROOT, "apps", "oddifiles", "out", "clips");

export async function cutClip(c: Case): Promise<string> {
  const src = join(ROOT, c.clip.video);
  if (!existsSync(src)) throw new Error(`${c.title}: its film isn't rendered (${c.clip.video} is missing): render it first`);
  mkdirSync(CLIPS, { recursive: true });
  const out = join(CLIPS, `${c.id}.mp4`), { x, y, w, h } = c.clip.crop;
  await ffmpeg(["-ss", String(c.clip.at), "-t", String(c.clip.len), "-i", src, "-vf", `crop=iw*${w}:ih*${h}:iw*${x}:ih*${y},scale=-2:540,fps=30,format=yuv420p`, "-an", "-c:v", "libx264", "-crf", "16", "-preset", "medium", out]);
  return out;
}
