// Plays a film: finds the shot for the time, draws its world (street behind and blurred, actors sharp in front; or a studio on a
// backdrop), and the captions over it. Sound is laid under the finished picture by make.sh.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ACESFilmicToneMapping, PCFShadowMap, Vector3, WebGLRenderer } from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "../../../src/kit/remotion/base";
import { clamp } from "../../moto-gas/util";
import { buildWorld, type Film, load, type Loaded, LOOP, type Shot, type World } from "./world";

export const FPS = 30;
const SS = 1.35;
export function shotAt(film: Film, t: number) {
  const o = Object.entries(film.CUTS); let i = 0; while (i + 1 < o.length && t >= o[i + 1][1] - 1e-6) i++;
  const from = o[i][1], to = o[i + 1]?.[1] ?? film.SECONDS; return { id: o[i][0], from, to, k: clamp((t - from) / (to - from)) };
}
type State = { r: WebGLRenderer; w: World; shots: Record<string, Shot>; pos: Float64Array };

export function Reel({ film, step = 1, at }: { film: Film; step?: number; at?: number[] }) {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig(), t = at ? at[Math.min(at.length - 1, frame)] : (frame * step) / FPS;
  const front = useRef<HTMLCanvasElement>(null), back = useRef<HTMLCanvasElement>(null), smear = useRef<SVGFEGaussianBlurElement>(null), box = useRef<HTMLDivElement>(null), tint = useRef<HTMLDivElement>(null), state = useRef<State | null>(null);
  const [assets, setAssets] = useState<Loaded | null>(null), [handle] = useState(() => delayRender("models", { timeoutInMilliseconds: 120000 }));
  useEffect(() => { load(film.bikes, Object.values(film.places ?? {}), film.animals).then(setAssets).catch((e) => { throw e; }); }, []);
  useLayoutEffect(() => {
    if (!assets) return;
    if (!state.current) {
      const r = new WebGLRenderer({ canvas: front.current!, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(Math.round(width * SS), Math.round(height * SS), false); r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.setClearColor(0x000000, 0);
      const w = buildWorld(r, assets, width, height, film.bikes), shots = film.make(w), n = Math.ceil(film.SECONDS * FPS) + 2, pos = new Float64Array(n);
      for (const id of Object.keys(film.CUTS)) if (!shots[id]) throw new Error(`no shot "${id}"`);
      for (let f = 1; f < n; f++) { const q = shotAt(film, f / FPS); pos[f] = pos[f - 1] + (shots[q.id].speed?.(f / FPS, f / FPS - q.from) ?? 0) / FPS; }
      state.current = { r, w, shots, pos };
    }
    const { r, w, shots, pos } = state.current, q = shotAt(film, t), S = shots[q.id], s = t - q.from, f = Math.min(pos.length - 1, Math.round(t * FPS)), v = S.speed?.(t, s) ?? 0, out = !S.bg, c = S.cam(t, s, q.k);
    w.cam.fov = c.fov; w.cam.position.set(...c.pos); w.cam.up.set(0, 1, 0); if (c.roll) w.cam.up.applyAxisAngle(new Vector3(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]).normalize(), c.roll); w.cam.lookAt(new Vector3(...c.look)); const W = width, H = height; w.cam.setViewOffset(W, H, 0, (S.lift ?? (out ? 0 : 0.07)) * H, W, H); w.cam.updateProjectionMatrix(); w.begin(); if (film.hour) w.hapon(); const behind = w.places.use(S.bg && film.places?.[q.id], w.cam);
    w.floorS.visible = !behind;
    if (out) { w.flags.position.x = pos[f] % LOOP; w.ride(t, f, pos[f], v); w.sun([0, 0.6, 0], 2.6); w.street.position.x = w.road.position.x = pos[f] % LOOP; S.draw(t, s, f, pos[f], v); r.render(w.back, w.cam); back.current!.getContext("2d")!.drawImage(r.domElement, 0, 0, back.current!.width, back.current!.height); r.render(w.fore, w.cam); }
    else { w.lit([0, 0.3, 0], 0.9); S.draw(t, s, f, pos[f], v); if (behind) { r.render(behind, w.cam); const g = back.current!.getContext("2d")!, a = back.current!.width, b = back.current!.height; g.drawImage(r.domElement, 0, 0, a, b); g.globalCompositeOperation = "soft-light"; g.globalAlpha = 0.75; g.fillStyle = S.bg![1]; g.fillRect(0, 0, a, b); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; } r.render(w.stage, w.cam); }
    back.current!.style.display = out || behind ? "block" : "none"; smear.current!.setAttribute("stdDeviation", `${((S.soft ?? 8) + v * 3.1 * (S.smear ?? 0.6)).toFixed(1)} ${S.soft ?? 8}`);
    box.current!.style.background = out ? "#9fb4c4" : `radial-gradient(ellipse 85% 60% at 50% 46%, ${S.bg![0]} 0%, ${S.bg![1]} 100%)`; tint.current!.style.background = typeof S.tint === "function" ? S.tint(t, s) : (S.tint ?? (behind || (out && film.hour) ? "radial-gradient(ellipse 80% 62% at 50% 42%, rgba(0,0,0,0) 55%, rgba(18,10,6,.38) 100%)" : "none"));
    continueRender(handle);
  }, [assets, film, t, width, height, handle]);
  return (
    <AbsoluteFill ref={box}>
      <svg width="0" height="0" style={{ position: "absolute" }}><filter id="street" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB"><feGaussianBlur ref={smear} stdDeviation="8 8" />{/* Chrome ignores edgeMode, so the blur fades out at the frame edges: make it solid again. */}<feComponentTransfer><feFuncA type="linear" slope={0} intercept={1} /></feComponentTransfer></filter></svg>
      <canvas ref={back} width={width / 2} height={height / 2} style={{ position: "absolute", left: "-3%", top: "-3%", width: "106%", height: "106%", filter: "url(#street)" }} />
      <canvas ref={front} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      <div ref={tint} style={{ position: "absolute", inset: 0 }} />
      <Captions t={t} list={film.CAPTIONS} />
    </AbsoluteFill>
  );
}

/** The narrator's words, a few at a time. *Starred* words are yellow. */
function Captions({ t, list }: { t: number; list: Film["CAPTIONS"] }) {
  const c = list.find((x) => t >= x.from && t < x.to); if (!c) return null; const k = clamp((t - c.from) / 0.1), pop = 0.9 + 0.1 * (1 - (1 - k) ** 3);
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1420, display: "flex", justifyContent: "center", transform: `scale(${pop})` }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 78, lineHeight: 1.08, textAlign: "center", textWrap: "balance", color: "#fff", letterSpacing: "-0.015em", WebkitTextStroke: "14px #101114", paintOrder: "stroke fill", textShadow: "0 8px 22px rgba(0,0,0,.45)" }}>
        {c.text.split(/(\*[^*]+\*)/).map((s, i) => s.startsWith("*") ? <span key={i} style={{ color: "#ffd21f" }}>{s.slice(1, -1)}</span> : s)}
      </div>
    </div>
  );
}
