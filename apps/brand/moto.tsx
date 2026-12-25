// The page's art since the motorcycle shorts: their rider and rooster, posed on the muffler film's own set.
//   npx remotion still apps/brand/moto.tsx moto-profile apps/brand/out/moto-profile.png --public-dir apps/moto-muffler --gl=angle
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Composition, continueRender, delayRender, registerRoot } from "remotion";
import { ACESFilmicToneMapping, type MeshBasicMaterial, PCFShadowMap, Vector3, WebGLRenderer } from "three";
import { FONT } from "../../src/kit/remotion/base";
import { aim, build, DOWN, load, MIRROR, ride, stand } from "../moto-muffler/Reel";
import { makePump, SHOPS } from "../moto-gas/props";
import type { V3 } from "../moto-muffler/util";

type Rig = ReturnType<typeof build>;
type Shot = { w: number; h: number; pos: V3; look: V3; fov: number; /** where on the street; none = studio */ street?: number; blur?: number; bg?: string; act: (R: Rig) => void };
const P = Math.PI;

const SHOTS: Record<string, Shot> = {
  // The rooster on the rider's helmet: two shapes that still read at 40 px.
  profile: {
    w: 1080, h: 1080, pos: [-2.6, 1.8, 1.75], look: [-0.015, 1.7, 0], fov: 12.6, bg: "radial-gradient(circle at 50% 42%, #7fd0dc 0%, #1f8aa3 62%, #14657c 100%)",
    act(R) { stand(R.rider, [0, 0, 0], 0.12, { nod: 0.02 }); R.cockS.root.scale.setScalar(0.86); R.cockS.pose({ at: [0.03, 1.59, 0], turn: 0.35, sit: 0.55, pitch: 0.1 }); aim(R.key, [0, 1.7, 0], [-3.2, 3.4, 3.6], 0.8); },
  },
  // What matters sits in the middle 600 px: computers cut the top and bottom, and the profile picture covers the lower left.
  cover: {
    w: 1640, h: 924, pos: [-5.2, 1.35, 4.6], look: [0.35, 0.9, -0.2], fov: 27, street: 4.9, blur: 9,
    act(R) {
      const B = R.bikes; B.sniper.set([0.45, 0, -0.09], 0.05); ride(R.rider, B.sniper, { footL: DOWN, footR: MIRROR(DOWN), turn: 0.45, nod: 0.02 });
      B.gix.set([1.27, 0, 0.86], 0.05); B.pulsar.set([2.0, 0, 1.72], 0.05);
      R.cock.root.scale.setScalar(1.35); R.cock.pose({ at: [-0.8, 0, -0.35], turn: 0.55, pitch: -0.05 }); aim(R.sunF, [0.8, 0.6, 0.6], [-3.4, 6.2, 4.9], 3.6);
    },
  },
  // The meme, top: prices went down twice.
  down: {
    w: 1080, h: 600, pos: [-3.3, 1.25, 4.3], look: [0.12, 1.12, -0.1], fov: 27, street: 17.5, blur: 8,
    act(R) {
      const pump = makePump(SHOPS[0]); pump.position.set(1.25, 0, -0.25); R.fore.add(pump);
      stand(R.rider, [0.1, 0, 0.1], 0.5, { handL: [-0.2, 1.86, 0.5], handR: [-0.2, 1.86, -0.5], nod: -0.15, lean: -0.04, grip: 0.9, footL: [-0.05, 0, 0.17], footR: [0.05, 0, -0.17] });
      R.cock.root.scale.setScalar(1.35); R.wear.wear("hat"); R.cock.pose({ at: [-0.75, 0.16, 0.55], turn: 0.7, pitch: -0.3, run: 0.8, cycle: 1.1 }); R.confetti.rain(5, 0, 3.4, 3); aim(R.sunF, [0, 0.8, 0], [-3.4, 6.2, 4.9], 2.6);
    },
  },
  // The meme, bottom: now the rider is the engine.
  up: {
    w: 1080, h: 600, pos: [-3.1, 1.25, 4.6], look: [0.25, 0.9, 0], fov: 26, street: 25.5, blur: 8,
    act(R) {
      const N = R.bikes.sniper; N.set([-0.3, 0, 0], 0.05);
      stand(R.rider, [1.12, 0, 0.02], 0.03, { hip: [0.06, 0.8, 0], lean: 0.85, nod: 0.5, handL: [-0.72, 0.93, 0.13], handR: [-0.72, 0.93, -0.13], footL: [-0.12, 0, 0.12], footR: [0.62, 0.07, -0.12], toeR: 0.7, grip: 0.2 });
      R.cock.root.scale.setScalar(1.3); R.wear.wear("megaphone"); R.cock.pose({ at: [-0.12, 0.8, 0], turn: P - 0.45, sit: 0.4, pitch: 0.05 }); aim(R.sunF, [0.2, 0.6, 0], [-3.4, 6.2, 4.9], 2.6);
    },
  },
};

function Scene({ shot, children }: { shot: Shot; children?: ReactNode }) {
  const W = 1.5, front = useRef<HTMLCanvasElement>(null), back = useRef<HTMLCanvasElement>(null), [h] = useState(() => delayRender("models", { timeoutInMilliseconds: 110000 })), [A, setA] = useState<Awaited<ReturnType<typeof load>> | null>(null);
  const { w: width, h: height } = shot;
  useEffect(() => { load().then(setA); }, []);
  useLayoutEffect(() => {
    if (!A) return; const r = new WebGLRenderer({ canvas: front.current!, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(width * W, height * W, false); r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.08; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.setClearColor(0, 0);
    const R = build(r, A, width, height), cam = R.cam, out = shot.street !== undefined;
    for (const o of [...R.foreAll, ...R.stageAll]) o.visible = false; for (const p of [R.fire, R.smoke, R.fireS, R.smokeS, R.engFire, R.rings, R.ringsS, R.sky]) p.begin();
    R.wear.wear(); R.wearS.wear(); (out ? R.fore : R.stage).add(R.rider.root); R.lamps.root.visible = false; (R.end.material as MeshBasicMaterial).color.setScalar(1);
    cam.fov = shot.fov; cam.position.set(...shot.pos); cam.lookAt(new Vector3(...shot.look)); cam.updateProjectionMatrix();
    R.back.background = R.day; R.back.backgroundRotation.y = shot.pos[0] < -4.6 ? -0.2 : 1.2; R.back.environmentIntensity = 0.75; R.fore.environmentIntensity = 0.85; R.stage.environmentIntensity = 0.62; R.beam.intensity = 0; R.warm.intensity = 0;
    shot.act(R);
    if (out) { R.street.position.x = R.road.position.x = shot.street!; r.render(R.back, cam); back.current!.getContext("2d")!.drawImage(r.domElement, 0, 0, width, height); r.render(R.fore, cam); } else r.render(R.stage, cam);
    continueRender(h);
  }, [A]);
  return (
    <AbsoluteFill style={{ background: shot.bg ?? "#9fb4c4", overflow: "hidden" }}>
      <canvas ref={back} width={width} height={height} style={{ position: "absolute", left: "-2%", top: "-2%", width: "104%", height: "104%", filter: `blur(${shot.blur ?? 0}px)`, display: shot.street === undefined ? "none" : "block" }} />
      <canvas ref={front} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      {children}
    </AbsoluteFill>
  );
}

/** The captions of the reels, as a headline. */
const Words = ({ children, size, ...s }: { children: ReactNode; size: number } & React.CSSProperties) => <div style={{ position: "absolute", fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: "-0.02em", color: "#fff", WebkitTextStroke: `${size * 0.17}px #101114`, paintOrder: "stroke fill", textShadow: "0 8px 22px rgba(0,0,0,.4)", ...s }}>{children}</div>;
const Y = ({ children }: { children: ReactNode }) => <span style={{ color: "#ffd21f" }}>{children}</span>;

const Panel = ({ shot, top, children }: { shot: Shot; top: number; children: ReactNode }) => <div style={{ position: "absolute", left: 0, top, width: shot.w, height: shot.h, overflow: "hidden" }}><Scene shot={shot}>{children}</Scene></div>;

const still = { fps: 30, durationInFrames: 1 };
registerRoot(() => (
  <>
    <Composition id="moto-profile" component={() => <Scene shot={SHOTS.profile} />} width={1080} height={1080} {...still} />
    <Composition id="moto-cover" component={() => <Scene shot={SHOTS.cover}><Words size={84} left={86} top={222}>Paano gumagana<br />ang <Y>motor</Y> mo?</Words></Scene>} width={1640} height={924} {...still} />
    <Composition id="moto-meme" component={() => (
      <AbsoluteFill style={{ background: "#101114" }}>
        <Panel shot={SHOTS.down} top={0}><Words size={70} left={44} top={64}>Dalawang linggong<br /><Y>rollback</Y></Words></Panel>
        <Panel shot={SHOTS.up} top={606}><Words size={70} left={44} top={30}>Next week:<br /><Y>+P1.10 to P1.30 kada litro</Y></Words></Panel>
      </AbsoluteFill>
    )} width={1080} height={1206} {...still} />
  </>
));
