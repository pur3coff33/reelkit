// Props only the headlight film needs: a headlight's mirror cut in half with rays that really bounce off it, a beam, light on the ground, a candle.
import { AdditiveBlending, ConeGeometry, DoubleSide, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, TorusGeometry, Vector2 } from "three";
import { canvasTex, shade, std, type V3 } from "../../../moto-gas/util";
import { span } from "../../lib/kit"; import { cyl, tube } from "../../lib/props"; import { ball } from "../../lib/props2";

const F = 0.075, R = 0.155;
/** Half a headlight, open to -x, its deepest point at the origin. The mirror is a parabola, so light from FOCUS leaves it in parallel. */
export class Reflector {
  static FOCUS: [number, number] = [-F, 0]; root = new Group(); chip = new Group(); ring: Mesh; private out: Mesh[] = []; private inn: Mesh[] = [];
  constructor(private n = 11) {
    const m = new MeshStandardMaterial({ color: 0xc9d2de, roughness: 0.3, metalness: 0.55, side: DoubleSide, envMapIntensity: 1.6, emissive: 0x8fa3bd, emissiveIntensity: 0.28 }), p = Array.from({ length: 30 }, (_, i) => { const r = 0.012 + (R - 0.012) * (i / 29); return new Vector2(r, (r * r) / (4 * F)); }), bowl = new Mesh(new LatheGeometry(p, 60, Math.PI / 2, Math.PI), m); bowl.rotation.z = Math.PI / 2;
    const edge = Array.from({ length: 25 }, (_, i): V3 => { const y = -R + (2 * R * i) / 24; return [(-y * y) / (4 * F) + 0.004, y, 0]; }); this.root.add(bowl, tube(edge, 0.0055, std(0xf4f6fa, 0.25, 0.6)));
    const led = std(0xffe27a, 0.3, 0, { emissive: 0xffd84a, emissiveIntensity: 2 }), al = std(0x9aa1aa, 0.3, 0.9), k = std(0x1a1c20, 0.5), st = cyl(0.0085, 0.0085, 0.12, al, 0.062, 0, 0, 24), cap = cyl(0.024, 0.024, 0.05, k, 0.145, 0, 0, 32); st.rotation.z = cap.rotation.z = Math.PI / 2; this.chip.add(st, cap, ball(0.0115, led)); this.root.add(this.chip);
    const g = std(0x35e06f, 0.4, 0, { emissive: 0x23d45c, emissiveIntensity: 1 }); this.ring = new Mesh(new TorusGeometry(0.021, 0.0032, 12, 48), g); this.ring.position.set(-F, 0, 0.012); this.root.add(this.ring); shade(this.root);
    const ray = (o: number) => new MeshBasicMaterial({ color: 0xffdf80, transparent: true, opacity: o, blending: AdditiveBlending, depthWrite: false }); for (let i = 0; i < n; i++) for (const [a, o] of [[this.out, 0.85], [this.inn, 0.45]] as const) { const c = cyl(0.0028, 0.0028, 1, ray(o) as never, 0, 0, 0, 8); c.renderOrder = 11; a.push(c); this.root.add(c); }
  }
  /** Light from `s` (x, y): every ray is mirrored where it meets the bowl; `k` 0..1 grows them, `long` metres at 1. */
  set(s: [number, number], k = 1, long = 0.5) {
    this.chip.position.set(s[0], s[1], 0); for (let i = 0; i < this.n; i++) {
      const y = R * 0.93 * ((2 * i) / (this.n - 1) - 1) || 0.02, x = (-y * y) / (4 * F), d = Math.hypot(x - s[0], y - s[1]), dx = (x - s[0]) / d, dy = (y - s[1]) / d, q = Math.hypot(1, y / (2 * F)), nx = 1 / q, ny = y / (2 * F) / q, dn = dx * nx + dy * ny, rx = dx - 2 * dn * nx, ry = dy - 2 * dn * ny, l = long * Math.max(0, k * 1.3 - 0.3);
      span(this.inn[i], [s[0], s[1], 0.002], [s[0] + dx * d * Math.min(1, k * 4), s[1] + dy * d * Math.min(1, k * 4), 0.002]); span(this.out[i], [x, y, 0.002], [x + rx * l, y + ry * l, 0.002]); if (k <= 0.01) this.inn[i].visible = this.out[i].visible = false;
    }
  }
}
const glowing = (o: number, map: ReturnType<typeof canvasTex>, color: number) => new MeshBasicMaterial({ color, transparent: true, opacity: o, map, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
/** A headlight beam from the origin along -x, 1 m long and 1 m wide at the end; scale it. */
export function silahis(o = 0.4, color = 0xe8f1ff) { const m = new Mesh(new ConeGeometry(0.5, 1, 48, 1, true).rotateZ(-Math.PI / 2).translate(-0.5, 0, 0), glowing(o, canvasTex(8, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#fff"); g.addColorStop(0.35, "#777"); g.addColorStop(0.75, "#1c1c1c"); g.addColorStop(1, "#000"); c.fillStyle = g; c.fillRect(0, 0, 8, 256); }, true), color)); m.renderOrder = 13; return m; }
/** Light landing on something, 1 × 1 m, facing +z; `cut`: the flat top edge of a dipped beam. */
export function dapo(cut = false, o = 0.9, color = 0xe8f1ff) { const m = new Mesh(new PlaneGeometry(1, 1), glowing(o, canvasTex(256, 256, (c) => { c.fillStyle = "#000"; c.fillRect(0, 0, 256, 256); const g = c.createRadialGradient(128, 128, 6, 128, 128, 124); g.addColorStop(0, "#fff"); g.addColorStop(0.45, "#8a8a8a"); g.addColorStop(1, "#000"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); if (cut) { const h = c.createLinearGradient(0, 84, 0, 108); h.addColorStop(0, "#000"); h.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = h; c.fillRect(0, 0, 256, 108); } }, true), color)); m.renderOrder = 12; return m; }
/** A candle, base at the origin; the wick is 0.19 up. */
export function kandila() { const g = new Group(), w = std(0xfff6dc, 0.5, 0, { emissive: 0xffb45a, emissiveIntensity: 0.25 }); g.add(cyl(0.017, 0.018, 0.17, w, 0, 0.085, 0, 28), cyl(0.0016, 0.0016, 0.022, std(0x1a1512, 0.9), 0, 0.18, 0, 8)); for (let i = 0; i < 4; i++) g.add(ball(0.0055, w, 0.017 * Math.cos(i * 1.7), 0.13 - 0.02 * i, 0.017 * Math.sin(i * 1.7))); return shade(g); }
