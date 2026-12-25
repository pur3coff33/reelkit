// The clip steps: fetch a video, transcribe it, look at it (contact sheets, a gridded frame for measuring crops),
// and render the clips chosen in clips.json.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ffmpeg, ffmpegPath } from "../kit/ffmpeg";
import { run } from "../kit/proc";
import { buildAss, chunkWords, windowWords, type Transcript } from "./captions";
import { clipOut, clipRoot, clock, ensureDir, infoFile, loadProject, parseTime, sourceFile, transcriptFile, workDir } from "./config";
import { filterGraph, H, LOUDNORM, plan, W, type Loudness } from "./layout";

const PY = process.env.REELKIT_PYTHON ?? (process.platform === "win32" ? "python" : "python3");
const HERE = dirname(fileURLToPath(import.meta.url));
const SETUP = `${PY} -m pip install --user -r src/clip/requirements.txt`;

const FONTS_DIR = process.platform === "win32" ? "C:/Windows/Fonts" : undefined;
const LABEL_FONT =
  process.platform === "win32" ? "fontfile='C\\:/Windows/Fonts/arialbd.ttf'"
  : process.platform === "darwin" ? "fontfile='/System/Library/Fonts/Supplemental/Arial Bold.ttf'"
  : "font='DejaVu Sans'";

async function python(args: string[]) {
  try {
    return await run(PY, args, { shell: false });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/No module named|ModuleNotFoundError/.test(msg)) throw new Error(`${msg}\n\nInstall the Python tools once: ${SETUP}`);
    throw e;
  }
}

/** Length and size of a video, from ffmpeg's header report (no decoding). */
export async function probe(file: string) {
  const out = await run(ffmpegPath, ["-hide_banner", "-i", file, "-t", "0", "-f", "null", "-"], { quiet: true });
  const d = /Duration: (\d+):(\d+):([\d.]+)/.exec(out);
  const s = /Video: .*?(\d{3,5})x(\d{3,5})/.exec(out);
  if (!d || !s) throw new Error(`can't read ${file}`);
  return { duration: Number(d[1]) * 3600 + Number(d[2]) * 60 + Number(d[3]), width: Number(s[1]), height: Number(s[2]) };
}

/** loudnorm's measuring pass over one stretch of the audio (fast: audio only). */
async function measureLoudness(src: string, start: number, duration: number): Promise<Loudness | undefined> {
  const out = await run(ffmpegPath, ["-hide_banner", "-ss", start.toFixed(3), "-t", duration.toFixed(3), "-i", src, "-vn", "-af", `${LOUDNORM}:print_format=json`, "-f", "null", "-"], { quiet: true });
  const json = out.slice(out.lastIndexOf("{"), out.lastIndexOf("}") + 1);
  try {
    const m = JSON.parse(json);
    // Silence measures as -inf; fall back to the single pass then.
    return Number.isFinite(Number(m.input_i)) ? m : undefined;
  } catch {
    return undefined;
  }
}

function needSource(name: string) {
  const f = sourceFile(name);
  if (!existsSync(f)) throw new Error(`no ${f}: run \`npm run clip -- fetch ${name} <url>\`, or put the video there yourself`);
  return f;
}

export async function fetchVideo(name: string, url: string, o: { section?: string; maxHeight?: number } = {}) {
  const dir = ensureDir(dirname(sourceFile(name)));
  const h = o.maxHeight ?? 1080;
  console.log("  Clip only videos you own or have permission to use.");
  const args = [
    "-m", "yt_dlp", "--no-warnings", "--newline", "--progress-delta", "5",
    "--ffmpeg-location", ffmpegPath,
    "-f", `bv*[height<=${h}][ext=mp4]+ba[ext=m4a]/bv*[height<=${h}]+ba/b[height<=${h}]/b`,
    "--merge-output-format", "mp4", "--write-info-json", "--force-overwrites",
    "-o", join(dir, "video.%(ext)s"),
  ];
  // A part of a long stream: "1:02:00-1:20:00". Times in the transcript then count from the part's start.
  if (o.section) args.push("--download-sections", `*${o.section}`, "--force-keyframes-at-cuts");
  await python([...args, url]);
  const info = JSON.parse(readFileSync(infoFile(name), "utf8"));
  const summary = { title: info.title, channel: info.channel ?? info.uploader, url: info.webpage_url ?? url, duration: info.duration, section: o.section ?? null };
  writeFileSync(join(dir, "about.json"), JSON.stringify(summary, null, 1));
  console.log(`  ✓ ${sourceFile(name)}\n    ${summary.title} | ${summary.channel} | ${clock(summary.duration ?? 0)}${o.section ? ` | part ${o.section}` : ""}`);
}

export async function transcribe(name: string, o: { model?: string; lang?: string } = {}) {
  const src = needSource(name);
  ensureDir(workDir(name));
  const wav = workDir(name, "audio16k.wav");
  await ffmpeg(["-i", src, "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", wav]);
  const { duration } = await probe(src);
  console.log(`  transcribing ${clock(duration)} on the CPU (roughly 1–2× faster than real time; the first run downloads the model)`);
  await python([join(HERE, "transcribe.py"), wav, transcriptFile(name), workDir(name, "transcript.txt"), o.model ?? "large-v3-turbo", o.lang ?? "auto"]);
  console.log(`  ✓ ${workDir(name, "transcript.txt")}`);
}

/** A 4×6 contact sheet of `from`–`to` (default: the whole video), each frame stamped with its source time. */
export async function sheet(name: string, o: { from?: string; to?: string; every?: string } = {}) {
  const src = needSource(name);
  const { duration } = await probe(src);
  const from = o.from ? parseTime(o.from) : 0;
  const to = o.to ? parseTime(o.to) : duration;
  const every = o.every ? Number(o.every) : (to - from) / 24;
  const file = join(ensureDir(workDir(name, "frames")), `sheet-${Math.floor(from)}-${Math.floor(to)}.jpg`);
  const stamp = `drawtext=${LABEL_FONT}:text='%{pts\\:hms\\:${from.toFixed(3)}}':x=6:y=6:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.8`;
  await ffmpeg(["-ss", String(from), "-t", String(to - from), "-i", src, "-vf", `fps=1/${every},scale=426:-2,${stamp},tile=4x6`, "-frames:v", "1", "-q:v", "3", file]);
  console.log(`  ✓ ${file} (a frame every ${every.toFixed(1)} s)`);
}

/** One full-size frame with a pixel grid (labels every 100 px), for measuring panel regions. */
export async function frame(name: string, at: string) {
  const src = needSource(name);
  const { width, height } = await probe(src);
  const t = parseTime(at);
  const labels: string[] = [];
  for (let x = 100; x < width; x += 100) labels.push(`drawtext=${LABEL_FONT}:text='${x}':x=${x + 3}:y=3:fontsize=16:fontcolor=yellow:box=1:boxcolor=black@0.7`);
  for (let y = 100; y < height; y += 100) labels.push(`drawtext=${LABEL_FONT}:text='${y}':x=3:y=${y + 3}:fontsize=16:fontcolor=yellow:box=1:boxcolor=black@0.7`);
  const vf = ["drawgrid=w=20:h=20:t=1:c=red@0.25", "drawgrid=w=100:h=100:t=2:c=yellow@0.8", ...labels].join(",");
  const dir = ensureDir(workDir(name, "frames"));
  const plain = join(dir, `frame-${Math.floor(t)}.png`);
  const grid = join(dir, `frame-${Math.floor(t)}-grid.png`);
  await ffmpeg(["-ss", String(t), "-i", src, "-frames:v", "1", plain]);
  await ffmpeg(["-ss", String(t), "-i", src, "-frames:v", "1", "-vf", vf, grid]);
  console.log(`  ✓ ${grid} (${width}×${height})\n  ✓ ${plain}`);
}

export async function render(name: string, ids: string[] = []) {
  const src = needSource(name);
  const project = loadProject(name);
  if (!existsSync(transcriptFile(name))) throw new Error(`no transcript: run \`npm run clip -- transcribe ${name}\``);
  const transcript: Transcript = JSON.parse(readFileSync(transcriptFile(name), "utf8"));
  const { width, height } = await probe(src);
  const clips = ids.length ? project.clips.filter((c) => ids.includes(c.id)) : project.clips;
  if (!clips.length) throw new Error(`no clips${ids.length ? ` named ${ids.join(", ")}` : ""} in clips.json`);
  ensureDir(clipOut(name));
  for (const clip of clips) {
    const start = parseTime(clip.start);
    const end = parseTime(clip.end);
    const duration = end - start;
    if (duration <= 0) throw new Error(`${clip.id}: end is before start`);
    const regions = clip.panels ?? [{ x: 0, y: 0, w: width, h: height }];
    for (const r of regions) {
      if (r.x < 0 || r.y < 0 || r.x + r.w > width || r.y + r.h > height) throw new Error(`${clip.id}: panel ${JSON.stringify(r)} is outside the ${width}×${height} video`);
    }
    const layout = plan(regions);
    const words = clip.captions === false ? [] : windowWords(transcript.segments, start, end, { ...project.fixes, ...clip.fixes });
    const ass = workDir(name, `${clip.id}.ass`);
    writeFileSync(ass, buildAss({ chunks: chunkWords(words), duration, width: W, height: H, capY: layout.capY, title: clip.title, titleY: layout.titleY, credit: clip.credit ?? project.credit, font: project.font }));
    const out = clipOut(name, `${clip.id}-9x16.mp4`);
    console.log(`  ${clip.id}: ${clock(start)}–${clock(end)} (${duration.toFixed(1)} s), ${words.length} words`);
    const loudness = await measureLoudness(src, start, duration);
    await ffmpeg([
      "-ss", start.toFixed(3), "-t", duration.toFixed(3), "-i", src,
      "-filter_complex", filterGraph(layout, { ass, fontsDir: FONTS_DIR, duration, loudness }),
      "-map", "[v]", "-map", "[a]", "-r", "30",
      // CRF 23: busy handheld footage at 21 ran ~3.5 Mbps (24 MB a minute) for no visible gain.
      "-c:v", "libx264", "-preset", "slow", "-tune", "film", "-crf", "23", "-pix_fmt", "yuv420p",
      "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-movflags", "+faststart", out,
    ]);
    console.log(`  ✓ ${out}`);
    // Post notes go next to the video, as for reels (see CLAUDE.md).
    const notes = join(clipRoot(name), `${clip.id}.md`);
    if (existsSync(notes)) copyFileSync(notes, clipOut(name, `${clip.id}-9x16.md`));
    else console.warn(`  ! no clips/${name}/${clip.id}.md: write the post notes (see CLAUDE.md)`);
  }
}
