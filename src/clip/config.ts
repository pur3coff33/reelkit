// A clip project: one long source video (a podcast, a stream, a hearing) cut into 9:16 shorts.
// The edit decisions live in clips/<name>/clips.json (kept in git); everything derived is gitignored.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../kit/paths";

/** A rectangle of the source video, in source pixels. */
export type Region = { x: number; y: number; w: number; h: number };

export type Clip = {
  /** Names the output: out/<id>-9x16.mp4. */
  id: string;
  /** Seconds, or "m:ss" / "h:mm:ss", in the source video's time. */
  start: number | string;
  end: number | string;
  /**
   * What of the source is shown, top to bottom, each scaled to the full 1080 width. Default: the whole frame.
   * One 16:9 region sits over a blurred copy of the video; a 9:16 region fills the screen; two regions stack
   * (a stream's facecam over its gameplay).
   */
  panels?: Region[];
  /** Title lines over the video. ASS override tags work, e.g. "{\\fs40}smaller line". */
  title?: string[];
  credit?: string;
  /** Caption word fixes for this clip, on top of the project's. */
  fixes?: Record<string, string>;
  /** false: no captions (music, or a clip with burned-in subtitles already). */
  captions?: boolean;
};

export type ClipProject = {
  /** Shown small at the bottom of every clip unless a clip sets its own. */
  credit?: string;
  /** Caption font, a system font name. */
  font?: string;
  /**
   * Whisper's mistakes, fixed in every clip's captions: {"heard": "meant"}. Matched on whole words ignoring trailing
   * punctuation. "" drops the word; "…" marks one Whisper couldn't make out.
   */
  fixes?: Record<string, string>;
  clips: Clip[];
};

export const clipRoot = (name: string) => join(ROOT, "clips", name);
export const sourceFile = (name: string) => join(clipRoot(name), "source", "video.mp4");
export const infoFile = (name: string) => join(clipRoot(name), "source", "video.info.json");
export const workDir = (name: string, ...parts: string[]) => join(clipRoot(name), "work", ...parts);
export const clipOut = (name: string, ...parts: string[]) => join(clipRoot(name), "out", ...parts);
export const transcriptFile = (name: string) => workDir(name, "transcript.json");

export function ensureDir(dir: string) {
  mkdirSync(dir, { recursive: true });
  return dir;
}

export function loadProject(name: string): ClipProject {
  const file = join(clipRoot(name), "clips.json");
  if (!existsSync(file)) throw new Error(`no ${file}: pick the moments from work/transcript.txt and write it (see CLAUDE.md)`);
  return JSON.parse(readFileSync(file, "utf8"));
}

/** "637", "10:37", "1:02:03.5" or a number → seconds. */
export function parseTime(t: number | string): number {
  if (typeof t === "number") return t;
  const parts = t.trim().split(":").map(Number);
  if (!parts.length || parts.length > 3 || parts.some((p) => !Number.isFinite(p))) throw new Error(`bad time "${t}"`);
  return parts.reduce((acc, p) => acc * 60 + p, 0);
}

/** Seconds → "m:ss" or "h:mm:ss" (whole seconds), for file names and logs. */
export function clock(s: number): string {
  const t = Math.floor(s);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const sec = String(t % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}
