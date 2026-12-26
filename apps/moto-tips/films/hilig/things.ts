// What only this film needs: a mattress, a race suit, and a line that shows the bike and the body bending apart.
import { Group, type Mesh, MeshBasicMaterial, type MeshStandardMaterial, MeshPhysicalMaterial, Vector3 } from "three";
import type { Rider } from "../../../moto-gas/rider";
import { canvasTex, print, shade, std, type V3 } from "../../../moto-gas/util";
import { span } from "../../lib/kit";
import { box, cyl } from "../../lib/props";
import { MeshStandardMaterial as Std, PlaneGeometry, Mesh as M3, DoubleSide } from "three";

/** A striped foam mattress lying along x, 1.95 × 1.3, its top at 0.2. */
export function kutson() {
  const g = new Group(), tex = canvasTex(1024, 640, (c) => { c.fillStyle = "#f3f0e6"; c.fillRect(0, 0, 1024, 640); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "#2f6fc4" : "#8fb9e6"; c.fillRect(i * 64 + 14, 0, i % 2 ? 26 : 12, 640); } c.fillStyle = "rgba(30,40,60,.45)"; for (let x = 0; x < 8; x++) for (let y = 0; y < 5; y++) { c.beginPath(); c.arc(64 + x * 128, 64 + y * 128, 9, 0, 7); c.fill(); } }, true);
  const b = box(1.95, 0.2, 1.3, std(0xffffff, 0.9, 0, { map: tex }), 0, 0.1, 0, 0.05), pipe = std(0x1f4f96, 0.8); g.add(b); for (const y of [0.035, 0.165]) for (const s of [-1, 1]) g.add(box(1.93, 0.014, 0.014, pipe, 0, y, s * 0.652, 0.006), box(0.014, 0.014, 1.28, pipe, s * 0.977, y, 0, 0.006)); return shade(g);
}
/** Dresses a rider in a one-piece race suit, a number on the back. */
export function karera(p: Rider, main = 0xd8232a, side = 0xf4f3ee) {
  p.root.traverse((o) => { const m = o as Mesh; if (!m.isMesh || !/tshirt|jeans/.test(m.name)) return; const old = m.material as MeshStandardMaterial, s = /tshirt/.test(m.name); m.material = Object.assign(new MeshPhysicalMaterial({ color: s ? main : side, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.25 }), { side: old.side, polygonOffset: old.polygonOffset, polygonOffsetFactor: old.polygonOffsetFactor, polygonOffsetUnits: old.polygonOffsetUnits }); });
  const back = new M3(new PlaneGeometry(0.24, 0.2), new Std({ map: print(480, 400, "#f4f3ee", [{ text: "KANTO GP", size: 74, y: 90, color: "#16171a" }, { text: "5", size: 240, y: 260, color: "#d8232a" }]), roughness: 0.5, side: DoubleSide })); p.root.rotation.y = 0; back.position.set(0, 1.24, -0.15); back.rotation.y = Math.PI; p.root.add(back); p.root.updateMatrixWorld(true); p.root.getObjectByName("spine_03")!.attach(back); p.root.rotation.y = -Math.PI / 2;
}
/** A bright line drawn over everything: from the tyre up through the bike, then on through the body. */
export class Guhit {
  root = new Group(); private a; private b; private ma = new MeshBasicMaterial({ color: 0xffe14a, transparent: true, depthTest: false }); private mb = new MeshBasicMaterial({ color: 0x4af0ff, transparent: true, depthTest: false });
  constructor() { this.a = cyl(1, 1, 1, this.ma as never, 0, 0, 0, 14); this.b = cyl(1, 1, 1, this.mb as never, 0, 0, 0, 14); for (const m of [this.a, this.b]) { m.renderOrder = 30; m.castShadow = m.receiveShadow = false; } this.root.add(this.a, this.b); }
  /** `lean`: the bike's, + to its right; `body`: how far the body is tipped against it; `turn`: heading; `ka`, `kb`: how much of each part is drawn. */
  set(at: V3, turn: number, lean: number, body: number, ka: number, kb: number, thick = 0.017) { const up = new Vector3(0, 1, 0), dir = (l: number) => new Vector3(0, Math.cos(l), -Math.sin(l)).applyAxisAngle(up, turn), p = new Vector3(...at), h = p.clone().addScaledVector(dir(lean), 0.88), e = h.clone().addScaledVector(dir(lean + body), 0.98 * kb), q = p.clone().addScaledVector(dir(lean), 0.88 * ka); span(this.a, [p.x, p.y, p.z], [q.x, q.y, q.z], thick); span(this.b, [h.x, h.y, h.z], [e.x, e.y, e.z], thick); this.a.visible = ka > 0.02; this.b.visible = kb > 0.02; }
}
