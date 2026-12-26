// Props only the truck film needs: a driver's mirror deep enough for a driver, a bed sheet with eyes, a patch of road nobody sees.
import { type BufferAttribute, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry } from "three";
import { print, shade, std } from "../../../moto-gas/util";
import { board, box, cyl, lathe } from "../../lib/props"; import { ball, chrome } from "../../lib/props2";

/** A truck's side mirror as big as a window, on its door, facing +z. The opening is 0.62 × 0.68 around y = 1.53; someone can stand in it at z = -0.28. The ledge is at y = 1.09. */
export function salamin() {
  const g = new Group(), k = std(0x15171a, 0.45, 0.3), blue = std(0x1e5fae, 0.32, 0.1), road = new Mesh(new PlaneGeometry(0.7, 0.8), new MeshStandardMaterial({ roughness: 0.3, emissive: 0xffffff, emissiveIntensity: 0.22, map: print(840, 960, "#8ecbf0", [], (c) => {
    const s = c.createLinearGradient(0, 0, 0, 470); s.addColorStop(0, "#5fb2ea"); s.addColorStop(1, "#dff1fb"); c.fillStyle = s; c.fillRect(0, 0, 840, 470); c.fillStyle = "#6f9a58"; c.fillRect(0, 455, 840, 505); c.fillStyle = "#5a5d62"; c.beginPath(); c.moveTo(390, 455); c.lineTo(450, 455); c.lineTo(900, 960); c.lineTo(-60, 960); c.fill();
    c.fillStyle = "#f4f2ea"; for (let i = 0; i < 6; i++) { const a = (i / 6) ** 2, b = ((i + 0.5) / 6) ** 2; c.beginPath(); c.moveTo(420 - 14 * a, 455 + 505 * a); c.lineTo(420 + 14 * a, 455 + 505 * a); c.lineTo(420 + 18 * b, 455 + 505 * b); c.lineTo(420 - 18 * b, 455 + 505 * b); c.fill(); }
    c.fillStyle = "#3f6b39"; for (const [x, r] of [[60, 70], [170, 46], [700, 58], [800, 84]]) { c.beginPath(); c.arc(x, 440, r, 0, 7); c.fill(); }
  }) })); (road.material as MeshStandardMaterial).emissiveMap = (road.material as MeshStandardMaterial).map; road.position.set(0, 1.53, -0.5);
  g.add(road, box(0.74, 0.06, 0.54, k, 0, 1.9, -0.25, 0.02), box(0.74, 0.06, 0.54, k, 0, 1.16, -0.25, 0.02)); for (const s of [-1, 1]) g.add(box(0.06, 0.8, 0.54, k, s * 0.34, 1.53, -0.25, 0.02), cyl(0.02, 0.02, 0.3, k, s * 0.2, 1.06, -0.1));
  g.add(box(1.5, 1.06, 0.62, blue, 0.08, 0.53, -0.28, 0.05), box(1.56, 0.035, 0.3, chrome(), 0.08, 1.07, 0.1, 0.01), box(0.2, 0.04, 0.04, k, 0.62, 0.72, 0.05, 0.01)); const b = board(["SALAMIN NG DRIVER"], 0.84, 0.13, "#ffffff", "#16171a", 0.72); b.position.set(0, 0.95, 0.06); g.add(b);
  return shade(g);
}
/** A bed sheet with two eyes cut in it, h tall, facing -x, hem at y = 0. */
export function multo(h = 1.0, r = 0.42) {
  const g = new Group(), m = std(0xf8f9ff, 0.92, 0, { side: DoubleSide, emissive: 0xc4d8ff, emissiveIntensity: 0.32 }), s = lathe([[0.001, h], [r * 0.28, h * 0.985], [r * 0.47, h * 0.93], [r * 0.55, h * 0.83], [r * 0.58, h * 0.7], [r * 0.7, h * 0.5], [r * 0.85, h * 0.24], [r, 0]], m, 96), k = std(0x101114, 0.6), p = s.geometry.attributes.position as BufferAttribute;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h, a = Math.atan2(p.getZ(i), p.getX(i)), f = 1 - Math.min(1, y / 0.75), q = 1 + 0.13 * f * Math.sin(a * 9); p.setXYZ(i, p.getX(i) * q, p.getY(i) + 0.05 * h * f * f * Math.sin(a * 5 + 1), p.getZ(i) * q); } s.geometry.computeVertexNormals(); g.add(s);
  for (const z of [-1, 1]) { const e = ball(1, k, -r * 0.545, h * 0.83, z * r * 0.2); e.scale.set(r * 0.05, h * 0.062, r * 0.095); e.rotation.y = z * 0.3; g.add(e); } const o = ball(1, k, -r * 0.575, h * 0.69, 0); o.scale.set(r * 0.05, h * 0.04, r * 0.075); g.add(o); return shade(g);
}
/** Open sky for the far end of the street, facing -x: the panorama has a dark garage there. */
export function langit() { const m = new Mesh(new PlaneGeometry(160, 90), new MeshBasicMaterial({ map: print(64, 1024, "#86b9e2", [], (c) => { const g = c.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, "#5c9fd8"); g.addColorStop(0.5, "#dcebf5"); g.addColorStop(1, "#dcebf5"); c.fillStyle = g; c.fillRect(0, 0, 64, 1024); }) })); m.rotation.y = -Math.PI / 2; return m; }
/** A red patch on the road, `w` across and `l` along, its word readable to someone facing +x. */
export function sona(text: string, w: number, l: number) { const g = new Group(), f = new Mesh(new PlaneGeometry(w, l), new MeshStandardMaterial({ transparent: true, opacity: 0.86, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -4, emissive: 0xd8141c, emissiveIntensity: 0.25, map: print(Math.round(w * 300), Math.round(l * 300), "#d8141c", [{ text, size: Math.min((w * 300) / (text.length * 0.8), l * 170), y: l * 156, color: "#ffffff" }], (c) => { c.strokeStyle = "#ffffff"; c.lineWidth = 16; c.strokeRect(18, 18, w * 300 - 36, l * 300 - 36); }) })); f.rotation.x = -Math.PI / 2; f.position.y = 0.02; g.add(f); g.rotation.y = -Math.PI / 2; const o = new Group(); o.add(g); return o; }
