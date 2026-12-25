// Bebang's X-ray: the cutaway engine drawn as an X-ray film on a light box, with its oil in colour. New oil is a gold film that
// keeps running down the wall; old oil is lumps that hardly move, and the piston rubs.
import { AdditiveBlending, BoxGeometry, Color, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, type Object3D, PlaneGeometry, Scene, ShaderMaterial, SphereGeometry } from "three";
import { Engine } from "../moto-muffler/engine";
import { canvasTex, clamp, mix, Puffs, ramp, rnd } from "../moto-muffler/util";
import { AT, CUTS } from "./cues";

const bone = (k: number) => new ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending, side: DoubleSide, uniforms: { k: { value: k } },
  vertexShader: "varying vec3 n; varying vec3 v; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; v = -p.xyz; gl_Position = projectionMatrix * p; }",
  fragmentShader: "uniform float k; varying vec3 n; varying vec3 v; void main(){ float f = 1. - abs(dot(normalize(n), normalize(v))); gl_FragColor = vec4(vec3(.5, .76, 1.) * k * (.10 + .9 * f * f), 1.); }" });
const N = 150, R = 0.86;
export function makeXray(moving: Object3D, still: Object3D) {
  const s = new Scene(), rig = new Group(), e = new Engine(moving, still), hot = new Puffs(12, true), red = new Puffs(8, false); s.background = new Color(0x0a0f14);
  e.root.traverse((o) => { const m = o as Mesh; if (!m.isMesh) return; m.material = bone(/crankcase|cylinder|head|boss|stub/.test(m.name) ? 0.34 : 0.62); m.castShadow = m.receiveShadow = false; if ((o as InstancedMesh).isInstancedMesh) o.visible = false; }); e.light.visible = false;
  const film = new Mesh(new PlaneGeometry(9.6, 14.4), new MeshBasicMaterial({ toneMapped: false, map: canvasTex(960, 1440, (g) => {
    g.fillStyle = "#dfeef4"; g.fillRect(0, 0, 960, 1440); g.fillStyle = "#0a1420"; g.beginPath(); g.roundRect(56, 56, 848, 1328, 30); g.fill(); const r = g.createRadialGradient(480, 760, 60, 480, 760, 720); r.addColorStop(0, "rgba(70,120,165,.55)"); r.addColorStop(1, "rgba(70,120,165,0)"); g.fillStyle = r; g.beginPath(); g.roundRect(56, 56, 848, 1328, 30); g.fill();
    g.fillStyle = "#e9f6ff"; g.font = "700 46px 'Courier New', monospace"; g.fillText("BEBANG, 125cc", 190, 1316); g.fillText("MAKINA", 190, 1262); g.font = "900 92px Arial"; g.fillText("L", 710, 1320); const q = rnd(9); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(200,225,245,${q() * 0.06})`; g.fillRect(56 + q() * 848, 56 + q() * 1328, 2, 2); } g.fillStyle = "#b9c2c6"; for (const x of [250, 650]) g.fillRect(x, 0, 60, 74); }) })); film.position.set(0, 1.9, -2.2);
  const wall = (x: number) => { const m = new Mesh(new BoxGeometry(0.05, 2.5, 1.2), new MeshBasicMaterial({ color: 0xffb52e, transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false, toneMapped: false })); m.position.set(x, 2.65, 0); rig.add(m); return m; }, walls = [wall(-0.9), wall(0.9)];
  const mat = new MeshBasicMaterial({ toneMapped: false, transparent: true, depthTest: false }), drops = new InstancedMesh(new SphereGeometry(1, 16, 12), mat, N), m4 = new Matrix4(), q = rnd(12), seed = Array.from({ length: N }, () => [q(), q(), q(), q()]); drops.frustumCulled = false; drops.renderOrder = 5; const c = new Color(), gold = new Color(0xffc23a), mud = new Color(0x7a4a1e); for (let i = 0; i < N; i++) drops.setColorAt(i, gold); rig.add(e.root, drops, red.root, hot.root); s.add(film, rig);
  return { scene: s, set(t: number) {
    const bad = ramp(t, AT.old, AT.old + 0.5), rub = ramp(t, AT.rub - 0.1, AT.rub + 0.35), a0 = t - CUTS.xray, th = 7.5 * a0 - bad * 1.1 * Math.max(0, t - AT.old) + rub * 0.12 * Math.sin(t * 40), py = Engine.pistonY(th); e.set(th, t, 0, 1.5 * rub, 0.5 + 0.5 * Math.sin(th / 2), () => 0); rig.position.x = rub * 0.018 * Math.sin(t * 83);
    for (const w of walls) (w.material as MeshBasicMaterial).opacity = 0.42 * (1 - bad);
    seed.forEach(([a, b, d, o], i) => { const old = bad > o, sp = old ? 0.05 : 0.45 + 0.5 * d, u = (b + a0 * sp) % 1, an = a * 6.283, y = mix(3.75, 0.9, u), clear = Math.abs(y - py - 0.2) < 0.45 && old && rub > 0.3, r = old ? 0.05 + 0.075 * d ** 2 : 0.022 + 0.026 * d, z = clear ? 0 : r; m4.makeScale(z * (old ? 1.2 : 0.8), z * (old ? 0.9 : 1.9), z); m4.setPosition(Math.cos(an) * R, y, Math.sin(an) * R * 0.9); drops.setMatrixAt(i, m4); drops.setColorAt(i, c.copy(old ? mud : gold).multiplyScalar(old ? 0.75 + 0.6 * d : 1)); }); drops.instanceMatrix.needsUpdate = true; drops.instanceColor!.needsUpdate = true;
    hot.begin(); red.begin(); const f = rub * (0.7 + 0.3 * Math.sin(t * 37)); for (const x of [-0.9, 0.9]) for (const dy of [-0.1, 0.25]) { red.put([x, py + dy, 0.4], 0.8, 0xff1808, 0.95 * clamp(f)); hot.put([x, py + dy, 0.42], 0.24, 0xffb060, 0.7 * clamp(f)); }
  } };
}
