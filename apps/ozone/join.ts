// npx tsx apps/ozone/join.ts [--crf 24] [--no-intro] [--audio-only | --wav] [--trim 1.0] [--ceiling -2]: every rendered part in ORDER, joined into out/ozone-16x9.mp4, with
// TheOddiFiles' channel intro (apps/oddifiles/out/oddi-intro-16x9.mp4) after the cold open, never before the hook.
//
// Picture: each piece dissolves into the next over DISSOLVE seconds (no dips to black between chapters: the user,
// 2026-12-03). Sound: not the parts' own audio but their music.wav, each placed where its part starts. A part's music.wav
// runs RING seconds past its picture (sound.ts), so its last chord rings under the next chapter's title instead of
// stopping. The film ends on RING seconds of black while the last chord dies away.
//
// Re-encoded for photo/3D footage: x264 slow, -tune film, CRF 24; AAC 320k stereo; loudness measured, then brought to
// −14 LUFS by gain and a 4×-oversampled limiter at −2 dB; AAC at 320k (192k overshot to −0.7 dBTP), true peak ≈ −1 dB. --audio-only re-masters the
// sound under the existing ozone-16x9.mp4's picture (copied, not re-encoded). A part that hasn't been rendered, or whose music.wav no longer matches its render, stops the join and says
// which. The post notes are copied beside the film with the YouTube chapters (chapters.ts) written into their {{CHAPTERS}}.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import ffmpeg from "ffmpeg-static";
import { duration } from "../../src/kit/ffmpeg";
import { appDir, outDir } from "../../src/kit/paths";
import { INTRO_FILE } from "../oddifiles/make";
import { chapters, starts } from "./chapters";
import { creditList } from "./credits";
import { filmCues, toSrt } from "./srt";
import { ORDER, type PartScript } from "./parts";
import { DISSOLVE, LOUD, type Piece, filterGraph, limited, soundGraph } from "./joinGraph";
import { RING } from "./sound";

const args = process.argv.slice(2);
const crf = args.includes("--crf") ? args[args.indexOf("--crf") + 1] : "24";
const withIntro = !args.includes("--no-intro");
const audioOnly = args.includes("--audio-only");
const files = ORDER.map((id) => outDir("ozone", "parts", `${id}.mp4`));
const wavs = ORDER.map((id) => outDir("ozone", "parts", id, "music.wav"));
const missing = ORDER.filter((_, i) => !existsSync(files[i]));
if (missing.length) throw new Error(`not rendered yet: ${missing.join(", ")} (npx tsx apps/ozone/part.ts <id> render)`);
if (withIntro && !existsSync(INTRO_FILE)) throw new Error(`the channel intro isn't made yet: npx tsx apps/oddifiles/make.ts (or join with --no-intro)`);

const seconds = await Promise.all(files.map((f) => duration(f)));
const sounds = await Promise.all(wavs.map((f) => duration(f)));
const stale = ORDER.filter((_, i) => Math.abs(sounds[i] - (seconds[i] + RING)) > 0.1);
if (stale.length) throw new Error(`music.wav doesn't match the render (picture + ${RING} s ring) for ${stale.join(", ")}: run part.ts <id> music (and render, if the layout changed)`);
const introSeconds = withIntro ? await duration(INTRO_FILE) : 0;

// The pieces in film order. The parts are Remotion's full-range renders; the intro is already TV range and brings its
// own sound.
const parts: Piece[] = ORDER.map((_, i) => ({ file: files[i], full: true, seconds: seconds[i], sound: wavs[i] }));
const pieces: Piece[] = withIntro ? [parts[0], { file: INTRO_FILE, full: false, seconds: introSeconds, sound: INTRO_FILE }, ...parts.slice(1)] : parts;

// Pass one: the mix's loudness, measured (sound only, a minute or so).
const ff = ffmpeg as unknown as string;
const probe = spawnSync(ff, ["-hide_banner", "-nostats", ...pieces.flatMap((x) => ["-i", x.sound]),
  "-filter_complex", soundGraph(pieces, `loudnorm=${LOUD}:print_format=json`, 0), "-map", "[an]", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1 << 26 });
const json = probe.stderr.match(/\{[^{}]*"input_i"[^{}]*\}/);
if (probe.status !== 0 || !json) throw new Error(`measuring the mix's loudness failed:\n${probe.stderr.slice(-2000)}`);
const m = JSON.parse(json[0]) as Record<string, string>;
// The limiter takes loudness off the narration's peaks, so aim over −14 (TRIM). Tried on the 2026-12-11 mix (−18.1 LUFS):
// a −3 dB ceiling lost 1.3 dB and still let the AAC peak at −1.2; +1.0 trim and −2 dB at 320k gave −14.2 LUFS, −1.0 dBTP.
const TRIM = Number(args.includes("--trim") ? args[args.indexOf("--trim") + 1] : "1.0");
const CEILING = Number(args.includes("--ceiling") ? args[args.indexOf("--ceiling") + 1] : "-2");
const loud = limited(-14 - Number(m.input_i) + TRIM, CEILING);

const { graph, seconds: total } = filterGraph(pieces, RING, DISSOLVE, loud);
const out = outDir("ozone", "ozone-16x9.mp4");
if (args.includes("--wav")) {
  // The mastered mix alone, uncompressed (out/ozone-mix.wav), to measure or listen to before the AAC.
  execFileSync(ff, ["-y", "-loglevel", "error", ...pieces.flatMap((x) => ["-i", x.sound]),
    "-filter_complex", soundGraph(pieces, loud, 0), "-map", "[an]", "-c:a", "pcm_s24le", outDir("ozone", "ozone-mix.wav")], { stdio: "inherit" });
  process.exit(0);
}
if (audioOnly) {
  if (!existsSync(out)) throw new Error(`--audio-only needs a joined film at ${out}`);
  const tmp = out.replace(/\.mp4$/, ".remaster.mp4");
  execFileSync(ff, [
    "-y", "-loglevel", "error", "-i", out, ...pieces.flatMap((x) => ["-i", x.sound]),
    "-filter_complex", soundGraph(pieces, loud, 1), "-map", "0:v", "-map", "[an]", "-c:v", "copy",
    "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-movflags", "+faststart", "-shortest", tmp,
  ], { stdio: "inherit" });
  renameSync(tmp, out);
} else {
  execFileSync(ff, [
    "-y", "-loglevel", "error",
    ...pieces.flatMap((x) => ["-i", x.file]),
    ...pieces.flatMap((x) => ["-i", x.sound]),
    "-filter_complex", graph, "-map", "[vo]", "-map", "[an]",
    "-c:v", "libx264", "-preset", "slow", "-tune", "film", "-crf", crf, "-color_range", "tv",
    "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-movflags", "+faststart", "-shortest", out,
  ], { stdio: "inherit" });
}
console.log(`mix measured at ${m.input_i} LUFS, true peak ${m.input_tp} dB → −14 LUFS`);

// The post notes go next to the film (CLAUDE.md: every finished video gets its .md), chapters filled in from the parts'
// real lengths and the dissolves, and the picture credits (credits.ts: they're not drawn on screen).
const titles = await Promise.all(ORDER.map(async (id) => ((await import(pathToFileURL(join(appDir("ozone"), "parts", id, "script.ts")).href)) as { SCRIPT: PartScript }).SCRIPT.title));
const list = chapters(ORDER.map((_, i) => ({ title: titles[i], seconds: seconds[i] })), { after: 1, seconds: introSeconds }, DISSOLVE);
const notes = readFileSync(join(appDir("ozone"), "post.md"), "utf8")
  .replace("{{CHAPTERS}}", list.join("\n"))
  .replace("{{CREDITS}}", creditList().map((c) => `  - ${c}`).join("\n"));
writeFileSync(out.replace(/\.mp4$/, ".md"), notes);
// The narration as captions for YouTube's CC button (srt.ts): nothing is burned into the picture.
const srt = out.replace(/\.mp4$/, ".srt");
writeFileSync(srt, toSrt(filmCues(starts(ORDER.map((_, i) => ({ seconds: seconds[i] })), { after: 1, seconds: introSeconds }, DISSOLVE))));
console.log(`joined ${ORDER.length} parts${withIntro ? " and the channel intro" : ""} → ${out} (${total.toFixed(1)} s)\n${list.join("\n")}`);
