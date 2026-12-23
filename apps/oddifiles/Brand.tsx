// TheOddiFiles' channel art, from the intro's own pieces: the islands in thin light, the red pins, the typed name and its
// stamp. Profile (800×800, shown as a circle down to 98 px): one mark, a red pin over the islands, lines thick enough to
// survive the shrink, no text. Cover (2560×1440): the map across the canvas; the wordmark, the stamp and the three pinned
// cases all inside YouTube's safe area (x 507–2053, y 508–931), so they show on every screen.
//   npx remotion still src/index.ts oddi-profile apps/oddifiles/out/oddi-profile.png --public-dir apps/oddifiles
//   npx remotion still src/index.ts oddi-cover apps/oddifiles/out/oddi-cover.png --public-dir apps/oddifiles
import { AbsoluteFill } from "remotion";
import { loadDocFonts } from "../../src/kit/doc/Text";
import { RINGS } from "../../src/kit/doc/geo";
import { CASES, NAME, type View } from "./cases";
import { Wordmark, smooth } from "./Intro";

const RED = "#d8382f", LIGHT = "#efe7d8";
const BG = "radial-gradient(ellipse at 50% 45%, #18202a 0%, #07090c 78%)";

/** Longitude/latitude to pixels on a canvas `w`×`h`, the view's point at (cx, cy). */
const projector = (v: View, cx: number, cy: number) => ([lon, lat]: [number, number]): [number, number] => {
  const k = Math.cos((v.lat * Math.PI) / 180);
  return [cx + (lon - v.lon) * v.scale * k, cy - (lat - v.lat) * v.scale];
};

function Islands({ w, h, at, stroke, glow }: { w: number; h: number; at: (p: [number, number]) => [number, number]; stroke: number; glow: number }) {
  return (
    <svg width={w} height={h} style={{ position: "absolute", filter: `drop-shadow(0 0 ${glow}px rgba(239,231,216,0.55)) drop-shadow(0 0 ${glow / 4}px rgba(239,231,216,0.8))` }}>
      {Object.values(RINGS).map((ring, i) => (
        <path key={i} d={smooth(ring.map((p) => at(p as [number, number])))} fill="rgba(239,231,216,0.06)" stroke={LIGHT} strokeWidth={stroke} strokeLinejoin="round" />
      ))}
    </svg>
  );
}

/** A pin standing on (x, y), `size` times the intro's. */
function BigPin({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${size})`}>
      <ellipse cx={0} cy={1} rx={9} ry={3} fill="rgba(0,0,0,0.5)" />
      <path d="M0,0 C-10,-14 -14,-22 -14,-30 A14,14 0 1 1 14,-30 C14,-22 10,-14 0,0 Z" fill={RED} />
      <circle cx={0} cy={-30} r={5} fill="#1a0b0a" />
    </g>
  );
}

const OZONE = CASES.find((c) => c.id === "ozone")!;

/** The profile picture: the archipelago in light, one red pin (Ozone, Quezon City: the first upload) standing on Luzon. */
export function OddiProfile() {
  loadDocFonts();
  const at = projector({ lon: OZONE.lonLat[0], lat: OZONE.lonLat[1], scale: 33 }, 380, 424);
  const [px, py] = at(OZONE.lonLat);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Islands w={800} h={800} at={at} stroke={7} glow={16} />
      <svg width={800} height={800} style={{ position: "absolute", overflow: "visible", filter: "drop-shadow(0 10px 24px rgba(0,0,0,0.7))" }}>
        <BigPin x={px} y={py} size={4.4} />
      </svg>
    </AbsoluteFill>
  );
}

/** The banner: the wordmark and its stamp on the left of the safe area, the islands with the three cases' pins on the
 *  right; the map runs on past the safe area into the parts only TVs show. */
export function OddiCover() {
  loadDocFonts();
  const at = projector({ lon: 122.3, lat: 10.9, scale: 42 }, 1760, 744);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Islands w={2560} h={1440} at={at} stroke={2.6} glow={9} />
      <svg width={2560} height={1440} style={{ position: "absolute", overflow: "visible" }}>
        {CASES.map((c) => {
          const [x, y] = at(c.lonLat);
          return <BigPin key={c.id} x={x} y={y} size={1.15} />;
        })}
      </svg>
      <Wordmark typed={NAME.length} stamp={1} scale={0.56} cx={940} cy={712} />
    </AbsoluteFill>
  );
}
