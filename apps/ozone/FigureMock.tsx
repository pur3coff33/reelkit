// Throwaway mock (2026-12-04): MakeHuman people in the reconstruction (the user: MakeHuman's grey bodies "perfect", "for
// example soldiers or any distinct characters please show a mock with them too"). people/build.py makes the cast,
// recon/people.ts poses them with our motions. Frame 0: the cast standing. Frame 1: the cast moving. Frame 2: a crowd
// in party light, eye level.
// Build: .state/tools/blender/blender.exe -b --python apps/ozone/people/build.py -- apps/ozone/out/people
// Stills: npx tsx apps/ozone/stills.ts ozone-figure-mock#0 ozone-figure-mock#1 ozone-figure-mock#2
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ACESFilmicToneMapping, Color, DirectionalLight, HemisphereLight, Matrix4, Mesh, MeshStandardMaterial, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, PointLight, Scene, WebGLRenderer,
} from "three";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { type Act, pose } from "./recon/motion";
import { loadPerson, makePerson, posePerson } from "./recon/people";

const IDS = ["bare-man", "soldier", "rescuer", "guard", "dj", "clubber-woman", "clubber-man", "student-woman", "older-man"] as const;
type Id = (typeof IDS)[number];
const NAMES: Record<Id, string> = {
  "bare-man": "Body", soldier: "Soldier", rescuer: "Rescuer", guard: "Guard", dj: "DJ",
  "clubber-woman": "Clubgoer", "clubber-man": "Clubgoer", "student-woman": "Student", "older-man": "Older man",
};
type Who = { id: Id; at: [number, number]; face: number; act: Act };

const t = 1.3;
const lineX = (i: number) => (i - 4) * 0.78;
const STAND: Who[] = IDS.map((id, i) => ({ id, at: [lineX(i), 0], face: 0.2, act: { motion: "idle", t, seed: 6 + i, variant: 0 } }));
const MOVE: Who[] = IDS.map((id, i) => ({
  id, at: [lineX(i), 0], face: [0.2, -0.6, 0.5, 0.9, 0.1, -0.2, 0.3, 0.2, 0.4][i],
  act: ([
    { motion: "idle", t, seed: 3, variant: 2 }, { motion: "walk", t, seed: 4 }, { motion: "kneel", t, seed: 5 },
    { motion: "push", t, seed: 41 }, { motion: "dj", t: 2, seed: 7, k: 0.8 }, { motion: "dance", t: 2.1, seed: 9, variant: 0 },
    { motion: "dance", t: 1.7, seed: 12, variant: 1 }, { motion: "idle", t, seed: 8, variant: 1 }, { motion: "idle", t, seed: 2, variant: 2 },
  ] as Act[])[i],
}));
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 7.7) * 43758.5453; return x - Math.floor(x); };
const CLUB: Id[] = ["clubber-woman", "clubber-man", "student-woman", "older-man", "dj"];
const CROWD: Who[] = Array.from({ length: 40 }, (_, i) => ({
  id: CLUB[i % CLUB.length], at: [(rnd(i) - 0.5) * 7, -rnd(i + 99) * 6 - 0.6],
  face: (rnd(i + 7) - 0.5) * 1.6 + Math.PI * (rnd(i + 3) < 0.2 ? 1 : 0),
  act: { motion: rnd(i + 5) < 0.65 ? "dance" : "idle", t: t + i * 0.37, seed: i + 1 },
}));

const SHEETS = [
  { people: STAND, crowd: false, cam: [0, 1.2, 8.4], look: [0, 0.9, 0], fov: 28, labels: true },
  { people: MOVE, crowd: false, cam: [0, 1.2, 8.4], look: [0, 0.9, 0], fov: 28, labels: true },
  { people: CROWD, crowd: true, cam: [0.4, 1.7, 2.4], look: [-0.2, 1.2, -4], fov: 46, labels: false },
] as const;

function build(gltfs: Map<Id, GLTF>, sheet: (typeof SHEETS)[number]) {
  const s = new Scene(), crowd = sheet.crowd;
  s.background = new Color(crowd ? 0x0b0a0c : 0x111316);
  const floor = new Mesh(new PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: crowd ? 0x8a847c : 0xd6d0c5, roughness: 1 }));
  floor.receiveShadow = true;
  s.add(floor);
  const key = new DirectionalLight(0xfff4e6, crowd ? 1.2 : 2.4);
  key.position.set(-4, 7, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  const rim = new DirectionalLight(crowd ? 0xff9a55 : 0xc9d6e8, crowd ? 2.2 : 1.4);
  rim.position.set(3, 4, -6);
  s.add(key, rim, new HemisphereLight(0xffffff, 0x6a6560, crowd ? 0.35 : 0.7));
  if (crowd) { const p = new PointLight(0xb85cc4, 30, 14, 1.4); p.position.set(-2, 3.5, -2); s.add(p); }
  for (const w of sheet.people) {
    const person = makePerson(gltfs.get(w.id)!), ps = pose(w.act);
    s.add(person.root);
    posePerson(person, ps.joints, ps.root, new Matrix4().makeTranslation(w.at[0], 0, w.at[1]).multiply(new Matrix4().makeRotationY(w.face)));
  }
  return s;
}

const LABEL: React.CSSProperties = { fontFamily: "Arial, sans-serif", fontSize: 22, letterSpacing: "0.1em", color: "rgba(235,235,235,0.85)", textTransform: "uppercase", position: "absolute", top: 70, transform: "translateX(-50%)", whiteSpace: "nowrap" };

export function FigureMock() {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const sheet = SHEETS[Math.min(frame, SHEETS.length - 1)];
  const [gltfs, setGltfs] = useState<Map<Id, GLTF> | null>(null);
  const [handle] = useState(() => delayRender("MakeHuman people"));
  useEffect(() => {
    Promise.all(IDS.map(async (id) => [id, await loadPerson(staticFile(`out/people/${id}.glb`))] as const))
      .then((list) => setGltfs(new Map(list)))
      .catch((e) => { console.error(e); continueRender(handle); });
  }, [handle]);
  useLayoutEffect(() => {
    if (!gltfs) return;
    const r = new WebGLRenderer({ canvas: ref.current!, antialias: true, preserveDrawingBuffer: true });
    r.setSize(width, height, false);
    r.toneMapping = ACESFilmicToneMapping;
    r.toneMappingExposure = sheet.crowd ? 1.15 : 1.0;
    r.shadowMap.enabled = true;
    r.shadowMap.type = PCFShadowMap;
    const cam = new PerspectiveCamera(sheet.fov, width / height, 0.05, 100);
    cam.position.set(sheet.cam[0], sheet.cam[1], sheet.cam[2]);
    cam.lookAt(sheet.look[0], sheet.look[1], sheet.look[2]);
    r.render(build(gltfs, sheet), cam);
    continueRender(handle);
    return () => r.dispose();
  }, [gltfs, sheet, width, height, handle]);
  const span = 2 * Math.tan((sheet.fov * Math.PI) / 360) * sheet.cam[2] * (width / height);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={width} height={height} style={{ width: "100%", height: "100%" }} />
      {sheet.labels && IDS.map((id, i) => <div key={id} style={{ ...LABEL, left: `${50 + (lineX(i) / span) * 100}%` }}>{NAMES[id]}</div>)}
    </AbsoluteFill>
  );
}
