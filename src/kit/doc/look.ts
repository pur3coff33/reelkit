// How a photo moves and is lit in DepthPhoto: a move from one view to another, a parallax that slides near layers against
// far ones, and optional treatments (the background falling away, a torch sweeping the print, a rack focus, an archive
// flicker). lookAt turns a Look and the shot's progress into the shader's numbers. Pure, so it's tested.

export const FRAME = { w: 1920, h: 1080 };

/** `x`, `y`: the photo point (fractions) at the frame's centre; `zoom`: 1 = the photo just covers the frame. */
export type View = { x: number; y: number; zoom: number };
export type Look = {
  from: View;
  to: View;
  /** Frame pixels that nearest content slides against farthest over the whole shot. */
  parallax: number;
  /** 0–1: how far the far layers fall into darkness. */
  dim?: number;
  /** A soft light moving across the print; positions are frame fractions, `r` a fraction of the frame's width. */
  sweep?: { from: [number, number]; to: [number, number]; r: number; gain: number };
  /** Depth (0 far – 1 near) in focus, and how much the rest blurs (frame px of blur per unit of depth away). With
   *  `from`, the focus racks from that depth to `at` over the shot. */
  focus?: { at: number; amount: number; from?: number };
  /** 0–1: exposure flicker and grain of an old press print. */
  archive?: number;
};

export type Uniforms = {
  center: [number, number];
  scale: number;
  par: [number, number];
  dim: number;
  sweep: [number, number, number, number];
  focus: [number, number];
  flicker: number;
  grain: number;
};

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (k: number) => {
  const x = clamp(k);
  return x * x * (3 - 2 * x);
};
const hash = (n: number) => {
  const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};

export function lookAt(look: Look, k: number, frame: number, photo: { w: number; h: number }): Uniforms {
  const e = smooth(k), { from: a, to: b, parallax: p } = look;
  const cover = Math.max(FRAME.w / photo.w, FRAME.h / photo.h);
  // Never show an edge: the frame plus the largest parallax shift (p/2 each side) must fit inside the photo.
  const minScale = Math.max((FRAME.w + p) / photo.w, (FRAME.h + p) / photo.h);
  const scale = Math.max(cover * (a.zoom + (b.zoom - a.zoom) * e), minScale);
  const hw = (FRAME.w / 2 + p / 2) / scale / photo.w, hh = (FRAME.h / 2 + p / 2) / scale / photo.h;
  const center: [number, number] = [clamp(a.x + (b.x - a.x) * e, hw, 1 - hw), clamp(a.y + (b.y - a.y) * e, hh, 1 - hh)];
  // The parallax follows the move's direction (sideways when the move is a pure push).
  const dx = (b.x - a.x) * photo.w, dy = (b.y - a.y) * photo.h, len = Math.hypot(dx, dy);
  const dir: [number, number] = len > 1e-6 ? [dx / len, dy / len] : [1, 0];
  const swing = p * (2 * e - 1);
  const s = look.sweep;
  const sweep: Uniforms["sweep"] = s ? [s.from[0] + (s.to[0] - s.from[0]) * e, s.from[1] + (s.to[1] - s.from[1]) * e, s.r, s.gain] : [0, 0, 0, 0];
  const arch = look.archive ?? 0;
  return {
    center,
    scale,
    par: [dir[0] * swing, dir[1] * swing],
    dim: look.dim ?? 0,
    sweep,
    focus: look.focus ? [(look.focus.from ?? look.focus.at) + (look.focus.at - (look.focus.from ?? look.focus.at)) * e, look.focus.amount] : [0, 0],
    flicker: arch ? 1 + arch * 0.05 * (hash(frame) * 2 - 1) + arch * 0.02 * Math.sin(frame * 0.7) : 1,
    grain: arch,
  };
}
