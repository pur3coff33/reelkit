// A small Philippine street: road, kerb, sari-sari stores and a vulcanizing shop, poles and wires, under a real sky (HDRI).
// It is drawn on its own layer behind the scooter and blurred there (depth of field, motion blur), so it stays simple.
import { BoxGeometry, CanvasTexture, CylinderGeometry, Group, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, SRGBColorSpace, type Texture, Vector3 } from "three";
import { clamp, rnd } from "./util";

/** The street repeats every LOOP metres, so it can roll past for as long as needed. */
export const LOOP = 48;

function sign(text: string, sub: string, bg: string, fg: string) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 128; const g = c.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128); g.fillStyle = fg; g.textAlign = "center"; g.font = "900 62px Arial Black, Arial"; g.fillText(text, 256, 72, 490); g.font = "700 30px Arial"; g.fillText(sub, 256, 112, 480);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}
function corrugated(tint: string) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d")!; const r = rnd(4);
  for (let x = 0; x < 256; x++) { const v = 0.62 + 0.38 * Math.sin((x / 256) * Math.PI * 32); g.fillStyle = tint; g.fillRect(x, 0, 1, 128); g.fillStyle = `rgba(0,0,0,${0.45 * (1 - v)})`; g.fillRect(x, 0, 1, 128); }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(110,58,28,${0.06 + r() * 0.16})`; g.fillRect(r() * 256, r() * 128, 4 + r() * 16, 10 + r() * 50); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(2, 1); return t;
}

export function makeRoad(asphalt: Texture, normal: Texture) {
  for (const t of [asphalt, normal]) { t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(LOOP * 3 / 2.4, 9 / 2.4); t.anisotropy = 16; }
  asphalt.colorSpace = SRGBColorSpace;
  const g = new Group();
  const road = new Mesh(new PlaneGeometry(LOOP * 3, 9), new MeshStandardMaterial({ map: asphalt, normalMap: normal, roughness: 0.92, color: 0xb9b6b2 }));
  road.rotation.x = -Math.PI / 2; road.position.z = 0.6; road.receiveShadow = true; g.add(road);
  const paint = new MeshStandardMaterial({ color: 0xe9e4d2, roughness: 0.8, map: asphalt, polygonOffset: true, polygonOffsetFactor: -2 });
  for (let i = -18; i < 18; i++) { const d = new Mesh(new PlaneGeometry(2, 0.13), paint); d.rotation.x = -Math.PI / 2; d.position.set(i * 4, 0.004, 1.55); d.receiveShadow = true; g.add(d); }
  const edge = new Mesh(new PlaneGeometry(LOOP * 3, 0.12), paint); edge.rotation.x = -Math.PI / 2; edge.position.set(0, 0.004, -1.75); edge.receiveShadow = true; g.add(edge);
  return g;
}

export function makeStreet() {
  const g = new Group(), r = rnd(21), std = (color: number | string, rough = 0.9) => new MeshStandardMaterial({ color, roughness: rough });
  const add = (w: number, h: number, d: number, x: number, y: number, z: number, m: MeshStandardMaterial, to: Group) => { const b = new Mesh(new BoxGeometry(w, h, d), m); b.position.set(x, y, z); to.add(b); return b; };
  const names: [string, string, string, string][] = [["SARI-SARI", "ALING NENA'S STORE", "#c62828", "#fff"], ["VULCANIZING", "OPEN 24 HOURS", "#f4c20d", "#1a1a1a"], ["PANADERYA", "MAINIT NA PANDESAL", "#1b5e9e", "#fff"], ["TALYER", "MOTORCYCLE REPAIR", "#1d1d1f", "#ffd23f"], ["CARINDERIA", "LUTONG BAHAY", "#2e7d32", "#fff"], ["LOAD NA DITO", "PISO WIFI", "#6a1b9a", "#fff"]];
  const walls = [0x6fb7a8, 0xe7b567, 0xd98c78, 0x9bb7d4, 0xe5dcc5, 0xa9c27f], roofs = ["#8d9296", "#9c4a36", "#5f7f8f"];
  const one = new Group();
  const kerb = std(0xb9b4a8); add(LOOP, 0.16, 0.25, 0, 0.08, -2.35, kerb, one); add(LOOP, 0.14, 2.4, 0, 0.07, -3.6, std(0xa8a297), one);
  names.forEach((n, i) => {
    const x = -LOOP / 2 + 4 + i * 8, w = 7, tall = 3 + (i % 3 === 1 ? 2.9 : 0), z = -7.2, wall = std(walls[i]);
    add(w, tall, 4.5, x, tall / 2, z, wall, one);
    const inside = std(0x2a211b); add(w * 0.62, 1.7, 0.1, x - 0.6, 1.35, z + 2.26, inside, one);
    // goods on the counter
    for (let k = 0; k < 14; k++) add(0.18, 0.2 + r() * 0.22, 0.14, x - 2.5 + k * 0.28, 0.85 + (k % 2) * 0.55, z + 2.34, std([0xd8432e, 0xf2c230, 0x2f78c4, 0x4aa35a, 0xf0efe9][k % 5]), one);
    add(w * 0.62, 0.7, 0.3, x - 0.6, 0.42, z + 2.36, std(0x8a6a4c), one);
    add(0.95, 2.05, 0.08, x + 2.6, 1.05, z + 2.28, std(0x5b4636), one);
    const s = new Mesh(new BoxGeometry(4.4, 1.05, 0.12), new MeshStandardMaterial({ map: sign(...n), roughness: 0.6 })); s.position.set(x - 0.5, 2.85, z + 2.95); one.add(s);
    const roof = new Mesh(new BoxGeometry(w + 0.5, 0.07, 1.9), new MeshStandardMaterial({ map: corrugated(roofs[i % 3]), roughness: 0.6, metalness: 0.35 })); roof.position.set(x, 2.45, z + 3.0); roof.rotation.x = 0.17; one.add(roof);
    if (tall > 4) for (let k = 0; k < 3; k++) add(1.1, 1.2, 0.08, x - 2.2 + k * 2.2, 4.5, z + 2.27, std(0x34495a, 0.25), one);
    add(w + 0.3, 0.16, 4.8, x, tall + 0.06, z, std(0x8d8478), one);
  });
  const wood = std(0x6d6154);
  for (let i = 0; i < 3; i++) {
    const x = -LOOP / 2 + 8 + i * 16, p = new Mesh(new CylinderGeometry(0.1, 0.14, 7.4, 12), wood); p.position.set(x, 3.7, -2.75); one.add(p);
    add(0.1, 0.12, 1.7, x, 6.7, -2.75, wood, one); add(0.42, 0.62, 0.42, x, 5.7, -2.4, std(0x8a9095, 0.5), one);
    for (let w = 0; w < 5; w++) { // sagging wires, pole to pole
      const span = 16, N = 8, z = -3.4 + w * 0.32, y0 = 6.8 - (w % 2) * 0.5;
      for (let k = 0; k < N; k++) {
        const A = new Vector3(x + (k / N) * span, y0 - 2.2 * (k / N) * (1 - k / N) * (0.8 + w * 0.1), z), u = (k + 1) / N, B = new Vector3(x + u * span, y0 - 2.2 * u * (1 - u) * (0.8 + w * 0.1), z);
        const m = new Mesh(new BoxGeometry(A.distanceTo(B), 0.025, 0.025), std(0x17181a)); m.position.copy(A).add(B).multiplyScalar(0.5); m.rotation.z = Math.atan2(B.y - A.y, B.x - A.x); one.add(m);
      }
    }
  }
  // Trees between the shops: clouds of leaves.
  const leaf = new InstancedMesh(new IcosahedronGeometry(0.42, 1), std(0x4d7a35, 1), 220), m4 = new Matrix4();
  for (let i = 0; i < 220; i++) { const tr = i % 4, a = r() * 6.28, h = r(), rad = 1.7 * Math.sqrt(r()); m4.makeScale(0.6 + r() * 0.9, 0.5 + r() * 0.6, 0.6 + r() * 0.9); m4.setPosition(-LOOP / 2 + tr * 12 + Math.cos(a) * rad, 4.6 + h * 2.2, -8.8 + Math.sin(a) * rad * 0.7); leaf.setMatrixAt(i, m4); }
  one.add(leaf);
  for (let k = -1; k <= 1; k++) { const c = one.clone(true); c.position.x = k * LOOP; g.add(c); }
  return g;
}

/** Where the road ends, for shots that look along it: far houses, trees and haze, painted. */
export function makeEnd() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d")!, r = rnd(12), walls = ["#c9b48c", "#a9bfcf", "#d3a493", "#9fbcae", "#d9d2bf", "#b9c494"];
  for (let i = 0; i < 26; i++) { g.fillStyle = ["#7d9a68", "#8aa676", "#6f8c60"][i % 3]; g.beginPath(); g.arc(r() * 1024, 300 + r() * 60, 40 + r() * 46, 0, 7); g.fill(); }
  g.fillRect(0, 340, 1024, 172);
  for (let x = -20, i = 0; x < 1024; i++) { const w = 90 + r() * 70, h = 130 + r() * 120; g.fillStyle = walls[i % 6]; g.fillRect(x, 512 - h, w, h); g.fillStyle = "#8f8579"; g.fillRect(x - 4, 512 - h, w + 8, 9); g.fillStyle = "#5e6d78"; for (let k = 0; k < 3; k++) g.fillRect(x + 12 + k * (w / 3.2), 512 - h + 28, w / 6, 26); g.fillStyle = ["#b5463c", "#d0a63a", "#3f719c"][i % 3]; g.fillRect(x + 6, 512 - 70, w - 12, 14); g.fillStyle = "#4c4238"; g.fillRect(x + 12, 512 - 54, w - 24, 50); x += w + 5; }
  g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(214,222,228,0.28)"; g.fillRect(0, 0, 1024, 512);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; const m = new Mesh(new PlaneGeometry(40, 20), new MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4 })); m.position.set(36, 9.9, 4); m.rotation.y = -Math.PI / 2; return m;
}

/** Windows and shop fronts with the light on, for the street at night; they sit just in front of the houses' own. */
export function makeLamps() {
  const root = new Group(), all: { m: MeshBasicMaterial; i: number; x: number }[] = [], warm = [0xffd48a, 0xffe3b0, 0xffc070];
  for (let k = -1; k <= 1; k++) for (let i = 0; i < 6; i++) {
    const x = k * LOOP - LOOP / 2 + 4 + i * 8, z = -7.2, tall = i % 3 === 1, add = (w: number, h: number, px: number, py: number, pz: number) => { const m = new MeshBasicMaterial({ color: warm[all.length % 3] }); const p = new Mesh(new PlaneGeometry(w, h), m); p.position.set(px, py, pz); root.add(p); all.push({ m, i: all.length, x: px }); };
    add(4.2, 1.0, x - 0.6, 1.85, z + 2.42); if (tall) for (let j = 0; j < 3; j++) add(1.02, 1.12, x - 2.2 + j * 2.2, 4.5, z + 2.33);
  }
  const base = all.map((a) => a.m.color.clone());
  /** How bright each one is, 0..1, by its number and place along the street. */
  return { root, set: (f: (i: number, x: number) => number) => all.forEach((a, n) => { const k = clamp(f(a.i, a.x + root.parent!.position.x)); a.m.color.copy(base[n]).multiplyScalar(0.015 + 0.985 * k); }) };
}
