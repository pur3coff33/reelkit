// Where things go on the 1080×1920 frame: the panels cut from the source, the title and the captions,
// and the ffmpeg filter graph that draws it all over a blurred, darkened copy of the video.
import type { Region } from "./config";

export const W = 1080;
export const H = 1920;
/** Platform UI covers the top ~250 px and bottom ~350 px; keep text out of there. */
const SAFE_TOP = 250;
const SAFE_BOTTOM = 350;

export type Plan = {
  panels: { region: Region; y: number; h: number }[];
  top: number;
  bottom: number;
  /** Bottom edge of the title block. */
  titleY: number;
  capY: number;
};

const even = (n: number) => Math.round(n / 2) * 2;

/** Stacks the panels at full width, a little above centre, and finds room for the title and captions. */
export function plan(regions: Region[]): Plan {
  if (!regions.length) throw new Error("a clip needs at least one panel");
  const heights = regions.map((r) => even((W * r.h) / r.w));
  const total = heights.reduce((a, b) => a + b, 0);
  // Taller than the screen (a 9:16 crop): centre it and let the edges fall off. Otherwise sit a bit high,
  // so there's more room below for captions than above for the title.
  const top = total >= H ? Math.round((H - total) / 2) : Math.max(0, Math.round((H - total) / 2) - 80);
  let y = top;
  const panels = regions.map((region, i) => {
    const p = { region, y, h: heights[i] };
    y += heights[i];
    return p;
  });
  const bottom = top + total;
  // titleY is the title's bottom edge (it grows upward with more lines): just above the video, but never so high
  // that a two-line title reaches into the top UI zone; then it sits over the top of the video instead.
  const titleY = Math.max(SAFE_TOP + 160, top - 30);
  // Captions under the video when there's room above the bottom UI zone, else over the lower part of the video.
  const capY = bottom + 200 <= H - SAFE_BOTTOM - 60 ? bottom + 200 : H - SAFE_BOTTOM - 170;
  return { panels, top, bottom, titleY, capY };
}

/** ffmpeg filter-graph paths: forward slashes, the drive colon escaped, wrapped in quotes by the caller. */
export const filterPath = (p: string) => p.replace(/\\/g, "/").replace(/:/g, "\\:");

/** loudnorm's first-pass measurements; with them the second pass lands on −14 LUFS instead of guessing. */
export type Loudness = { input_i: string; input_tp: string; input_lra: string; input_thresh: string; target_offset: string };

export const LOUDNORM = "loudnorm=I=-14:TP=-1.5:LRA=11";

export function loudnormFilter(m?: Loudness) {
  return m
    ? `${LOUDNORM}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`
    : LOUDNORM;
}

export function filterGraph(p: Plan, o: { ass: string; fontsDir?: string; duration: number; loudness?: Loudness }): string {
  const n = p.panels.length;
  const fadeOut = Math.max(o.duration - 0.4, 0).toFixed(2);
  const parts = [
    `[0:v]split=${n + 1}[bgsrc]${p.panels.map((_, i) => `[p${i}src]`).join("")}`,
    `[bgsrc]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=28:2,eq=brightness=-0.38:saturation=0.7,setsar=1[bg]`,
    ...p.panels.map(({ region: r }, i) => `[p${i}src]crop=${r.w}:${r.h}:${r.x}:${r.y},scale=${W}:${p.panels[i].h}:flags=lanczos,unsharp=5:5:0.6,setsar=1[p${i}]`),
  ];
  let last = "bg";
  p.panels.forEach((panel, i) => {
    parts.push(`[${last}][p${i}]overlay=0:${panel.y}[o${i}]`);
    last = `o${i}`;
  });
  // Thin yellow rules frame the video when it doesn't fill the screen.
  const rules = p.top > 0 && p.bottom < H ? `drawbox=x=0:y=${p.top - 6}:w=${W}:h=6:color=0xFFE500@1:t=fill,drawbox=x=0:y=${p.bottom}:w=${W}:h=6:color=0xFFE500@1:t=fill,` : "";
  const fonts = o.fontsDir ? `:fontsdir='${filterPath(o.fontsDir)}'` : "";
  parts.push(`[${last}]${rules}ass='${filterPath(o.ass)}'${fonts},fade=t=in:st=0:d=0.25,fade=t=out:st=${fadeOut}:d=0.4,format=yuv420p[v]`);
  parts.push(`[0:a]${loudnormFilter(o.loudness)},alimiter=limit=0.84:level=false,afade=t=in:st=0:d=0.2,afade=t=out:st=${fadeOut}:d=0.4[a]`);
  return parts.join(";");
}
