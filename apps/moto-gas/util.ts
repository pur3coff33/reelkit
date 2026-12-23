// Small shared pieces: seeded chance, drawn textures, printed labels, easing, and sprites for fire and smoke.
import { AdditiveBlending, CanvasTexture, Color, Group, Mesh, MeshStandardMaterial, NormalBlending, RepeatWrapping, Sprite, SpriteMaterial, SRGBColorSpace } from "three";

export type V3 = [number, number, number];
export const rnd = (seed: number) => { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ramp = (t: number, a: number, b: number) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const wave = (t: number, f: number, p = 0) => Math.sin(t * f + p);
/** Lands with one small overshoot. */
export const land = (t: number, a: number, d = 0.45) => { const x = clamp((t - a) / d); return x >= 1 ? 1 : 1 - Math.cos(x * Math.PI * 1.5) * (1 - x) ** 1.6; };

export function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = false) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = SRGBColorSpace; return t;
}
let grit: CanvasTexture | undefined;
export const gritTex = () => (grit ??= canvasTex(512, 512, (g) => {
  const r = rnd(9); g.fillStyle = "#888"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26000; i++) { const v = 90 + r() * 120; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(r() * 512, r() * 512, 1 + r() * 2.2, 1 + r() * 2.2); }
}));
let wood: CanvasTexture | undefined;
export const woodTex = () => (wood ??= canvasTex(512, 512, (g) => {
  const r = rnd(3); g.fillStyle = "#a8713f"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) { const x = r() * 512, w = 0.6 + r() * 2.6; g.strokeStyle = r() < 0.6 ? `rgba(70,36,14,${0.1 + r() * 0.22})` : `rgba(225,170,110,${0.08 + r() * 0.16})`; g.lineWidth = w; g.beginPath(); for (let y = 0; y <= 512; y += 32) g.lineTo(x + 7 * Math.sin(y / 81 + x / 47), y); g.stroke(); }
}, true));

export type Line = { text: string; size: number; y: number; color?: string; font?: string; tilt?: number };
/** Printed matter: a flat colour, optional border, lines of type centred. */
export function print(w: number, h: number, bg: string, lines: Line[], extra?: (g: CanvasRenderingContext2D) => void) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); extra?.(g); g.textAlign = "center"; g.textBaseline = "middle";
    for (const l of lines) { g.save(); g.translate(w / 2, l.y); g.rotate(l.tilt ?? 0); g.fillStyle = l.color ?? "#fff"; g.font = l.font ?? `900 ${l.size}px "Arial Black", Arial`; g.fillText(l.text, 0, 0, w * 0.94); g.restore(); }
  }, true);
}
export const std = (color: number | string, roughness = 0.6, metalness = 0, more = {}) => new MeshStandardMaterial({ color, roughness, metalness, ...more });
export const shade = <T extends Group>(g: T): T => { g.traverse((o) => { const m = o as Mesh; if (m.isMesh && !(m.material as MeshStandardMaterial).transparent) m.castShadow = m.receiveShadow = true; }); return g; };

// ---- fire and smoke: soft sprites ----
const blob = (inner: number) => canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(inner, "rgba(255,255,255,.55)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const cloudTex = () => canvasTex(256, 256, (g) => { const q = rnd(12); for (let i = 0; i < 46; i++) { const a = q() * 6.28, d = 62 * Math.sqrt(q()), x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, s = 22 + q() * 34, v = 200 + q() * 55, r = g.createRadialGradient(x, y, 1, x, y, s); r.addColorStop(0, `rgba(${v},${v},${v},.34)`); r.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = r; g.fillRect(0, 0, 256, 256); } });
export class Puffs {
  root = new Group(); private s: Sprite[] = []; private n = 0;
  constructor(count: number, fire: boolean) {
    const map = fire ? blob(0.4) : cloudTex();
    for (let i = 0; i < count; i++) { const p = new Sprite(new SpriteMaterial({ map, transparent: true, depthWrite: false, blending: fire ? AdditiveBlending : NormalBlending, toneMapped: !fire })); p.visible = false; p.renderOrder = fire ? 20 : 18; this.s.push(p); this.root.add(p); }
  }
  begin() { this.n = 0; for (const p of this.s) p.visible = false; }
  put(at: V3, size: number, color: Color | number, opacity: number, turn = 0, stretch = 1) {
    if (opacity <= 0.003 || size <= 0) return; const p = this.s[this.n++]; if (!p) return;
    p.visible = true; p.position.set(...at); p.scale.set(size * stretch, size, 1); p.material.color.set(color); p.material.opacity = opacity; p.material.rotation = turn;
  }
}
const HOT = [new Color(0xfff6d8), new Color(0xffc93c), new Color(0xff7a14), new Color(0xd8290a)];
export const fireColor = (u: number) => { const x = clamp(u) * 3, i = Math.min(2, Math.floor(x)); return HOT[i].clone().lerp(HOT[i + 1], x - i); };
/** A jet of flame from `at` along `dir`, `power` 0..1. */
export function jet(p: Puffs, t: number, at: V3, dir: V3, length: number, width: number, power: number, seed = 1) {
  const q = rnd(seed), n = 80;
  for (let i = 0; i < n; i++) {
    const u = (t * (3.2 + q()) + q()) % 1, a = q() * 6.28, w = width * (0.25 + 0.9 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.08))) , j = (q() - 0.5) * w * 1.1, L = length * power;
    p.put([at[0] + dir[0] * u * L + Math.cos(a) * j, at[1] + dir[1] * u * L + Math.sin(a) * j + 0.12 * u * u * L * 0.3, at[2] + dir[2] * u * L + Math.sin(a + 1) * j], w * (1.35 - 0.7 * u) * (0.5 + 0.5 * power), fireColor(u * 1.05), 0.75 * (1 - u) ** 0.7 * Math.min(1, power * 1.5));
  }
}
