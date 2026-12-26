// Only in this film: a drop of petrol with eyes, a throttle grip that turns, an exhaust cut open, a match.
import { DoubleSide, Group, LatheGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Vector2 } from "three";
import { clamp, shade, std } from "../../../moto-gas/util";
import { box, cyl, glass, lathe, tube } from "../../lib/props";
import { ball, chrome } from "../../lib/props2";

/** A drop of petrol 0.1 tall standing on y = 0, looking to +z. */
export class Patak {
  root = new Group(); private eyes: Group[] = []; private mouth: Mesh;
  constructor() {
    const oil = new MeshPhysicalMaterial({ color: 0xf2a516, roughness: 0.1, clearcoat: 1, emissive: 0xc06a00, emissiveIntensity: 0.35 }), w = std(0xffffff, 0.25), k = std(0x101010, 0.2);
    this.root.add(lathe([[0, 0], [0.02, 0.002], [0.034, 0.014], [0.037, 0.034], [0.028, 0.058], [0.014, 0.078], [0.004, 0.096], [0, 0.1]], oil, 40)); for (const s of [-1, 1]) { const e = new Group(); e.add(ball(0.0125, w, 0, 0, 0), ball(0.0062, k, 0, 0, 0.0088)); e.position.set(s * 0.0135, 0.043, 0.028); this.eyes.push(e); this.root.add(e); }
    this.mouth = tube([[-0.009, 0.0235, 0.0345], [0, 0.0205, 0.0365], [0.009, 0.0235, 0.0345]], 0.0016, k); this.root.add(this.mouth); shade(this.root);
  }
  /** Where the eyes look (right, up), and how wide they are: 1 is calm. */
  set(x = 0, y = 0, wide = 1) { for (const e of this.eyes) { e.rotation.set(-y, x, 0); e.scale.setScalar(wide); } this.mouth.scale.y = wide > 1.15 ? -1 : 1; this.mouth.position.y = wide > 1.15 ? 0.044 : 0; }
}
/** The right end of a handlebar along x, 0.34 wide, with a brake lever. `grip` turns round x. */
export function silinyador() {
  const g = new Group(), grip = new Group(), rub = std(0x1a1b1e, 0.85), a = cyl(0.03, 0.03, 0.17, rub, 0.06, 0, 0, 40); a.rotation.z = Math.PI / 2; grip.add(a); for (let i = 0; i < 12; i++) { const q = (i / 12) * 6.283; grip.add(box(0.15, 0.004, 0.006, i ? std(0x2d2f34, 0.8) : std(0xffd21f, 0.5, 0, { emissive: 0xffc400, emissiveIntensity: 0.5 }), 0.06, Math.cos(q) * 0.0305, Math.sin(q) * 0.0305, 0.001)); (grip.children[i + 1]).rotation.x = q; }
  const end = cyl(0.026, 0.03, 0.02, chrome(), 0.155, 0, 0, 32), bar = cyl(0.016, 0.016, 0.16, chrome(), -0.1, 0, 0, 32), box1 = box(0.055, 0.07, 0.06, std(0x24262b, 0.4, 0.3), -0.055, 0, 0, 0.012), lever = tube([[-0.05, -0.004, 0.035], [0, -0.006, 0.066], [0.08, -0.008, 0.07], [0.165, -0.01, 0.056]], 0.007, chrome()); end.rotation.z = bar.rotation.z = Math.PI / 2; g.add(grip, end, bar, box1, lever); g.userData.grip = grip; return shade(g);
}
/** An exhaust along x, 0.64 long, its front cut away; the way out is at +x. `init(k)`: 0 cold … 1 red hot. */
export class Tubo {
  root = new Group(); private m: MeshStandardMaterial;
  constructor() {
    this.m = new MeshStandardMaterial({ color: 0x9da2a9, roughness: 0.34, metalness: 0.85, side: DoubleSide, emissive: 0xff2a08, emissiveIntensity: 0 });
    const P: [number, number][] = [[0.055, -0.32], [0.055, -0.12], [0.1, -0.05], [0.1, 0.19], [0.048, 0.25], [0.048, 0.33]], from = Math.PI / 2 - 0.62, len = Math.PI + 0.62, wall = new Mesh(new LatheGeometry(P.map(([r, y]) => new Vector2(r, y)), 72, from, len), this.m); wall.rotation.z = -Math.PI / 2; this.root.add(wall);
    const red = std(0xd8302a, 0.45); for (const q of [from, from + len]) this.root.add(tube(P.map(([r, y]) => [y, -Math.sin(q) * r, Math.cos(q) * r]), 0.0045, red));
    const back = lathe([[0.056, -0.32], [0.056, -0.12], [0.101, -0.05], [0.101, 0.19], [0.049, 0.25], [0.049, 0.33]], glass({ opacity: 0.1 }), 48); back.rotation.z = -Math.PI / 2; back.renderOrder = 20; this.root.add(back); shade(this.root); back.castShadow = false;
  }
  init(k: number) { this.m.emissiveIntensity = 1.15 * clamp(k); }
}
/** A match 0.13 long along +y, its head at the top. */
export function posporo() { const g = new Group(), h = ball(0.009, std(0xb3261e, 0.7), 0, 0.13, 0); h.scale.y = 1.4; g.add(box(0.008, 0.13, 0.008, std(0xe0b679, 0.8), 0, 0.065, 0, 0.001), h); return shade(g); }
