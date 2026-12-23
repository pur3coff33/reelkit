// "How Engine Oil Works Inside a Motorcycle Engine" — 32 s, 9:16, 30 fps.
// Cutaway 4-stroke single-cylinder motorcycle engine modelled in Sculta (engine_static.glb + engine_moving.glb),
// rigged in Three.js with exact slider-crank + 4-stroke valve + meshing gear kinematics and glowing golden oil flow.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ACESFilmicToneMapping, BoxGeometry, BufferAttribute, CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight,
  DoubleSide, Fog, Group, HemisphereLight, InstancedMesh, Material, Matrix4, Mesh, MeshStandardMaterial, Object3D,
  PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Scene, SphereGeometry,
  Texture, Vector3, WebGLRenderer, WebGLRenderTarget,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, loadNunito } from "../../src/kit/remotion/base";
import { lerp, slam } from "../../src/kit/remotion/motion";
import { SECONDS as LAYOUT_SECONDS, VOICE_TRACKS } from "./layout.gen";
import { type Kind, studioEnvTexture, surface } from "./textures";

export const FPS = 30;
export const SECONDS = LAYOUT_SECONDS;
/** Supersampling factor: keeps thin cooling fins and gear teeth crisp and flicker-free. */
const SS = 1.5;

// Kinematic constants matching engine_static.sculta & engine_moving.sculta
const R_CRANK = 0.72;
const L_ROD = 2.25;

type V3 = [number, number, number];
type Shot = {
  from: number;
  to: number;
  pos0: V3;
  pos1: V3;
  look0: V3;
  look1: V3;
  fov: number;
  focusLight: V3;
  rpmRate: number; // revolutions per second (visual slow-motion speed!)
};

// Camera choreography synced directly to the Taglish voice layout in layout.gen.ts
const [T1, T2, T3, T4, T5A, T5B, T6] = VOICE_TRACKS;
export const SHOTS: Shot[] = [
  // 1 (v1): Hero cutaway establishing reveal of the full running motorcycle engine
  { from: T1.from, to: T1.to, pos0: [-3.6, 3.0, 13.4], pos1: [2.6, 2.5, 12.2], look0: [0.35, 1.55, 0], look1: [0.35, 1.65, 0], fov: 44, focusLight: [0.0, 1.5, 2.2], rpmRate: 1.0 },
  // 2 (v2): Sump pan, pickup strainer & spinning brass gear oil pump
  { from: T2.from, to: T2.to, pos0: [-1.8, -0.95, 6.3], pos1: [-2.7, -0.35, 5.4], look0: [-0.85, -0.95, 0], look1: [-1.35, -0.45, 0], fov: 42, focusLight: [-1.35, -0.55, 1.7], rpmRate: 0.85 },
  // 3 (v3): Cutaway pleated oil filter & branching galleries
  { from: T3.from, to: T3.to, pos0: [-4.6, 0.85, 5.1], pos1: [-3.2, 1.25, 5.2], look0: [-2.05, 0.48, 0], look1: [-1.55, 0.65, 0], fov: 40, focusLight: [-2.25, 0.55, 1.7], rpmRate: 0.85 },
  // 4 (v4): Crankshaft bearings, connecting rod & piston oil-spray cooling
  { from: T4.from, to: T4.to, pos0: [-1.5, 1.6, 6.8], pos1: [1.4, 2.1, 6.4], look0: [0.0, 1.55, 0], look1: [0.0, 1.75, 0], fov: 42, focusLight: [0.0, 1.45, 2.0], rpmRate: 0.72 },
  // 5a (v5a): Top-end overhead cam, lobes & bouncing valve springs
  { from: T5A.from, to: T5A.to, pos0: [-1.4, 4.75, 5.7], pos1: [1.2, 4.65, 5.4], look0: [0.0, 4.35, 0], look1: [0.0, 4.25, 0], fov: 40, focusLight: [0.0, 4.6, 1.8], rpmRate: 0.85 },
  // 5b (v5b): Motorcycle wet multi-plate clutch & meshing transmission gearbox
  { from: T5B.from, to: T5B.to, pos0: [2.8, 0.85, 6.0], pos1: [4.2, 0.45, 5.5], look0: [1.75, 0.0, 0], look1: [1.95, -0.15, 0], fov: 42, focusLight: [1.9, 0.1, 1.8], rpmRate: 0.90 },
  // 6 (v6): Gravity drain & complete glowing closed-loop pull-back
  { from: T6.from, to: T6.to, pos0: [2.2, 2.2, 11.4], pos1: [-1.6, 2.4, 14.0], look0: [0.35, 1.40, 0], look1: [0.35, 1.15, 0], fov: 44, focusLight: [0.3, 1.1, 2.4], rpmRate: 1.0 },
];

const mixV3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

function shotAt(sec: number) {
  const s = SHOTS.find((x) => sec >= x.from && sec < x.to) ?? SHOTS[SHOTS.length - 1];
  const t = Math.min(1, Math.max(0, (sec - s.from) / (s.to - s.from)));
  const e = t * t * (3 - 2 * t) * 0.45 + t * 0.55;
  return { pos: mixV3(s.pos0, s.pos1, e), look: mixV3(s.look0, s.look1, e), fov: s.fov, focusLight: s.focusLight };
}

/** Continuous integrated crankshaft angle (radians) so engine speed smoothly slows during close-ups without jumps. */
function crankAngleAt(sec: number) {
  let angle = 0;
  for (const s of SHOTS) {
    if (sec <= s.from) break;
    const dt = Math.min(sec, s.to) - s.from;
    angle += dt * s.rpmRate * Math.PI * 2;
  }
  return angle;
}

// ---- material dressing ----
type Spec = { kind?: Kind; size?: number; rough: number; metal: number; bump?: number; env?: number };
const SPEC: Record<string, Spec> = {
  cast_alu: { kind: "cast", size: 1.8, rough: 0.36, metal: 0.84, bump: 0.04, env: 1.15 },
  dark_alu: { kind: "cast", size: 1.6, rough: 0.42, metal: 0.72, bump: 0.035, env: 1.0 },
  honed_steel: { kind: "honed", size: 1.2, rough: 0.22, metal: 0.95, bump: 0.03, env: 1.3 },
  machined_steel: { kind: "brushed", size: 1.1, rough: 0.19, metal: 0.96, bump: 0.025, env: 1.35 },
  forged_steel: { kind: "brushed", size: 1.3, rough: 0.25, metal: 0.94, bump: 0.03, env: 1.25 },
  piston_alu: { kind: "brushed", size: 1.0, rough: 0.20, metal: 0.93, bump: 0.02, env: 1.35 },
  clutch_steel: { kind: "brushed", size: 1.2, rough: 0.26, metal: 0.90, bump: 0.025, env: 1.25 },
  spring_steel: { rough: 0.28, metal: 0.92, env: 1.2 },
  chrome: { rough: 0.10, metal: 1.0, env: 1.6 },
  brass: { kind: "brushed", size: 0.8, rough: 0.22, metal: 0.94, bump: 0.02, env: 1.45 },
  copper: { kind: "brushed", size: 0.9, rough: 0.22, metal: 0.94, bump: 0.02, env: 1.4 },
  exhaust_steel: { kind: "brushed", size: 1.2, rough: 0.30, metal: 0.88, bump: 0.03, env: 1.25 },
  filter_paper: { kind: "paper", size: 0.7, rough: 0.82, metal: 0.05, bump: 0.05, env: 0.6 },
  ceramic: { rough: 0.18, metal: 0.0, env: 1.0 },
  plinth: { kind: "plinth", size: 2.8, rough: 0.52, metal: 0.45, bump: 0.025, env: 0.9 },
};

function boxUV(mesh: Mesh, size: number) {
  mesh.updateWorldMatrix(true, false);
  const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), n = new Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i);
    b.fromBufferAttribute(p, i + 1);
    c.fromBufferAttribute(p, i + 2);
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

function dressMesh(mesh: Mesh) {
  const old = mesh.material as MeshStandardMaterial;
  const name = old.name;
  const s = SPEC[name] ?? { rough: old.roughness ?? 0.35, metal: old.metalness ?? 0.8, env: 1.1 };
  const mat = new MeshStandardMaterial({
    name,
    color: old.color.clone(),
    roughness: s.rough,
    metalness: s.metal,
    envMapIntensity: s.env ?? 1.1,
  });
  if (s.kind) {
    const t = surface(s.kind);
    mat.map = t.map;
    mat.bumpMap = t.bump;
    mat.bumpScale = s.bump ?? 0.03;
    boxUV(mesh, s.size ?? 1.5);
  }
  mesh.material = mat;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
}

// ---- Oil Flow Stream Paths (Three.js world coordinates!) ----
type StreamDef = {
  curve: CatmullRomCurve3;
  count: number;
  speed: number;
  radius: number;
  spread: number;
  stage: number; // 1=pickup/pump, 2=filter, 3=crank/piston, 4=top-end, 5=clutch/gears, 6=drain
};

function buildOilStreams(): StreamDef[] {
  const mk = (pts: V3[]) => new CatmullRomCurve3(pts.map((p) => new Vector3(...p)));
  return [
    // 1. Sump pool -> pickup strainer -> up suction pipe -> oil pump bottom
    {
      curve: mk([[-0.30, -1.65, -0.15], [-0.72, -1.68, -0.18], [-0.72, -1.25, -0.18], [-1.42, -0.96, -0.18], [-1.42, -0.64, -0.05]]),
      count: 26, speed: 0.42, radius: 0.052, spread: 0.025, stage: 1,
    },
    // 1b. Oil swept around outer edge of meshing pump gears (left side pressure channel)
    {
      curve: mk([[-1.42, -0.64, 0.02], [-1.74, -0.52, 0.04], [-1.74, -0.18, 0.04], [-1.42, -0.02, 0.02]]),
      count: 18, speed: 0.58, radius: 0.048, spread: 0.02, stage: 1,
    },
    // 2. Pump exit -> feed pipe -> entering cutaway pleated oil filter
    {
      curve: mk([[-1.42, -0.02, -0.10], [-1.74, 0.18, -0.12], [-2.02, 0.48, 0.06], [-2.32, 0.60, 0.10], [-2.52, 0.48, 0.06], [-2.28, 0.48, -0.16], [-1.52, 0.48, -0.16]]),
      count: 34, speed: 0.46, radius: 0.050, spread: 0.035, stage: 2,
    },
    // 3a. Clean gallery -> crankshaft main bearing & crankpin orbital feed
    {
      curve: mk([[-1.48, 0.46, -0.18], [-0.82, 0.25, -0.18], [-0.30, 0.04, -0.16], [0.0, 0.0, 0.04], [0.35, 0.18, 0.08], [0.0, 0.46, 0.08]]),
      count: 26, speed: 0.55, radius: 0.046, spread: 0.025, stage: 3,
    },
    // 3b. High-pressure piston cooling oil jet (dynamically clamped to moving piston underside in render loop!)
    {
      curve: mk([[-0.56, 0.85, -0.05], [-0.32, 1.38, 0.02], [-0.08, 1.88, 0.06], [0.04, 2.28, 0.04]]),
      count: 24, speed: 0.72, radius: 0.040, spread: 0.04, stage: 30, // stage 30 = dynamic piston underside jet
    },
    // 3c. Cylinder wall oil film mist along left & right honed liner (stays below piston crown!)
    {
      curve: mk([[-0.76, 1.25, 0.05], [-0.81, 1.85, 0.05], [-0.81, 2.45, 0.05], [-0.81, 2.85, 0.05]]),
      count: 14, speed: 0.35, radius: 0.032, spread: 0.018, stage: 31,
    },
    {
      curve: mk([[0.76, 1.25, 0.05], [0.81, 1.85, 0.05], [0.81, 2.45, 0.05], [0.81, 2.85, 0.05]]),
      count: 14, speed: 0.35, radius: 0.032, spread: 0.018, stage: 31,
    },
    // 4a. Top-end oil riser gallery climbing left of cylinder barrel into cylinder head
    {
      curve: mk([[-1.45, 0.65, -0.16], [-1.45, 1.75, -0.16], [-1.45, 3.10, -0.16], [-1.42, 4.22, -0.16], [-0.88, 4.66, -0.08], [-0.22, 4.86, 0.04], [0.32, 4.78, 0.04]]),
      count: 38, speed: 0.44, radius: 0.046, spread: 0.02, stage: 4,
    },
    // 4b. Oil showering over intake/exhaust valve springs & rocker chamber
    {
      curve: mk([[-0.35, 4.72, 0.08], [-0.52, 4.35, 0.10], [-0.58, 3.92, 0.08]]),
      count: 14, speed: 0.55, radius: 0.038, spread: 0.045, stage: 4,
    },
    {
      curve: mk([[0.28, 4.72, 0.08], [0.50, 4.35, 0.10], [0.56, 3.92, 0.08]]),
      count: 14, speed: 0.55, radius: 0.038, spread: 0.045, stage: 4,
    },
    // 5. Motorcycle wet-clutch & gearbox gallery branch + gear spray!
    {
      curve: mk([[0.15, 0.05, -0.16], [0.85, 0.18, -0.12], [1.45, 0.25, 0.06], [1.95, 0.05, 0.08], [2.48, -0.45, 0.06], [2.62, -0.95, 0.02]]),
      count: 34, speed: 0.48, radius: 0.048, spread: 0.055, stage: 5,
    },
    // 6a. Gravity return drain (right side from cylinder head down past barrel into sump)
    {
      curve: mk([[0.86, 4.20, -0.14], [1.02, 3.15, -0.14], [1.05, 1.90, -0.10], [0.95, 0.60, 0.02], [0.75, -0.65, 0.04], [0.65, -1.42, 0.0]]),
      count: 30, speed: 0.40, radius: 0.042, spread: 0.045, stage: 6,
    },
    // 6b. Gravity return drain from crankcase & wet clutch/gearbox back into sump pool
    {
      curve: mk([[1.68, -0.58, 0.05], [1.55, -1.05, 0.04], [1.32, -1.48, 0.0]]),
      count: 16, speed: 0.45, radius: 0.044, spread: 0.07, stage: 6,
    },
    {
      curve: mk([[0.05, -0.82, 0.06], [-0.08, -1.20, 0.04], [-0.15, -1.48, 0.0]]),
      count: 14, speed: 0.48, radius: 0.042, spread: 0.08, stage: 6,
    },
  ];
}

type Rig = {
  crankshaft: Object3D;
  conrod: Object3D;
  pistonGroup: Group;
  pumpGearTop: Object3D;
  pumpGearBot: Object3D;
  camshaft: Object3D;
  valveIn: Object3D;
  springIn: Object3D;
  valveEx: Object3D;
  springEx: Object3D;
  gearPrimary: Object3D;
  clutchBasket: Object3D;
  gearTransA: Object3D;
  gearTransB: Object3D;
  combustionLight: PointLight;
  combustionGlow: Mesh;
  sumpOil: Mesh;
  oilDrops: InstancedMesh;
  streams: StreamDef[];
  dropData: { streamIdx: number; phase: number; jx: number; jy: number; jz: number; scale: number }[];
};

export function Reel({ step = 1, music = false }: { step?: number; music?: boolean }) {
  const frame = useCurrentFrame() * step;
  const { width, height } = useVideoConfig();
  const sec = frame / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const [assets, setAssets] = useState<{ stat: Group; mov: Group } | null>(null);
  const [handle] = useState(() => delayRender("engine-glbs"));

  type St = {
    r: WebGLRenderer;
    cam: PerspectiveCamera;
    scene: Scene;
    focusLight: PointLight;
    pm: PMREMGenerator;
    env: WebGLRenderTarget;
    envTex: Texture;
    rig: Rig;
  };
  const state = useRef<St | null>(null);

  useEffect(() => {
    void loadNunito();
    const loader = new GLTFLoader();
    Promise.all([
      loader.loadAsync(staticFile("assets/engine_static.glb")),
      loader.loadAsync(staticFile("assets/engine_moving.glb")),
    ])
      .then(([s, m]) => setAssets({ stat: s.scene, mov: m.scene }))
      .catch((e) => {
        console.error(e);
        continueRender(handle);
      });
  }, [handle]);

  useLayoutEffect(() => {
    if (!assets) return;
    if (!state.current) {
      const r = new WebGLRenderer({ canvas: ref.current!, antialias: true, preserveDrawingBuffer: true });
      r.setSize(width * SS, height * SS, false);
      r.toneMapping = ACESFilmicToneMapping;
      r.toneMappingExposure = 1.15;
      r.shadowMap.enabled = true;
      r.shadowMap.type = PCFShadowMap;

      const scene = new Scene();
      scene.background = new Color("#11151d");
      scene.fog = new Fog("#11151d", 20, 46);

      const pm = new PMREMGenerator(r);
      const envTex = studioEnvTexture();
      const env = pm.fromEquirectangular(envTex);
      scene.environment = env.texture;
      scene.environmentIntensity = 1.15;

      // Studio 3-point + golden cutaway lighting
      const key = new DirectionalLight(0xfff4e4, 2.8);
      key.position.set(-5.5, 9.5, 11.5);
      key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048);
      Object.assign(key.shadow.camera, { left: -7, right: 7, top: 8, bottom: -5, near: 1, far: 30 });
      key.shadow.bias = -0.0005;
      key.shadow.normalBias = 0.04;

      const rimCool = new DirectionalLight(0x8ec5ff, 1.5);
      rimCool.position.set(8.5, 5.0, -4.5);

      const fillWarm = new DirectionalLight(0xffb866, 0.9);
      fillWarm.position.set(-6.0, -1.0, 5.0);

      const hemi = new HemisphereLight(0x88a2c4, 0x261d14, 0.65);

      // Dynamic amber accent light following the active oil stage
      const focusLight = new PointLight(0xf59e0b, 3.4, 7.0, 1.9);
      focusLight.position.set(0, 1.5, 2.2);

      // Subtle warm glow rising from the sump oil pool
      const sumpLight = new PointLight(0xd97706, 2.2, 5.2, 2.0);
      sumpLight.position.set(0.35, -1.35, 0.5);

      scene.add(key, rimCool, fillWarm, hemi, focusLight, sumpLight);

      // Dark studio floor catching soft shadows under the plinth
      const floorGeo = new PlaneGeometry(60, 60);
      const floorMat = new MeshStandardMaterial({ color: 0x0d1017, roughness: 0.78, metalness: 0.25 });
      const floor = new Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -3.29;
      floor.receiveShadow = true;
      scene.add(floor);

      // Dress static engine cutaway meshes
      const staticRoot = assets.stat.clone(true);
      staticRoot.traverse((o) => {
        if (o instanceof Mesh) dressMesh(o);
      });
      scene.add(staticRoot);

      // Extract & dress moving mechanical parts by name
      const getPart = (name: string): Object3D => {
        const found = assets.mov.getObjectByName(name);
        if (!found) throw new Error(`Missing moving part in engine_moving.glb: ${name}`);
        const clone = found.clone(true);
        clone.traverse((o) => {
          if (o instanceof Mesh) dressMesh(o);
        });
        return clone;
      };

      const crankshaft = getPart("crankshaft");
      crankshaft.position.set(0, 0, 0);
      scene.add(crankshaft);

      const conrod = getPart("conrod");
      scene.add(conrod);

      const pistonGroup = new Group();
      pistonGroup.add(getPart("piston"), getPart("piston_rings"), getPart("wrist_pin"));
      scene.add(pistonGroup);

      // Oil pump meshing brass gears inside figure-8 cavity (Sculta x=-1.42, y=0.10, z=-0.08 & -0.63)
      const pumpGearTop = getPart("pump_gear");
      pumpGearTop.position.set(-1.42, -0.08, -0.04);
      const pumpGearBot = getPart("pump_gear");
      pumpGearBot.position.set(-1.42, -0.63, -0.04);
      scene.add(pumpGearTop, pumpGearBot);

      // Overhead camshaft inside cylinder head cutaway
      const camshaft = getPart("camshaft");
      camshaft.position.set(0, 4.74, -0.04);
      scene.add(camshaft);

      // Angled Intake (left) & Exhaust (right) poppet valves + springs
      const makeValveUnit = (x: number, tiltZ: number) => {
        const g = new Group();
        g.position.set(x, 3.66, -0.02);
        g.rotation.z = tiltZ;
        const v = getPart("valve");
        const sp = getPart("valve_spring");
        g.add(v, sp);
        scene.add(g);
        return { v, sp };
      };
      const inUnit = makeValveUnit(-0.46, 0.30);
      const exUnit = makeValveUnit(0.46, -0.30);

      // Primary drive gear + Motorcycle wet clutch basket + meshing gearbox spur gears
      const gearPrimary = getPart("gear_primary");
      gearPrimary.position.set(0, 0, -0.52);
      scene.add(gearPrimary);

      const clutchBasket = getPart("clutch_basket");
      clutchBasket.position.set(1.36, 0.08, -0.26);
      scene.add(clutchBasket);

      const gearTransA = getPart("gear_trans_a");
      gearTransA.position.set(1.68, 0.08, 0.02);
      scene.add(gearTransA);

      const gearTransB = getPart("gear_trans_b");
      gearTransB.position.set(2.48, -0.53, 0.02);
      scene.add(gearTransB);

      // Combustion chamber glow mesh + light (pulses on 4-stroke Power stroke!)
      const combustionGlow = new Mesh(
        new CylinderGeometry(0.80, 0.80, 0.24, 32),
        new MeshStandardMaterial({
          color: 0xffb347,
          emissive: new Color(1.0, 0.42, 0.06),
          emissiveIntensity: 0,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        }),
      );
      combustionGlow.position.set(0, 3.42, -0.08);
      scene.add(combustionGlow);

      const combustionLight = new PointLight(0xff7722, 0, 4.5, 2.0);
      combustionLight.position.set(0, 3.45, 0.25);
      scene.add(combustionLight);

      // Rich glossy honey-amber engine oil reservoir sitting inside the cutaway sump pan
      const sumpOilGeo = new BoxGeometry(3.84, 0.60, 1.00, 18, 1, 6);
      const sumpOilMat = new MeshStandardMaterial({
        color: 0xc2650a,
        emissive: new Color(0.55, 0.22, 0.01),
        emissiveIntensity: 0.34,
        roughness: 0.06,
        metalness: 0.14,
        transparent: true,
        opacity: 0.84,
        side: DoubleSide,
        envMapIntensity: 1.6,
      });
      const sumpOil = new Mesh(sumpOilGeo, sumpOilMat);
      sumpOil.position.set(0.48, -1.70, -0.36);
      scene.add(sumpOil);

      // Luminous golden oil droplets flowing along every engine oil gallery spline
      const streams = buildOilStreams();
      const dropData: Rig["dropData"] = [];
      let seed = 1337;
      const rnd = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      streams.forEach((st, idx) => {
        for (let i = 0; i < st.count; i++) {
          dropData.push({
            streamIdx: idx,
            phase: i / st.count + (rnd() - 0.5) * (0.4 / st.count),
            jx: (rnd() - 0.5) * st.spread,
            jy: (rnd() - 0.5) * st.spread,
            jz: (rnd() - 0.5) * st.spread,
            scale: 0.72 + rnd() * 0.52,
          });
        }
      });

      const dropGeo = new SphereGeometry(1, 14, 12);
      const dropMat = new MeshStandardMaterial({
        color: 0xd97706,
        emissive: new Color(0.82, 0.34, 0.02),
        emissiveIntensity: 0.56,
        roughness: 0.05,
        metalness: 0.16,
        envMapIntensity: 1.7,
      });
      const oilDrops = new InstancedMesh(dropGeo, dropMat, dropData.length);
      oilDrops.castShadow = false;
      oilDrops.receiveShadow = false;
      scene.add(oilDrops);

      state.current = {
        r,
        cam: new PerspectiveCamera(44, width / height, 0.1, 100),
        scene,
        focusLight,
        pm,
        env,
        envTex,
        rig: {
          crankshaft,
          conrod,
          pistonGroup,
          pumpGearTop,
          pumpGearBot,
          camshaft,
          valveIn: inUnit.v,
          springIn: inUnit.sp,
          valveEx: exUnit.v,
          springEx: exUnit.sp,
          gearPrimary,
          clutchBasket,
          gearTransA,
          gearTransB,
          combustionLight,
          combustionGlow,
          sumpOil,
          oilDrops,
          streams,
          dropData,
        },
      };
    }

    const S = state.current;
    const { r, cam, scene, rig, focusLight } = S;

    // 1. Exact 4-stroke engine kinematics
    const theta = crankAngleAt(sec);
    const pinX = R_CRANK * Math.sin(theta);
    const pinY = R_CRANK * Math.cos(theta);
    const pistonY = pinY + Math.sqrt(L_ROD * L_ROD - pinX * pinX);
    const rodAngle = Math.asin(pinX / L_ROD);

    rig.crankshaft.rotation.z = -theta;
    rig.conrod.position.set(pinX, pinY, 0);
    rig.conrod.rotation.z = rodAngle;
    rig.pistonGroup.position.set(0, pistonY, 0);

    // Oil pump meshing gears
    rig.pumpGearTop.rotation.z = theta * 1.15;
    rig.pumpGearBot.rotation.z = -theta * 1.15 + Math.PI / 10;

    // Overhead camshaft at half crankshaft speed (true 4-stroke!)
    rig.camshaft.rotation.z = -theta * 0.5;

    // 4-stroke valve timing & combustion flash (720° cycle = 4*PI)
    const cycle = ((theta % (Math.PI * 4)) + Math.PI * 4) % (Math.PI * 4);
    const liftIn = cycle < Math.PI ? 0.22 * Math.pow(Math.sin(cycle), 2) : 0;
    const liftEx = cycle >= Math.PI * 3 ? 0.22 * Math.pow(Math.sin(cycle - Math.PI * 3), 2) : 0;

    rig.valveIn.position.y = -liftIn;
    rig.springIn.scale.y = 1 - liftIn * 0.55;
    rig.springIn.position.y = -liftIn * 0.12;

    rig.valveEx.position.y = -liftEx;
    rig.springEx.scale.y = 1 - liftEx * 0.55;
    rig.springEx.position.y = -liftEx * 0.12;

    // Power stroke combustion flash right after TDC at 2*PI
    let burn = 0;
    if (cycle >= Math.PI * 1.92 && cycle <= Math.PI * 2.75) {
      const u = (cycle - Math.PI * 1.92) / (Math.PI * 0.83);
      burn = Math.sin(u * Math.PI) * Math.exp(-u * 1.8);
    }
    const burnMat = rig.combustionGlow.material as MeshStandardMaterial;
    burnMat.emissiveIntensity = burn * 6.5;
    burnMat.opacity = burn * 0.82;
    rig.combustionLight.intensity = burn * 14.0;

    // Motorcycle wet clutch & gearbox meshing ratios
    rig.gearPrimary.rotation.z = -theta;
    const clutchAngle = theta * (16 / 28) + Math.PI / 28;
    rig.clutchBasket.rotation.z = clutchAngle;
    rig.gearTransA.rotation.z = clutchAngle;
    rig.gearTransB.rotation.z = -clutchAngle * (14 / 22) + Math.PI / 22;

    // 2. Animated golden oil droplets flowing through all galleries
    const mat4 = new Matrix4();
    const pos = new Vector3();
    const tan = new Vector3();
    const qDummy = new Object3D();

    rig.dropData.forEach((d, idx) => {
      const st = rig.streams[d.streamIdx];
      const u = ((d.phase + sec * st.speed) % 1 + 1) % 1;
      st.curve.getPointAt(u, pos);
      st.curve.getTangentAt(u, tan);

      // Dynamic piston-underside clamping so oil jet & liner film NEVER poke above the moving piston crown!
      let vis = 1;
      if (st.stage === 30) {
        const yMax = pistonY - 0.18;
        const yMin = 0.85;
        pos.y = lerp(yMin, yMax, u);
        pos.x = lerp(-0.56, 0.02, u);
        pos.z = lerp(-0.05, 0.04, Math.sin(u * Math.PI));
        tan.set(0.58, yMax - yMin, 0.02).normalize();
      } else if (st.stage === 31 && pos.y > pistonY + 0.10) {
        vis = 0;
      }

      // Gentle radial swirl inside sump/filter/clutch
      const wave = Math.sin(sec * 5.0 + idx * 1.3) * 0.015;
      qDummy.position.set(pos.x + d.jx + wave, pos.y + d.jy, pos.z + d.jz);
      qDummy.lookAt(pos.x + d.jx + tan.x, pos.y + d.jy + tan.y, pos.z + d.jz + tan.z);
      // Elongated glossy liquid droplet stretched slightly along flow tangent
      const edgeFade = Math.min(1, u * 10, (1 - u) * 10);
      const r0 = st.radius * d.scale * (0.45 + 0.55 * edgeFade) * vis;
      qDummy.scale.set(r0, r0, r0 * 1.75);
      qDummy.updateMatrix();
      mat4.copy(qDummy.matrix);
      rig.oilDrops.setMatrixAt(idx, mat4);
    });
    rig.oilDrops.instanceMatrix.needsUpdate = true;

    // Gentle living surface ripple on the sump oil reservoir
    const sumpPos = rig.sumpOil.geometry.attributes.position as BufferAttribute;
    for (let i = 0; i < sumpPos.count; i++) {
      const y = sumpPos.getY(i);
      if (y > 0.2) {
        const x = sumpPos.getX(i);
        const z = sumpPos.getZ(i);
        sumpPos.setY(i, 0.31 + Math.sin(x * 3.0 + sec * 5.0) * 0.022 + Math.cos(z * 5.0 - sec * 3.8) * 0.014);
      }
    }
    sumpPos.needsUpdate = true;
    rig.sumpOil.geometry.computeVertexNormals();

    // 3. Camera & stage spotlight
    const s = shotAt(sec);
    focusLight.position.set(...s.focusLight);
    cam.fov = s.fov;
    cam.aspect = width / height;
    cam.updateProjectionMatrix();
    cam.position.set(...s.pos);
    cam.lookAt(new Vector3(...s.look));
    r.render(scene, cam);
    continueRender(handle);
  }, [assets, frame, width, height, handle, sec]);

  // Smoothly duck background music under the Taglish narrator so the voice stays crystal clear
  const musicVol = (f: number) => {
    const t = f / FPS;
    for (const v of VOICE_TRACKS) {
      if (t >= v.voiceAt - 0.15 && t <= v.voiceAt + v.voiceDur + 0.15) return 0.15;
    }
    return 0.28;
  };

  return (
    <AbsoluteFill style={{ background: "#0c0f15" }}>
      <canvas ref={ref} width={width * SS} height={height * SS} style={{ width: "100%", height: "100%" }} />
      <Overlay frame={frame} />
      {music && <Audio src={staticFile("out/music.wav")} volume={musicVol} />}
      {music &&
        VOICE_TRACKS.map((v) => (
          <Sequence key={v.id} from={Math.round(v.voiceAt * FPS)}>
            <Audio src={staticFile(v.file)} volume={1.0} />
          </Sequence>
        ))}
    </AbsoluteFill>
  );
}

// ---- Clean Story Text (No HUDs, no badges, safe zone y=270..1480) ----

const HEAVY: React.CSSProperties = {
  fontFamily: FONT,
  fontWeight: 900,
  color: "#ffffff",
  letterSpacing: "-0.02em",
  textShadow: "0 8px 34px rgba(0, 0, 0, 0.85), 0 2px 10px rgba(0, 0, 0, 0.9)",
};

function Caption({
  frame,
  at,
  until,
  children,
  y,
  size = 86,
  tag,
}: {
  frame: number;
  at: number;
  until: number;
  children: React.ReactNode;
  y: number;
  size?: number;
  tag?: string;
}) {
  const a = at * FPS;
  const b = until * FPS;
  if (frame < a || frame > b + 8) return null;
  const k = slam(frame, a, FPS);
  const out = interpolate(frame, [b, b + 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: 56,
        right: 56,
        top: y,
        textAlign: "center",
        opacity: out,
        transform: `scale(${0.86 + 0.14 * k}) translateY(${(1 - k) * 26}px)`,
      }}
    >
      {tag && (
        <div
          style={{
            ...HEAVY,
            fontSize: 34,
            fontWeight: 800,
            letterSpacing: "0.22em",
            color: "#fbbf24",
            marginBottom: 12,
          }}
        >
          {tag}
        </div>
      )}
      <div style={{ ...HEAVY, fontSize: size, lineHeight: 1.06 }}>{children}</div>
    </div>
  );
}

function Overlay({ frame }: { frame: number }) {
  const endAt = T6.voiceAt + T6.voiceDur * 0.56;
  const endA = endAt * FPS;
  const endK = slam(frame, endA, FPS);
  const endOpacity = interpolate(frame, [endA, endA + 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill>
      {/* Subtle dark top & bottom studio gradient scrims so story captions always read effortlessly */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(8,10,16,0.72) 0%, rgba(8,10,16,0.34) 24%, rgba(8,10,16,0) 36%, rgba(8,10,16,0) 64%, rgba(8,10,16,0.42) 76%, rgba(8,10,16,0.78) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Shot 1 (v1): Hook */}
      <Caption frame={frame} at={T1.voiceAt} until={T1.to - 0.25} y={260} size={84} tag="SA LOOB NG MOTOR MO">
        Paano gumagana ang
        <br />
        <span style={{ color: "#fbbf24" }}>engine oil</span> sa 8,000 RPM?
      </Caption>
      <Caption frame={frame} at={T1.voiceAt + T1.voiceDur * 0.46} until={T1.to - 0.15} y={1355} size={56}>
        Isang manipis na layer lang ang pumipigil para di masira ang bakal
      </Caption>

      {/* Shot 2 (v2): Sump & Oil Pump */}
      <Caption frame={frame} at={T2.voiceAt} until={T2.to - 0.25} y={260} size={84} tag="STEP 1 · SUMP & PUMP">
        Hinihigop mula sa sump
      </Caption>
      <Caption frame={frame} at={T2.voiceAt + T2.voiceDur * 0.46} until={T2.to - 0.15} y={1355} size={58}>
        Dadaan sa strainer, tapos <span style={{ color: "#fbbf24" }}>pinapataas ang pressure</span>
      </Caption>

      {/* Shot 3 (v3): Oil Filter */}
      <Caption frame={frame} at={T3.voiceAt} until={T3.to - 0.25} y={260} size={84} tag="STEP 2 · OIL FILTER">
        Sinasala ang dumi at bakal
      </Caption>
      <Caption frame={frame} at={T3.voiceAt + T3.voiceDur * 0.48} until={T3.to - 0.15} y={1355} size={56}>
        Malinis na langis ang papasok sa mga <span style={{ color: "#fbbf24" }}>oil gallery</span>
      </Caption>

      {/* Shot 4 (v4): Crankshaft & Piston */}
      <Caption frame={frame} at={T4.voiceAt} until={T4.to - 0.25} y={255} size={82} tag="STEP 3 · CRANK & PISTON">
        Padulas sa crankshaft
      </Caption>
      <Caption frame={frame} at={T4.voiceAt + T4.voiceDur * 0.48} until={T4.to - 0.15} y={1345} size={56}>
        Ini-spray sa piston para hilahin ang <span style={{ color: "#fbbf24" }}>init ng combustion</span>
      </Caption>

      {/* Shot 5a (v5a): Top End Cam & Valves */}
      <Caption frame={frame} at={T5A.voiceAt} until={T5A.to - 0.2} y={255} size={80} tag="STEP 4 · CYLINDER HEAD">
        Padulas sa camshaft at valves
      </Caption>

      {/* Shot 5b (v5b): Motorcycle Wet Clutch & Gearbox */}
      <Caption frame={frame} at={T5B.voiceAt} until={T5B.to - 0.2} y={1315} size={70} tag="STEP 5 · WET CLUTCH & GEARS">
        Parehong langis sa <span style={{ color: "#fbbf24" }}>clutch at gearbox</span>
      </Caption>

      {/* Shot 6 (v6): Drain & Closing */}
      <Caption frame={frame} at={T6.voiceAt} until={endAt - 0.15} y={260} size={74} tag="TULOY-TULOY NA IKOT">
        Babalik ulit sa sump —<br />
        <span style={{ color: "#fbbf24" }}>ilang beses kada minuto</span>
      </Caption>

      {frame >= endA && (
        <div
          style={{
            position: "absolute",
            left: 56,
            right: 56,
            top: 1225,
            textAlign: "center",
            opacity: endOpacity,
            transform: `scale(${0.86 + 0.14 * endK})`,
          }}
        >
          <div style={{ ...HEAVY, fontSize: 36, fontWeight: 800, letterSpacing: "0.18em", color: "#fbbf24", marginBottom: 14 }}>
            PADULAS · PALAMIG · LINIS · PROTEKTA
          </div>
          <div style={{ ...HEAVY, fontSize: 78, lineHeight: 1.06 }}>Mag-change oil sa tamang oras.</div>
        </div>
      )}
    </AbsoluteFill>
  );
}
