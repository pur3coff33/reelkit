// Turntable for one bike, with or without the rider on it. Run by garage.sh.
import { useLayoutEffect, useRef, useState } from "react";
import { ACESFilmicToneMapping, Box3, Color, DirectionalLight, GridHelper, HemisphereLight, Mesh, type Object3D, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, TextureLoader, Vector3, WebGLRenderer } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { AbsoluteFill, Composition, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { Rider } from "../../../moto-gas/rider";
import type { BikeModule } from "./types";
import { sit } from "./sit";

/** views: [azimuth°, elevation°, distance m, fov°, look y, look x]; azimuth 0 looks at the left side (front of the bike to the left), -90 at its nose, 90 at its tail, 180 at the right side. */
type P = { views: number[][]; rider?: boolean; grid?: boolean; turn?: number; paint?: number; bg?: string; w: number; h: number };
export const view = (mod: BikeModule) => {
  const One = ({ views, rider, grid, turn = 0, paint, bg = "#d8dce2", w: W, h: H }: P) => {
    const f = useCurrentFrame(), c = useRef<HTMLCanvasElement>(null), [h] = useState(() => delayRender("bike", { timeoutInMilliseconds: 110000 })), [info, setInfo] = useState(""), [az, el, d = 5, fov = 24, ly = 0.55, lx = 0] = views[f];
    useLayoutEffect(() => { (async () => {
      const g = new GLTFLoader(), A = (n: string) => staticFile(`assets/${n}`), r = new WebGLRenderer({ canvas: c.current!, antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H, false); r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap;
      const s = new Scene(); s.background = new Color(bg); s.environment = new PMREMGenerator(r).fromEquirectangular(await new HDRLoader().loadAsync(A("photo_studio_01.hdr"))).texture; s.environmentIntensity = 0.8; const l = new DirectionalLight(0xfff1dc, 2.6); l.position.set(-3, 5, 4); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, far: 14 }); l.shadow.normalBias = 0.01; s.add(l, new HemisphereLight(0xffffff, 0x8a8f99, 0.4)); const fl = new Mesh(new PlaneGeometry(20, 20), new ShadowMaterial({ opacity: 0.35 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; s.add(fl);
      const m = mod.make(mod.file ? (await g.loadAsync(A(`bikes/${mod.file}`))).scene : undefined); if (paint !== undefined) m.paint?.(paint); m.front.rotation.z = turn; m.rear.rotation.z = turn; s.add(m.root);
      const z = new Box3().setFromObject(m.root), q = z.getSize(new Vector3()); let n = 0, t = 0; m.root.traverse((o: Object3D) => { const x = o as Mesh; if (x.isMesh) { n++; t += (x.geometry.index?.count ?? x.geometry.attributes.position.count) / 3; } });
      if (rider) { const [b, he, de] = await Promise.all([g.loadAsync(A("rider.glb")), g.loadAsync(A("helmet.glb")), new TextureLoader().loadAsync(A("denim_fabric_nor_gl.jpg"))]), who = new Rider(b.scene, he.scene, de); s.add(who.root); who.pose(sit(m)); }
      if (grid) { const G = new GridHelper(4, 40, 0xcc0000, 0x888888); G.rotation.x = Math.PI / 2; G.position.set(0, 0, 0); s.add(G); }
      const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180, cam = new PerspectiveCamera(fov, W / H, 0.05, 80); cam.position.set(lx + d * Math.sin(a) * Math.cos(e), ly + d * Math.sin(e), d * Math.cos(a) * Math.cos(e)); cam.lookAt(lx, ly, 0); r.render(s, cam);
      setInfo(`az ${az} el ${el} | x ${z.min.x.toFixed(2)}…${z.max.x.toFixed(2)} y ${z.min.y.toFixed(3)}…${z.max.y.toFixed(2)} z ${z.min.z.toFixed(2)}…${z.max.z.toFixed(2)} | ${q.x.toFixed(2)} long | ${n} meshes ${Math.round(t / 1000)}k`); r.dispose(); continueRender(h);
    })().catch((e) => { setInfo(String(e)); continueRender(h); }); }, []);
    return <AbsoluteFill><canvas ref={c} style={{ width: W, height: H }} /><div style={{ position: "absolute", left: 6, top: 4, font: "700 14px Arial", color: "#c00" }}>{info}</div></AbsoluteFill>;
  };
  const Page = (p: P) => { const f = useCurrentFrame(); return <One key={f} {...p} />; };
  return () => <Composition id="bike" component={Page} fps={30} width={800} height={600} durationInFrames={1} defaultProps={{ views: [[0, 5]], w: 800, h: 600 } as P} calculateMetadata={({ props }) => ({ durationInFrames: props.views.length, width: props.w, height: props.h })} />;
};
