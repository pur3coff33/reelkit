// The Philippines as an architect's clay model on a dark sea: each island a bevelled clay slab from its real (coarse)
// coastline, lit by one low, cool light from the west, fog over the far water; red pins rise out of the clay where the
// channel's cases happened. The same clay as Ozone's reconstruction (apps/ozone/recon/scene.ts), so the intro's dive from
// the islands into a film's own model reads as one world. One Islands is built per render tab and re-posed every frame.
import {
  ACESFilmicToneMapping, Color, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Fog, HalfFloatType, HemisphereLight,
  Mesh, MeshStandardMaterial, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PointLight, Scene, Shape, SphereGeometry,
  SRGBColorSpace, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget,
} from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { RINGS } from "../../src/kit/doc/geo";

/** World units are degrees of latitude; the model's centre is the archipelago's. North is −z, east is +x. */
const LON0 = 121.8, LAT0 = 12.6, K = Math.cos((LAT0 * Math.PI) / 180);
export const toWorld = ([lon, lat]: [number, number], y = 0): [number, number, number] => [(lon - LON0) * K, y, -(lat - LAT0)];

const CLAY = 0xe7e3db, SEA = 0x141a22, RED = 0xd8413a;
/** How tall each slab stands (the big islands a little prouder), and the pins at full height. */
const THICK = 0.09, PIN = 0.42;

export type IslandCam = { pos: [number, number, number]; look: [number, number, number]; fov: number };
/** `pins`: each case's rise (0 … 1) and glow (0 … 1). */
export type IslandPose = { cam: IslandCam; pins: { lonLat: [number, number]; rise: number; glow: number }[]; light?: number };

/** A ring as a smooth closed curve (Catmull-Rom, `n` points a side): the coarse coastline reads as drawn coast. */
function smoothRing(pts: [number, number][], n = 8): [number, number][] {
  const out: [number, number][] = [], m = pts.length;
  for (let i = 0; i < m; i++) {
    const p0 = pts[(i - 1 + m) % m], p1 = pts[i], p2 = pts[(i + 1) % m], p3 = pts[(i + 2) % m];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  return out;
}

export class Islands {
  renderer: WebGLRenderer;
  scene = new Scene();
  camera: PerspectiveCamera;
  private composer: EffectComposer;
  private sun = new DirectionalLight(0xdfe6f0, 2.4);
  private hemi = new HemisphereLight(0x8fa3bd, 0x0b0e12, 0.35);
  private pins: { stem: Mesh; head: Mesh; glow: PointLight; mat: MeshStandardMaterial }[] = [];

  constructor(canvas: HTMLCanvasElement, width: number, height: number, pinCount: number) {
    this.renderer = new WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(width, height, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFSoftShadowMap;
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.camera = new PerspectiveCamera(36, width / height, 0.05, 200);
    this.scene.background = new Color(0x07090c);
    this.scene.fog = new Fog(0x07090c, 9, 26);

    const clay = new MeshStandardMaterial({ color: CLAY, roughness: 0.93 });
    for (const [name, ring] of Object.entries(RINGS)) {
      const pts = smoothRing(ring as [number, number][]).map(([lon, lat]) => new Vector2((lon - LON0) * K, lat - LAT0));
      const depth = ["LUZON", "MINDANAO"].includes(name) ? THICK * 1.25 : THICK;
      const geo = new ExtrudeGeometry(new Shape(pts), { depth, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.05, bevelSegments: 3, curveSegments: 4 });
      geo.rotateX(-Math.PI / 2); // the shape's y (north) becomes −z; it rises along +y
      const m = new Mesh(geo, clay);
      m.castShadow = m.receiveShadow = true;
      this.scene.add(m);
    }
    const sea = new Mesh(new PlaneGeometry(80, 80), new MeshStandardMaterial({ color: SEA, roughness: 0.82, metalness: 0.05 }));
    sea.rotation.x = -Math.PI / 2;
    sea.position.y = -0.02;
    sea.receiveShadow = true;
    this.scene.add(sea);

    // One low light from the west-north-west: long shadows off every pin, the east coasts falling into shade.
    this.sun.position.set(-9, 3.2, -4);
    this.sun.target.position.set(0.5, 0, 0.5);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    Object.assign(this.sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 0.5, far: 30 });
    this.sun.shadow.bias = -0.0004;
    this.scene.add(this.sun, this.sun.target, this.hemi);

    for (let i = 0; i < pinCount; i++) {
      const mat = new MeshStandardMaterial({ color: RED, roughness: 0.5, emissive: new Color(RED), emissiveIntensity: 0.4 });
      const stem = new Mesh(new CylinderGeometry(0.011, 0.011, 1, 10), mat);
      const head = new Mesh(new SphereGeometry(0.045, 20, 14), mat);
      stem.castShadow = head.castShadow = true;
      const glow = new PointLight(RED, 0, 1.6, 1.6);
      this.scene.add(stem, head, glow);
      this.pins.push({ stem, head, glow, mat });
    }

    this.composer = new EffectComposer(this.renderer, new WebGLRenderTarget(width, height, { type: HalfFloatType, samples: 4 }));
    this.composer.setPixelRatio(1);
    this.composer.setSize(width, height);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.composer.addPass(new UnrealBloomPass(new Vector2(width, height), 0.55, 0.5, 0.8));
    this.composer.addPass(new OutputPass());
  }

  draw(p: IslandPose) {
    aim(this.camera, p.cam);
    this.sun.intensity = 2.4 * (p.light ?? 1);
    this.hemi.intensity = 0.35 * (p.light ?? 1);
    p.pins.forEach((pin, i) => {
      const o = this.pins[i];
      if (!o) return;
      const r = Math.max(0, Math.min(1, pin.rise)), h = PIN * r, [x, , z] = toWorld(pin.lonLat), base = THICK * 1.25 + 0.03;
      o.stem.visible = o.head.visible = r > 0.001;
      o.stem.scale.y = Math.max(0.001, h);
      o.stem.position.set(x, base + h / 2, z);
      o.head.position.set(x, base + h, z);
      o.mat.emissiveIntensity = 0.4 + 2.6 * pin.glow;
      o.glow.position.set(x, base + h, z);
      o.glow.intensity = r * (0.6 + 5 * pin.glow);
    });
    this.composer.render();
  }
}

export function aim(camera: PerspectiveCamera, c: IslandCam) {
  camera.position.set(...c.pos);
  camera.fov = c.fov;
  camera.updateProjectionMatrix();
  camera.lookAt(new Vector3(...c.look));
  camera.updateMatrixWorld();
}

/** Where a pin's head lands on the frame (px), for the typed labels drawn over the picture. */
export function screenOf(lonLat: [number, number], rise: number, c: IslandCam, w = 1920, h = 1080): [number, number] {
  const cam = new PerspectiveCamera(c.fov, w / h, 0.05, 200);
  aim(cam, c);
  const [x, , z] = toWorld(lonLat), v = new Vector3(x, THICK * 1.25 + 0.03 + PIN * Math.max(0, Math.min(1, rise)), z).project(cam);
  return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h];
}
