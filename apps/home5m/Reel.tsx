// "₱5 million home": a Sculta-modelled house (assets/house.glb, source house.sculta) flown past at golden hour,
// five shots and an end card. Sculta's glb is Y-up in metres: sculta (x, y, z) is three (x, z, -y), so the house front
// faces +z, the carport is at +x (world x 1.5..4.5), the lot is x -5..5, z -7.5..7.5 (sculta y), the street beyond z 8.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ACESFilmicToneMapping, BoxGeometry, BufferAttribute, Color, DirectionalLight, DoubleSide, HemisphereLight, Fog, Group, Material, Mesh,
  MeshStandardMaterial, PCFSoftShadowMap, PMREMGenerator, PerspectiveCamera, PlaneGeometry, PointLight, Scene, SRGBColorSpace,
  Texture, Vector3, WebGLRenderer, WebGLRenderTarget,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { AbsoluteFill, Audio, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, loadNunito } from "../../src/kit/remotion/base";
import { ease, lerp, slam } from "../../src/kit/remotion/motion";
import { type Kind, skyTexture, surface } from "./textures";

export const FPS = 30;
export const SECONDS = 30;
/** Render at this multiple of the frame size and let the browser average it down: it calms thin slats and fence bars. */
const SS = 1.5;

type V3 = [number, number, number];
/** A camera move: from → to over the shot's own seconds, eased. */
type Shot = { from: number; to: number; pos0: V3; pos1: V3; look0: V3; look1: V3; fov: number };

export const SHOTS: Shot[] = [
  // 1 hook: the whole house and carport, high, dropping towards the front
  { from: 0, to: 3.6, pos0: [-10, 8, 21], pos1: [-7, 5, 17], look0: [-0.3, 2.8, 0], look1: [-0.3, 2.8, 0], fov: 50 },
  // 2 hero: from the street, high enough to see over the fence, sliding right
  { from: 3.6, to: 8.4, pos0: [-6, 3.8, 17], pos1: [-0.5, 4.0, 16], look0: [-1.4, 3.0, 0], look1: [-0.4, 3.2, 0], fov: 50 },
  // 3 carport through the gate, from the front right
  { from: 8.4, to: 13.2, pos0: [8.5, 2.3, 16.5], pos1: [6.5, 2.6, 13], look0: [2.6, 1.7, 2], look1: [2.6, 1.9, 2], fov: 50 },
  // 4 timber slats, rising up the facade
  { from: 13.2, to: 18, pos0: [0.5, 4.6, 11], pos1: [0.5, 6.2, 10.5], look0: [-2.4, 4.4, 0], look1: [-2.4, 5.0, 0], fov: 50 },
  // 5 aerial orbit over the lot, never straight down
  { from: 18, to: 23.4, pos0: [-17, 17, 20], pos1: [15, 17, 21], look0: [-0.5, 0.5, 0], look1: [-0.5, 0.5, 0], fov: 50 },
  // 6 end: slow dusk pull-back with the porch lamp on, house high in frame for the price card
  { from: 23.4, to: 30, pos0: [-4, 3.6, 17], pos1: [-8, 4.6, 23], look0: [-1.2, -0.4, 0], look1: [-1.2, -0.2, 0], fov: 50 },
];

const mix = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

function shotAt(sec: number) {
  const s = SHOTS.find((x) => sec >= x.from && sec < x.to) ?? SHOTS[SHOTS.length - 1];
  const t = Math.min(1, Math.max(0, (sec - s.from) / (s.to - s.from)));
  const e = t * t * (3 - 2 * t) * 0.35 + t * 0.65; // mostly steady drift, a little ease
  return { pos: mix(s.pos0, s.pos1, e), look: mix(s.look0, s.look1, e), fov: s.fov };
}

// ---- materials: glb material name → how it looks ----

type Spec = { kind?: Kind; size?: number; rough: number; metal?: number; bump?: number; side?: boolean };
const SPEC: Record<string, Spec> = {
  plaster: { kind: "plaster", size: 3, rough: 0.92, bump: 0.5 },
  perimeter: { kind: "plaster", size: 3, rough: 0.92, bump: 0.5 },
  plinth: { kind: "concrete", size: 1.5, rough: 0.9, bump: 1 },
  slab: { kind: "concrete", size: 2, rough: 0.9, bump: 0.8 },
  fascia: { kind: "plaster", size: 3, rough: 0.85, bump: 0.4 },
  concrete: { kind: "concrete", size: 2, rough: 0.9, bump: 0.8 },
  kerb: { kind: "concrete", size: 2, rough: 0.9, bump: 0.8 },
  pavers: { kind: "tile", size: 1.2, rough: 0.85, bump: 0.8 },
  tile: { kind: "tile", size: 1.2, rough: 0.55, bump: 0.8 },
  timber: { kind: "wood", size: 0.9, rough: 0.6, bump: 0.8 },
  door: { kind: "wood", size: 0.9, rough: 0.55, bump: 0.8 },
  grass: { kind: "grass", size: 2.2, rough: 1, bump: 1.2 },
  leaf: { kind: "leaf", size: 1.1, rough: 0.9, bump: 1.0 },
  hedge: { kind: "leaf", size: 0.8, rough: 0.9, bump: 1.0 },
  shrub: { kind: "leaf", size: 0.8, rough: 0.9, bump: 1.0 },
  palm: { kind: "leaf", size: 0.8, rough: 0.7, bump: 0.6, side: true },
  trunk: { kind: "bark", size: 1.2, rough: 0.95, bump: 1.2 },
  asphalt: { kind: "asphalt", size: 2.5, rough: 0.95, bump: 0.8 },
  line: { rough: 0.9 },
  soil: { rough: 1 },
  roof: { rough: 0.4, metal: 0.55 },
  frame: { rough: 0.4, metal: 0.6 },
  steel: { rough: 0.3, metal: 1 },
  gate: { rough: 0.4, metal: 0.7 },
  appliance: { rough: 0.5, metal: 0.1 },
};

/** Box-maps every triangle in world metres: UVs from the two axes across its dominant normal. */
function boxUV(mesh: Mesh, size: number) {
  mesh.updateWorldMatrix(true, false);
  const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), n = new Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld);
    b.fromBufferAttribute(p, i + 1).applyMatrix4(mesh.matrixWorld);
    c.fromBufferAttribute(p, i + 2).applyMatrix4(mesh.matrixWorld);
    n.crossVectors(b.clone().sub(a), c.clone().sub(a));
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    [a, b, c].forEach((q, k) => {
      const [u, v] = ay >= ax && ay >= az ? [q.x, q.z] : az >= ax ? [q.x, q.y] : [q.z, q.y];
      uv[(i + k) * 2] = u / size;
      uv[(i + k) * 2 + 1] = v / size;
    });
  }
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  mesh.geometry = g;
}

function dress(old: Material, mesh: Mesh): Material {
  const m = old as MeshStandardMaterial, name = m.name;
  if (name === "glass") {
    return Object.assign(new MeshStandardMaterial({ color: 0xbfe0f0, metalness: 1, roughness: 0.04, transparent: true, opacity: 0.5, side: DoubleSide, envMapIntensity: 1.3 }), { name, depthWrite: false });
  }
  if (name === "interior") return new MeshStandardMaterial({ name, color: 0x15181d, roughness: 0.9, emissive: new Color(1, 0.7, 0.38), emissiveIntensity: 0 });
  if (name === "lamp") return new MeshStandardMaterial({ name, color: 0xfff0c8, emissive: new Color(1, 0.8, 0.45), emissiveIntensity: 2 });
  const s = SPEC[name] ?? { rough: m.roughness ?? 0.8, metal: m.metalness ?? 0 };
  const out = new MeshStandardMaterial({ name, color: m.color, roughness: s.rough, metalness: s.metal ?? 0, side: s.side ? DoubleSide : undefined });
  if (s.kind) {
    const t = surface(s.kind);
    out.map = t.map; out.bumpMap = t.bump; out.bumpScale = (s.bump ?? 0.6) * 1.5;
    boxUV(mesh, s.size ?? 2);
  }
  return out;
}

function groundMaterial(color: number, kind: Kind, size: number, extent: number) {
  const t = surface(kind);
  const m = new MeshStandardMaterial({ color, roughness: 1, map: t.map, bumpMap: t.bump, bumpScale: 1.5 });
  const g = new PlaneGeometry(extent, extent);
  const uv = g.attributes.uv as BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (extent / size), uv.getY(i) * (extent / size));
  return { m, g };
}

/** Neighbours: plain boxes with a flat dark roof, enough to make the lot a street rather than an island. */
function neighbours(): Group {
  const grp = new Group();
  const wall = surface("plaster");
  const walls = new MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.92, map: wall.map, bumpMap: wall.bump, bumpScale: 0.6 });
  const roof = new MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.5, metalness: 0.4 });
  for (const [x, z, w, d, h] of [[-13, -1.5, 7, 7, 6.4], [13.5, 2, 8, 7, 3.4], [-16, 12, 7, 6, 3.2], [15, 14, 6, 6, 6.2]] as const) {
    const body = new Mesh(new BoxGeometry(w, h, d), walls);
    body.position.set(x, h / 2, z);
    const cap = new Mesh(new BoxGeometry(w + 0.6, 0.3, d + 0.6), roof);
    cap.position.set(x, h + 0.15, z);
    for (const o of [body, cap]) { o.castShadow = o.receiveShadow = true; grp.add(o); }
  }
  return grp;
}

export function Reel({ step = 1, music = false }: { step?: number; music?: boolean }) {
  const frame = useCurrentFrame() * step;
  const { width, height } = useVideoConfig();
  const sec = frame / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const [house, setHouse] = useState<Group | null>(null);
  const [handle] = useState(() => delayRender("house.glb"));
  type St = { hemi: HemisphereLight; r: WebGLRenderer; cam: PerspectiveCamera; sun: DirectionalLight; porch: PointLight; carport: PointLight; scene: Scene; pm: PMREMGenerator; env: WebGLRenderTarget | null; sky: Texture | null; at: number; interior: MeshStandardMaterial[]; lamps: MeshStandardMaterial[] };
  const state = useRef<St | null>(null);

  useEffect(() => {
    void loadNunito();
    new GLTFLoader().loadAsync(staticFile("assets/house.glb")).then((g) => setHouse(g.scene)).catch((e) => { console.error(e); continueRender(handle); });
  }, [handle]);

  useLayoutEffect(() => {
    if (!house) return;
    if (!state.current) {
      const r = new WebGLRenderer({ canvas: ref.current!, antialias: true, preserveDrawingBuffer: true });
      r.setSize(width * SS, height * SS, false);
      r.toneMapping = ACESFilmicToneMapping;
      r.shadowMap.enabled = true;
      r.shadowMap.type = PCFSoftShadowMap;
      const scene = new Scene();
      const sun = new DirectionalLight(0xffd9a8, 3);
      sun.castShadow = true;
      sun.shadow.mapSize.set(3072, 3072);
      Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 120 });
      sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
      const porch = new PointLight(0xffb866, 0, 9, 2); porch.position.set(-0.6, 2.4, 4.4);
      const carport = new PointLight(0xffb866, 0, 8, 2); carport.position.set(3.35, 2.6, 2.2);
      const hemi = new HemisphereLight(0xffb080, 0x504050, 0);
      scene.add(sun, sun.target, porch, carport, hemi);
      const interior: MeshStandardMaterial[] = [], lamps: MeshStandardMaterial[] = [];
      house.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        const name = (o.material as Material).name;
        o.material = dress(o.material as Material, o);
        const glassy = name === "glass";
        o.castShadow = !glassy && name !== "interior";
        o.receiveShadow = !glassy;
        if (glassy) o.renderOrder = 5;
        if (name === "interior") interior.push(o.material as MeshStandardMaterial);
        if (name === "lamp") lamps.push(o.material as MeshStandardMaterial);
      });
      scene.add(house);
      const gnd = groundMaterial(0x7b9a56, "grass", 4, 500);
      const ground = new Mesh(gnd.g, gnd.m);
      ground.rotation.x = -Math.PI / 2; ground.position.y = -0.26; ground.receiveShadow = true;
      scene.add(ground, neighbours());
      state.current = { hemi, r, cam: new PerspectiveCamera(50, width / height, 0.1, 500), sun, porch, carport, scene, pm: new PMREMGenerator(r), env: null, sky: null, at: -1, interior, lamps };
    }
    const S = state.current;
    const { r, cam, sun, scene } = S;
    // golden hour all through, deepening into dusk in the last shot
    const dusk = ease(frame, 23.0 * FPS, 27 * FPS);
    const el = lerp(24, 4, dusk) * (Math.PI / 180), hz = new Vector3(-0.55, 0, 0.83).normalize();
    const dir = new Vector3(hz.x * Math.cos(el), Math.sin(el), hz.z * Math.cos(el));
    sun.position.copy(dir).multiplyScalar(60);
    sun.color.set(0xfff0d8).lerp(new Color(0xff9a52), 0.5 + 0.5 * dusk);
    sun.intensity = lerp(3.2, 1.9, dusk);
    // the sky is redrawn only when it has moved enough to see; it is the background and the light the glass reflects
    if (Math.abs(dusk - S.at) > 0.02 || !S.sky) {
      const { texture, horizon } = skyTexture(dusk, [dir.x, dir.y, dir.z]);
      S.sky?.dispose(); S.env?.dispose();
      S.sky = texture; S.env = S.pm.fromEquirectangular(texture); S.at = dusk;
      scene.background = texture; scene.environment = S.env.texture;
      scene.fog = new Fog(new Color().setRGB(horizon[0] / 255, horizon[1] / 255, horizon[2] / 255, SRGBColorSpace), 60, 230);
    }
    scene.environmentIntensity = lerp(1.0, 0.85, dusk);
    scene.backgroundIntensity = lerp(1.0, 0.9, dusk);
    S.hemi.intensity = lerp(0, 1.3, dusk);
    const lampOn = ease(frame, 22.5 * FPS, 25.5 * FPS);
    S.porch.intensity = lerp(0, 45, lampOn); S.carport.intensity = lerp(0, 30, lampOn);
    S.interior.forEach((m) => { m.emissiveIntensity = lerp(0, 1.1, ease(frame, 23.2 * FPS, 26.5 * FPS)); });
    S.lamps.forEach((m) => { m.emissiveIntensity = lerp(1.2, 3.5, dusk); });
    const s = shotAt(sec);
    cam.fov = s.fov; cam.aspect = width / height; cam.updateProjectionMatrix();
    cam.position.set(...s.pos);
    cam.lookAt(new Vector3(...s.look));
    r.render(scene, cam);
    continueRender(handle);
  }, [house, frame, width, height, handle, sec]);

  return (
    <AbsoluteFill style={{ background: "#0b0a10" }}>
      <canvas ref={ref} width={width * SS} height={height * SS} style={{ width: "100%", height: "100%" }} />
      <Overlay frame={frame} />
      {music && <Audio src={staticFile("out/music.wav")} />}
    </AbsoluteFill>
  );
}

// ---- text ----

const HEAVY: React.CSSProperties = { fontFamily: FONT, fontWeight: 1000, color: "#fff", letterSpacing: "-0.02em", textShadow: "0 6px 30px rgba(20,10,0,0.55)" };

function Caption({ frame, at, until, children, y, size = 118, tag }: { frame: number; at: number; until: number; children: React.ReactNode; y: number; size?: number; tag?: string }) {
  const a = at * FPS, b = until * FPS;
  if (frame < a || frame > b + 8) return null;
  const k = slam(frame, a, FPS);
  const out = interpolate(frame, [b, b + 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", opacity: out, transform: `scale(${0.82 + 0.18 * k}) translateY(${(1 - k) * 30}px)` }}>
      {tag && <div style={{ ...HEAVY, fontSize: 40, fontWeight: 800, letterSpacing: "0.22em", color: "#ffd9a0", marginBottom: 14 }}>{tag}</div>}
      <div style={{ ...HEAVY, fontSize: size, lineHeight: 1.02 }}>{children}</div>
    </div>
  );
}

function Overlay({ frame }: { frame: number }) {
  const endA = 24.2 * FPS;
  const end = slam(frame, endA, FPS);
  // keep text out of the platform UI zones: top ~250 px, bottom ~350 px
  return (
    <AbsoluteFill>
      <Caption frame={frame} at={0.25} until={3.3} y={300} size={230} tag="THE BUDGET">₱5M</Caption>
      <Caption frame={frame} at={1.7} until={3.4} y={640} size={92}>buys <span style={{ color: "#ffd27a" }}>this</span></Caption>
      <Caption frame={frame} at={3.9} until={8.1} y={1180} size={104} tag="2 STOREYS">90 sqm of home</Caption>
      <Caption frame={frame} at={8.7} until={12.9} y={1180} size={104} tag="PARKING">Carport<br />for the car</Caption>
      <Caption frame={frame} at={13.5} until={17.7} y={1180} size={104} tag="THE LOOK">Timber-slat<br />facade</Caption>
      <Caption frame={frame} at={18.3} until={23.0} y={1180} size={104} tag="THE LOT">10 × 15 m,<br />room to grow</Caption>
      {frame >= endA && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1040, textAlign: "center", opacity: interpolate(frame, [endA, endA + 6], [0, 1], { extrapolateRight: "clamp" }), transform: `scale(${0.85 + 0.15 * end})` }}>
          <div style={{ ...HEAVY, fontSize: 200, lineHeight: 1 }}>₱5M</div>
          <div style={{ ...HEAVY, fontSize: 76, fontWeight: 800, marginTop: 10 }}>Would you live here?</div>
          <div style={{ ...HEAVY, fontSize: 32, fontWeight: 600, marginTop: 26, opacity: 0.75, letterSpacing: "0.06em" }}>Concept design. Real costs vary by site.</div>
        </div>
      )}
    </AbsoluteFill>
  );
}
