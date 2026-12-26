// Things only this film needs: the sticker, a wet steel plate, six pandesal in a row, a brake made of slippers, a dash with an ABS lamp.
import { CanvasTexture, Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, RepeatWrapping } from "three";
import { canvasTex, clamp, print, shade, std } from "../../../moto-gas/util";
import { board, box, cyl } from "../../lib/props";
import { ball, chrome } from "../../lib/props2";
import { Gulong, tsinelas } from "../preno/props";

const checker = () => canvasTex(256, 256, (c) => { c.fillStyle = "#777"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#fff"; for (const [x, y, a] of [[64, 64, 0.785], [192, 192, 0.785], [192, 64, -0.785], [64, 192, -0.785]]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 46, 12, 0, 0, 7); c.fill(); c.restore(); } });
const bakal = (rx: number, ry: number) => { const b = checker(); b.wrapS = b.wrapT = RepeatWrapping; b.repeat.set(rx, ry); return { b, m: new MeshPhysicalMaterial({ color: 0x5d676f, roughness: 0.5, metalness: 0.3, bumpMap: b, bumpScale: 5, clearcoat: 0.22, clearcoatRoughness: 0.25 }) }; };
/** The sticker, 0.2 × 0.09 at `k` = 1, facing +z. */
export function tatak(k = 1) { const g = new Group(), f = new Mesh(new PlaneGeometry(0.2 * k, 0.09 * k), new MeshStandardMaterial({ roughness: 0.45, side: 2, map: print(800, 360, "#e01b22", [{ text: "ABS", size: 270, y: 190, color: "#ffffff" }], (c) => { c.strokeStyle = "#ffffff"; c.lineWidth = 18; c.strokeRect(22, 22, 756, 316); }) })); f.castShadow = true; g.add(f); return g; }
/** A steel plate on the road, l × w, wet. */
export function plato(l = 5, w = 2.6) { const g = new Group(), { m } = bakal(l * 2.4, w * 2.4), o = box(l, 0.02, w, m, 0, 0.004, 0, 0.004); g.add(o); for (const x of [-l / 2 + 0.12, 0, l / 2 - 0.12]) for (const z of [-w / 2 + 0.12, w / 2 - 0.12]) g.add(cyl(0.03, 0.034, 0.012, std(0x4a5058, 0.4, 0.8), x, 0.02, z, 6)); return shade(g); }
/** Six pandesal, where the abs would be: 0.1 wide, facing +z. */
export function pandesal6() { const g = new Group(), t = std(0xc98a43, 0.75), k = std(0xead9b0, 0.95); for (let i = 0; i < 6; i++) { const x = (i % 2 ? 1 : -1) * 0.0165, y = 0.024 - Math.floor(i / 2) * 0.023, b = ball(1, t, x, y, 0), c = ball(1, k, x, y + 0.001, 0.0035); b.scale.set(0.0165, 0.0115, 0.011); c.scale.set(0.009, 0.005, 0.0085); g.add(b, c); } return shade(g); }
/** Two wheels on a belt of steel plate and two slippers on one stick, pulled down by one string. 0.62 wide, 0.62 tall; the belt's top is y = 0.03. */
export class Preno2 {
  root = new Group(); wheels = [new Gulong(0.13, 0.026), new Gulong(0.13, 0.026)]; private yoke = new Group(); private strip: CanvasTexture; private film: MeshPhysicalMaterial; ring = new Group(); slips: Group[] = [];
  constructor() {
    const { b, m } = bakal(8, 2); this.strip = b as CanvasTexture; const wood = std(0x9a6a38, 0.7), top = box(0.66, 0.026, 0.17, m, 0, 0.017, 0, 0.012); this.root.add(top); for (const s of [-1, 1]) { const r = cyl(0.02, 0.02, 0.18, std(0x2b2d31, 0.5, 0.4), s * 0.325, 0.017, 0, 32); r.rotation.x = Math.PI / 2; this.root.add(r); }
    this.film = new MeshPhysicalMaterial({ color: 0x8fd0f2, roughness: 0.02, transparent: true, opacity: 0, clearcoat: 1 }); const wet = box(0.62, 0.004, 0.166, this.film, 0, 0.032, 0, 0.002); wet.castShadow = false; this.root.add(wet);
    this.wheels.forEach((w, i) => { w.root.position.set((i ? 1 : -1) * 0.155, 0.16, 0); this.root.add(w.root); const f = box(0.018, 0.2, 0.012, std(0x5c636b, 0.4, 0.7), (i ? 1 : -1) * 0.155, 0.1, -0.055, 0.004); this.root.add(f); });
    this.root.add(box(0.026, 0.62, 0.026, wood, 0, 0.32, -0.075, 0.006)); this.yoke.add(box(0.5, 0.026, 0.026, wood, 0, 0.05, -0.03, 0.006)); for (const s of [-1, 1]) { const t = tsinelas(0x1f7fd6); t.scale.setScalar(0.78); t.position.set(s * 0.155 + 0.107, 0, 0); this.yoke.add(t, cyl(0.004, 0.004, 0.045, chrome(), s * 0.155 - 0.05, 0.032, -0.012), cyl(0.004, 0.004, 0.045, chrome(), s * 0.155 + 0.05, 0.032, -0.012)); this.slips.push(t); }
    this.yoke.add(cyl(0.0035, 0.0035, 0.2, std(0xf4efe2, 0.8), 0, -0.05, 0.02)); this.ring.add(cyl(0.013, 0.013, 0.07, std(0xe01b22, 0.4), 0, 0, 0)); this.ring.children[0].rotation.z = Math.PI / 2; this.ring.position.set(0, -0.155, 0.02); this.yoke.add(this.ring); this.root.add(this.yoke); shade(this.root); this.set(0, 0, 0, 0);
  }
  /** `turn` of the wheels in radians, `run` metres the belt has moved, `press` 0..1, `wet` 0..1. */
  set(turn: number, run: number, press: number, wet: number, jit = 0) { this.wheels.forEach((w) => w.set(turn)); this.strip.offset.x = -(run / 0.66) * 8; this.yoke.position.set(0, 0.288 + 0.05 * (1 - clamp(press)) + jit, 0); this.film.opacity = 0.55 * wet; }
}
/** A dash 0.34 wide, facing +z: the bar of lamps at the top, a speed, an ABS lamp that may or may not exist. */
export class Panel {
  root = new Group(); private g: CanvasRenderingContext2D; private t: CanvasTexture; private last = "";
  constructor(private abs = true) { const c = document.createElement("canvas"); c.width = 1024; c.height = 720; this.g = c.getContext("2d")!; this.t = new CanvasTexture(c); this.t.colorSpace = "srgb"; this.t.anisotropy = 16; const f = new Mesh(new PlaneGeometry(0.312, 0.219), new MeshStandardMaterial({ map: this.t, emissiveMap: this.t, emissive: 0xffffff, emissiveIntensity: 0.75, roughness: 0.12 })); f.position.z = 0.0215; this.root.add(box(0.345, 0.25, 0.04, std(0x17181b, 0.35, 0.2), 0, 0, 0, 0.035), f); shade(this.root); this.set(0, 0); }
  /** `on` 0..1 the key; `glow` 0..1 the ABS lamp swells. */
  set(on: number, glow: number) {
    const key = `${on.toFixed(2)}${glow.toFixed(2)}`; if (key === this.last) return; this.last = key; const c = this.g, W = 1024, H = 720, a = (k: number) => 0.07 + 0.93 * k * on; c.globalAlpha = 1; c.fillStyle = "#0a0d10"; c.fillRect(0, 0, W, H); c.textAlign = "center"; c.textBaseline = "middle";
    const lamp = (x: number, col: string, draw: () => void, k = 1) => { c.save(); c.globalAlpha = a(k); c.translate(x, 130); c.fillStyle = c.strokeStyle = col; c.lineWidth = 9; draw(); c.restore(); };
    lamp(130, "#27e06a", () => { c.beginPath(); c.moveTo(-48, 0); c.lineTo(0, -44); c.lineTo(0, -18); c.lineTo(44, -18); c.lineTo(44, 18); c.lineTo(0, 18); c.lineTo(0, 44); c.fill(); }); lamp(894, "#27e06a", () => { c.beginPath(); c.moveTo(48, 0); c.lineTo(0, -44); c.lineTo(0, -18); c.lineTo(-44, -18); c.lineTo(-44, 18); c.lineTo(0, 18); c.lineTo(0, 44); c.fill(); });
    lamp(330, "#3aa0ff", () => { c.beginPath(); c.arc(-8, 0, 30, -1.57, 1.57); c.closePath(); c.fill(); for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(-22, i * 14); c.lineTo(-56, i * 14); c.stroke(); } });
    if (this.abs) lamp(512, "#ffb01f", () => { const s = 1.15 + 0.35 * glow; c.scale(s, s); c.shadowColor = "#ffb01f"; c.shadowBlur = 60 * glow; c.beginPath(); c.arc(0, 0, 43, 0, 7); c.stroke(); for (const r of [0, Math.PI]) { c.beginPath(); c.arc(0, 0, 60, r - 0.75, r + 0.75); c.stroke(); } c.font = "900 36px Arial"; c.fillText("ABS", 0, 3); });
    lamp(694, "#ffb01f", () => { c.strokeRect(-36, -22, 66, 46); c.beginPath(); c.moveTo(-14, -22); c.lineTo(-14, -38); c.lineTo(14, -38); c.lineTo(14, -22); c.stroke(); });
    c.globalAlpha = a(1); c.fillStyle = "#e9f4ff"; c.font = '900 270px "Arial Black", Arial'; c.fillText("0", 512, 400); c.font = "900 54px Arial"; c.fillText("km/h", 690, 470); for (let i = 0; i < 6; i++) { c.globalAlpha = a(i < 4 ? 1 : 0.08); c.fillStyle = "#e9f4ff"; c.fillRect(250 + i * 90, 600, 74, 44); } c.globalAlpha = 1; this.t.needsUpdate = true;
  }
}
/** A small sign on a foot, `w` wide. */
export function karton(text: string, bg: string, w = 0.2) { const g = new Group(), b = board([text], w, w * 0.45, bg, "#ffffff", 0.8, "#ffffff"); b.position.y = w * 0.225 + 0.004; b.rotation.x = -0.1; g.add(b); return g; }
