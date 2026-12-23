// Chapter 8's drawn pictures: Le Constellation in section (from published reports), the two rooms side by side, and the
// film's last card. Same paper, type and red as Boards.tsx.
import { AbsoluteFill } from "remotion";
import { DOC_FONT } from "../../src/kit/doc/Text";
import { INK, Mark, Paper, RED, camStyle, label, type MoneyCam } from "./Boards";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (k: number) => { const c = clamp(k); return c * c * (3 - 2 * c); };

/** Le Constellation in section, drawn from published reports (not to scale, not its real plan): the ground-floor bar and
 *  its conservatory, the basement under it, the narrowed stairs between. `sparks` raises the sparklers to the basement
 *  ceiling, `burn` 0 … 1 spreads the fire along the foam over 68 seconds (the clock), `crowd` fills the basement (132)
 *  and the ground floor (32), `counts` writes the numbers, `blocked` marks the emergency exit, `stairs` the narrowed
 *  stairs, `door` draws the only open exit's inward swing in red, `flow` draws the basement towards the stairs, `fallen`
 *  dims the 34 at their foot. `view` (camBetween keys) moves a slow camera over the drawing; the clock and the
 *  place stay put. */
export function ConstellationSection({ sparks = 0, burn = 0, crowd = 0, counts = 0, blocked = 0, stairs = 0, door = 0, flow = 0, fallen = 0, t = 0, view }: { sparks?: number; burn?: number; crowd?: number; counts?: number; blocked?: number; stairs?: number; door?: number; flow?: number; fallen?: number; t?: number; view?: MoneyCam }) {
  const s = 66, ox = 300, gy = 520;
  const X = (x: number) => ox + x * s, Y = (y: number) => gy - y * s;
  let rs = 11;
  const r = () => ((rs = (rs * 16807) % 2147483647) / 2147483647);
  // The basement crowd (132) and the ground floor (32), fixed per person; the basement drifts to the stair foot with `flow`.
  const foot: [number, number] = [3.3, -2.9];
  const below = Array.from({ length: 132 }, (_, i) => {
    const x = 2.4 + r() * 13.2, y = -3.0 + r() * 1.25, lag = r(), k = ease(flow * 1.25 - lag * 0.25);
    const fx = foot[0] + (r() - 0.5) * (i < 34 ? 1.0 : 2.4), fy = foot[1] + r() * 0.9;
    return { x: x + (fx - x) * k, y: y + (fy - y) * k, i };
  });
  const above = Array.from({ length: 32 }, () => ({ x: 0.6 + r() * 12.6, y: 0.2 + r() * 1.1 }));
  const fire = clamp(burn), spread = fire * 7.0, origin = 10.8;
  const secs = Math.round(68 * fire), clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
  const lab = (x: number, y: number, text: string, o: number, color = INK, anchor: "start" | "middle" | "end" = "middle", size = 17) =>
    o > 0.01 ? <text x={X(x)} y={Y(y)} fill={color} fillOpacity={clamp(o)} fontFamily={DOC_FONT} fontWeight={600} fontSize={size} letterSpacing="0.14em" textAnchor={anchor}>{text}</text> : null;
  const swing = 1.4 * s, dk = ease(door);
  const lit = (x: number) => fire > 0 && x > origin - spread && x < origin + spread * 0.75;
  return (
    <Paper push={view ? 0 : t / 40}>
      <AbsoluteFill style={camStyle(view)}>
      <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
        <defs>
          <pattern id="foamHatch" width={8} height={8} patternUnits="userSpaceOnUse"><path d="M0 8 L8 0" stroke={INK} strokeOpacity={0.45} /></pattern>
          <radialGradient id="glowC" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ff8a3a" stopOpacity={0.55} /><stop offset="1" stopColor="#ff5a1a" stopOpacity={0} /></radialGradient>
        </defs>
        {/* ground, street, the building's outline */}
        <line x1={X(-2.5)} y1={Y(0)} x2={X(23)} y2={Y(0)} stroke={INK} strokeOpacity={0.35} strokeDasharray="4 8" />
        {lab(21.5, 0.25, "STREET", 0.5)}
        <g fill="none" stroke={INK} strokeWidth={3}>
          <path d={`M${X(0)} ${Y(0)} V${Y(3.3)} H${X(14)} V${Y(2.1)}`} />
          <path d={`M${X(2)} ${Y(-0.05)} V${Y(-3.3)} H${X(16)}`} />
          <line x1={X(16)} y1={Y(-1.2)} x2={X(16)} y2={Y(-0.05)} />
          <line x1={X(0)} y1={Y(0)} x2={X(2.6)} y2={Y(0)} />
          <line x1={X(5.6)} y1={Y(0)} x2={X(16)} y2={Y(0)} />
        </g>
        {/* the conservatory: glazed, lighter */}
        <g fill="none" stroke={INK} strokeOpacity={0.55} strokeWidth={2}>
          <path d={`M${X(14)} ${Y(2.8)} H${X(19.2)} V${Y(0)}`} />
          {[15.3, 16.6, 17.9].map((x) => <line key={x} x1={X(x)} y1={Y(2.8)} x2={X(x)} y2={Y(0)} strokeOpacity={0.25} />)}
        </g>
        {lab(7, 2.75, "GROUND FLOOR · BAR", 0.6)}
        {lab(16.6, 3.1, "CONSERVATORY", 0.5)}
        {/* the foam on the basement ceiling, and the fire running along it */}
        <rect x={X(2.1)} y={Y(-0.05)} width={13.8 * s} height={0.22 * s} fill="url(#foamHatch)" />
        {fire > 0 ? (
          <g>
            <ellipse cx={X(origin - spread * 0.1)} cy={Y(-0.5)} rx={(1.5 + spread * 0.9) * s} ry={(0.6 + fire * 1.4) * s} fill="url(#glowC)" />
            {Array.from({ length: 70 }, (_, i) => {
              const x = 2.1 + (i / 69) * 13.8;
              if (!lit(x)) return null;
              const f = 0.55 + 0.45 * Math.sin(t * 11 + i * 1.7) * Math.sin(t * 5.3 + i);
              return <rect key={i} x={X(x)} y={Y(-0.03)} width={0.2 * s} height={(0.18 + 0.14 * f) * s} fill="#ff8a3a" fillOpacity={0.55 + 0.4 * f} />;
            })}
          </g>
        ) : null}
        {/* sparklers raised to the ceiling */}
        {sparks > 0 ? (
          <g opacity={clamp(sparks * 3) * (1 - clamp((fire - 0.15) * 4))}>
            {[10.5, 11.1].map((x, j) => {
              const top = -0.9 + 0.5 * clamp(sparks);
              return (
                <g key={x}>
                  <line x1={X(x)} y1={Y(top - 0.5)} x2={X(x)} y2={Y(top)} stroke={INK} strokeWidth={6} strokeLinecap="round" />
                  {Array.from({ length: 14 }, (_, i) => {
                    const a = (i / 14) * Math.PI - Math.PI, d = (0.15 + ((i * 37 + j * 11 + Math.floor(t * 12)) % 7) / 18) * s;
                    return <circle key={i} cx={X(x) + Math.cos(a) * d * 0.6} cy={Y(top) + Math.sin(a) * d} r={2.2} fill="#ffd27a" />;
                  })}
                </g>
              );
            })}
          </g>
        ) : null}
        {/* the stairs, narrowed */}
        <path d={Array.from({ length: 9 }, (_, i) => `${i ? "L" : "M"}${X(2.8 + i * 0.31)} ${Y(-3.3 + i * 0.367)} L${X(2.8 + (i + 1) * 0.31)} ${Y(-3.3 + i * 0.367)}`).join(" ") + ` L${X(5.6)} ${Y(0)}`} stroke={stairs > 0 ? RED : INK} strokeOpacity={stairs > 0 ? 0.6 + 0.4 * clamp(stairs) : 0.8} strokeWidth={3} fill="none" />
        {lab(1.0, -1.2, "STAIRS", 0.5 + 0.5 * clamp(stairs), stairs > 0 ? RED : INK)}
        {lab(1.0, -1.55, "MADE NARROWER", stairs, RED, "middle", 15)}
        {/* the emergency exit, blocked */}
        <rect x={X(15.9)} y={Y(-1.2)} width={0.2 * s} height={2.1 * s} fill={blocked > 0 ? RED : INK} opacity={0.6 + 0.4 * clamp(blocked)} />
        {blocked > 0 ? <g stroke={RED} strokeWidth={4} opacity={clamp(blocked)}><line x1={X(16.4)} y1={Y(-1.8)} x2={X(17.2)} y2={Y(-2.6)} /><line x1={X(17.2)} y1={Y(-1.8)} x2={X(16.4)} y2={Y(-2.6)} /></g> : null}
        {lab(17.5, -1.75, "EMERGENCY EXIT", 0.5 + 0.5 * clamp(blocked), blocked > 0 ? RED : INK, "start")}
        {lab(17.5, -2.1, "BLOCKED WITH A BAR STOOL", blocked, RED, "start", 15)}
        {/* the only open exit: the door to the conservatory, its swing drawn back into the bar */}
        <rect x={X(13.92)} y={Y(2.1)} width={0.16 * s} height={2.1 * s} fill={door > 0 ? RED : INK} opacity={0.5 + 0.5 * dk} />
        {door > 0 ? (
          <g stroke={RED} fill="none" strokeWidth={3}>
            <line x1={X(14)} y1={Y(0) - 2} x2={X(14) - swing * Math.cos((1 - dk) * Math.PI / 2)} y2={Y(0) - 2 - swing * Math.sin((1 - dk) * Math.PI / 2)} />
            <path d={`M${X(14) - swing} ${Y(0) - 2} A ${swing} ${swing} 0 0 1 ${X(14)} ${Y(0) - 2 - swing}`} strokeDasharray="6 7" opacity={dk} />
          </g>
        ) : null}
        {lab(14, 4.3, "THE ONLY OPEN EXIT", door, RED)}
        {lab(14, 3.92, "OPENED INWARD", door, RED, "middle", 15)}
        {/* people */}
        <g opacity={clamp(crowd * 2)}>
          {above.map((p, i) => <circle key={i} cx={X(p.x)} cy={Y(p.y)} r={6} fill="#f4f1ea" fillOpacity={i < 32 * crowd ? 0.85 : 0} />)}
          {below.map((p) => {
            const lost = p.i < 34 ? clamp(fallen) : 0;
            return <circle key={p.i} cx={X(p.x)} cy={Y(p.y)} r={6} fill={lost > 0.5 ? "#7a4034" : "#f4f1ea"} fillOpacity={p.i < 132 * crowd ? 0.88 - 0.35 * lost : 0} />;
          })}
        </g>
        {lab(9, -3.75, "BASEMENT", 0.6)}
        {counts > 0 ? <text x={X(9)} y={Y(-4.35)} fill="#f4f1ea" fillOpacity={clamp(counts)} fontFamily={DOC_FONT} fontWeight={700} fontSize={30} letterSpacing="0.1em" textAnchor="middle">132 PEOPLE · ALLOWED 100</text> : null}
        {fallen > 0 ? <text x={X(3.3)} y={Y(-4.35)} fill="#c9876f" fillOpacity={clamp(fallen)} fontFamily={DOC_FONT} fontWeight={700} fontSize={24} letterSpacing="0.1em" textAnchor="middle">34</text> : null}
      </svg>
      </AbsoluteFill>
      <div style={{ position: "absolute", right: 110, top: 92, textAlign: "right", opacity: fire > 0 ? 1 : 0 }}>
        <div style={{ fontFamily: "'Courier New', monospace", fontWeight: 700, fontSize: 92, color: "#f4f1ea", letterSpacing: "0.04em" }}>{clock}</div>
        <div style={{ ...label, fontSize: 19 }}>Since the ceiling caught</div>
      </div>
      <div style={{ ...label, position: "absolute", left: 300, top: 112, fontSize: 22, color: "rgba(255,255,255,0.7)" }}>Le Constellation · Crans-Montana, Switzerland · 1 January 2026</div>
      <Mark text="Illustration · from published reports, not to scale" />
    </Paper>
  );
}

const ROWS: { a: string; b: string; red?: boolean; papers?: boolean }[] = [
  { a: "Students celebrating graduation", b: "Young people celebrating New Year" },
  { a: "About 390 in a club approved for 35", b: "132 in a basement allowed 100" },
  { a: "Foam on the walls, egg cartons above", b: "Foam on the ceiling" },
  { a: "The fire exit blocked by the building next door", b: "An emergency exit blocked with a bar stool" },
  { a: "One door, opening inward", b: "The only open door, opening inward", red: true },
  { a: "Permits approved without inspection", b: "Not inspected since 2019", papers: true },
];

/** The two rooms side by side, thirty years apart: a row at a time (`rows`, fractional), the door row in red. `focus`
 *  0 … 1 dims every row but the door's, and draws the two doors' inward swings beneath. `view`: a slow camera. */
export function SameRoom({ rows, focus = 0, t = 0, view }: { rows: number; focus?: number; t?: number; view?: MoneyCam }) {
  const head = (title: string, sub: string) => (
    <div>
      <div style={{ fontFamily: DOC_FONT, fontWeight: 700, fontSize: 44, color: "#f2efe8", letterSpacing: "0.02em" }}>{title}</div>
      <div style={{ ...label, fontSize: 18, marginTop: 6 }}>{sub}</div>
    </div>
  );
  const k = ease((focus - 0.3) / 0.7), R = 110;
  const doorAt = (cx: number, text: string) => (
    <g transform={`translate(${cx} 800)`} opacity={clamp(focus * 2)}>
      <line x1={-170} y1={0} x2={-R} y2={0} stroke={INK} strokeWidth={6} />
      <line x1={0} y1={0} x2={70} y2={0} stroke={INK} strokeWidth={6} />
      <line x1={0} y1={0} x2={-R * Math.cos(k * Math.PI / 2)} y2={-R * Math.sin(k * Math.PI / 2)} stroke={RED} strokeWidth={5} />
      <path d={`M ${-R} 0 A ${R} ${R} 0 0 1 0 ${-R}`} stroke={RED} fill="none" strokeWidth={2.5} strokeDasharray="6 7" opacity={k} />
      <text x={-50} y={44} fill={INK} fillOpacity={0.7} fontFamily={DOC_FONT} fontWeight={600} fontSize={17} letterSpacing="0.14em" textAnchor="middle">{text}</text>
      <text x={-60} y={-R - 14} fill={RED} fillOpacity={k} fontFamily={DOC_FONT} fontWeight={600} fontSize={15} letterSpacing="0.14em" textAnchor="middle">INSIDE</text>
    </g>
  );
  return (
    <Paper push={view ? 0 : t / 50}>
      <AbsoluteFill style={camStyle(view)}>
      <div style={{ position: "absolute", left: 150, right: 150, top: 104, display: "flex", justifyContent: "space-between", opacity: clamp(rows * 3) }}>
        {head("Ozone", "Quezon City · 18 March 1996")}
        <div style={{ textAlign: "right" }}>{head("Le Constellation", "Crans-Montana · 1 January 2026")}</div>
      </div>
      <div style={{ position: "absolute", left: 150, right: 150, top: 240 }}>
        {ROWS.map((row, i) => {
          const o = clamp(rows - i), dim = row.red ? 1 : 1 - 0.75 * clamp(focus * 1.5), color = row.red ? RED : "#f4f1ea";
          return (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderTop: "1px solid rgba(255,255,255,0.1)", padding: "14px 0", opacity: o * dim, transform: `translateY(${(1 - o) * 10}px)` }}>
              <div style={{ fontFamily: DOC_FONT, fontWeight: 600, fontSize: 31, color, width: 730 }}>{row.a}</div>
              <div style={{ ...label, fontSize: 15, color: "rgba(255,255,255,0.35)" }}>{row.papers ? "the papers" : ""}</div>
              <div style={{ fontFamily: DOC_FONT, fontWeight: 600, fontSize: 31, color, width: 730, textAlign: "right" }}>{row.b}</div>
            </div>
          );
        })}
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {doorAt(600, "OZONE · 1996")}
        {doorAt(1440, "LE CONSTELLATION · 2026")}
      </svg>
      </AbsoluteFill>
      <Mark text="Ozone: AP, the courts · Le Constellation: Swiss prosecutors' files via NZZ, Wikipedia" />
    </Paper>
  );
}

/** The last card: in memory of the dead of both fires, then where the sources are. */
export function InMemory({ t }: { t: number }) {
  const a = clamp(t / 1.2), b = clamp((t - 2.2) / 1.2), c = clamp((t - 5.0) / 1.4);
  return (
    <AbsoluteFill style={{ background: "#050506", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <div style={{ ...label, fontSize: 22, letterSpacing: "0.4em", color: RED, opacity: a }}>In memory</div>
      <div style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: "italic", fontSize: 50, lineHeight: 1.35, color: "#f2efe8", marginTop: 30, opacity: a }}>of the 162 who died at the Ozone Disco,<br />Quezon City, 18 March 1996,</div>
      <div style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: "italic", fontSize: 40, lineHeight: 1.35, color: "rgba(242,239,232,0.78)", marginTop: 26, opacity: b }}>and of the 41 at Le Constellation,<br />Crans-Montana, 1 January 2026.</div>
      <div style={{ ...label, fontSize: 18, marginTop: 80, opacity: c }}>Sources and credits in the description</div>
    </AbsoluteFill>
  );
}
