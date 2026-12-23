// A real photo with depth: the picture is sampled through a hand-drawn depth map (depth.ts), so near layers slide against
// far ones as the camera moves, and a Look (look.ts) can drop the background into darkness, sweep a light across the print,
// rack the focus or age it like a press print. One WebGL2 context per render tab, shared by every shot (as Recon does);
// each shot copies the drawn frame into its own 2D canvas. Images load once per tab and are kept.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { rasterDepth, type DepthRecipe } from "./depth";
import { FRAME, lookAt, type Look } from "./look";

const VERT = `#version 300 es
in vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uPhoto, uDepth;
uniform vec2 uRes, uSize, uCenter, uPar, uFocus;
uniform float uScale, uDim, uFlicker, uGrain, uSeed;
uniform vec4 uSweep;
out vec4 o;
// Hand-drawn depth has hard, approximate edges: the parallax reads a slightly softened copy (it stretches instead of
// tearing), the light and the dimming a much softer one (so the shapes' outlines never show).
float depthAt(vec2 q) { return textureLod(uDepth, q / uSize, 1.2).r; }
float softDepth(vec2 q) { return textureLod(uDepth, q / uSize, 4.0).r; }
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + uSeed * 0.1371) * 43758.5453); }
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 q = uCenter * uSize + (p - 0.5 * uRes) / uScale;
  vec2 off = uPar / uScale;
  vec2 qs = q; float d = depthAt(q);
  for (int i = 0; i < 8; i++) { qs = q + (d - 0.5) * off; d = depthAt(qs); }
  vec3 c = texture(uPhoto, qs / uSize).rgb;
  if (uFocus.y > 0.0) {
    float r = uFocus.y * abs(d - uFocus.x) / uScale;
    vec3 acc = c; float n = 1.0;
    for (int i = 0; i < 16; i++) {
      float a = float(i) * 2.39996, rr = r * sqrt((float(i) + 0.5) / 16.0);
      acc += texture(uPhoto, (qs + vec2(cos(a), sin(a)) * rr) / uSize).rgb; n += 1.0;
    }
    c = acc / n;
  }
  float sd = softDepth(qs);
  c *= mix(1.0, 0.1 + 0.9 * smoothstep(0.2, 0.85, sd), uDim);
  if (uSweep.w > 0.0) {
    vec2 dd = (p / uRes - uSweep.xy) * vec2(1.0, uRes.y / uRes.x);
    float disc = exp(-dot(dd, dd) / (uSweep.z * uSweep.z));
    c *= mix(1.0, 0.25, uSweep.w) + uSweep.w * 1.3 * disc * (0.55 + 0.45 * sd);
  }
  c *= uFlicker;
  if (uGrain > 0.0) {
    c += (hash(p) - 0.5) * 0.1 * uGrain;
    vec2 v = p / uRes - 0.5;
    c *= 1.0 - uGrain * 0.7 * dot(v, v);
  }
  o = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

type Gl = { gl: WebGL2RenderingContext; prog: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
let shared: Gl | null = null;
const images = new Map<string, HTMLImageElement>();
const textures = new Map<string, { photo: WebGLTexture; depth: WebGLTexture }>();

function context(): Gl {
  if (shared) return shared;
  const canvas = document.createElement("canvas");
  canvas.width = FRAME.w;
  canvas.height = FRAME.h;
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false });
  if (!gl) throw new Error("DepthPhoto needs WebGL2 (render with --gl angle)");
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`DepthPhoto shader: ${gl.getShaderInfoLog(s)}`);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(`DepthPhoto program: ${gl.getProgramInfoLog(prog)}`);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const names = ["uPhoto", "uDepth", "uRes", "uSize", "uCenter", "uPar", "uFocus", "uScale", "uDim", "uFlicker", "uGrain", "uSeed", "uSweep"];
  const u = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(prog, n)]));
  shared = { gl, prog, u };
  return shared;
}

function texturesFor(g: Gl, src: string, img: HTMLImageElement, recipe: DepthRecipe) {
  const have = textures.get(src);
  if (have) return have;
  const { gl } = g;
  const make = () => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const photo = make();
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  const depth = make();
  const dw = 512, dh = Math.max(1, Math.round((512 * img.naturalHeight) / img.naturalWidth));
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, dw, dh, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(rasterDepth(recipe, dw, dh).buffer));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  const t = { photo, depth };
  textures.set(src, t);
  return t;
}

type DepthPhotoProps = { src: string; depth: DepthRecipe; look: Look; k: number; children?: ReactNode };

/** A photo in 2.5D. A new `src` remounts it, so each photo is loaded (and the frame waits for it): without the key, a shot
 *  that changes photo in place (a wall of portraits) kept showing the first photo under the next name. */
export function DepthPhoto(props: DepthPhotoProps) {
  return <DepthPhotoOne key={props.src} {...props} />;
}

function DepthPhotoOne({ src, depth, look, k, children }: DepthPhotoProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const frame = useCurrentFrame();
  const [img, setImg] = useState<HTMLImageElement | null>(() => images.get(src) ?? null);
  const [handle] = useState(() => (images.has(src) ? null : delayRender(`DepthPhoto ${src}`)));
  useEffect(() => {
    if (img) return;
    const im = new Image();
    im.onload = () => {
      images.set(src, im);
      setImg(im);
      if (handle !== null) continueRender(handle);
    };
    im.onerror = () => cancelRender(new Error(`DepthPhoto: could not load ${src}`));
    im.src = staticFile(src);
  }, [img, src, handle]);
  useLayoutEffect(() => {
    if (!img || !ref.current) return;
    const g = context(), { gl, u } = g;
    const t = texturesFor(g, src, img, depth);
    const size = { w: img.naturalWidth, h: img.naturalHeight };
    const v = lookAt(look, k, frame, size);
    gl.viewport(0, 0, FRAME.w, FRAME.h);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t.photo);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, t.depth);
    gl.uniform1i(u.uPhoto, 0);
    gl.uniform1i(u.uDepth, 1);
    gl.uniform2f(u.uRes, FRAME.w, FRAME.h);
    gl.uniform2f(u.uSize, size.w, size.h);
    gl.uniform2f(u.uCenter, v.center[0], v.center[1]);
    gl.uniform2f(u.uPar, v.par[0], v.par[1]);
    gl.uniform2f(u.uFocus, v.focus[0], v.focus[1]);
    gl.uniform1f(u.uScale, v.scale);
    gl.uniform1f(u.uDim, v.dim);
    gl.uniform1f(u.uFlicker, v.flicker);
    gl.uniform1f(u.uGrain, v.grain);
    gl.uniform1f(u.uSeed, frame);
    gl.uniform4f(u.uSweep, ...v.sweep);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    ref.current.getContext("2d")!.drawImage(gl.canvas as HTMLCanvasElement, 0, 0, FRAME.w, FRAME.h);
  });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <canvas ref={ref} width={FRAME.w} height={FRAME.h} style={{ width: "100%", height: "100%" }} />
      {children}
    </AbsoluteFill>
  );
}
