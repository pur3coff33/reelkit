// "₱5M home" score: 100 BPM (0.6 s a beat, 50 beats = 30 s), C major, warm and light. Soft hits land on the shot cuts
// (3.6, 8.4, 13.2, 18, 23.4 s = beats 6, 14, 22, 30, 39) and the end card (24.2 s = beat ~40.3).
// Run: npx tsx apps/home5m/music.ts   → apps/home5m/out/music.wav
import { Mix, bass, chord, clap, hat, hz, impact, kick, pluck, riser } from "../../src/kit/music/synth";

const BPM = 100, B = 60 / BPM, TOTAL = 50;
const at = (beat: number) => beat * B;
const chordOf = (names: string) => names.split(" ").map(hz);

const C = "C3 E3 G3 B3", Am = "A2 C3 E3 G3", F = "F2 A2 C3 E3", G = "G2 B2 D3 F#3".replace("F#3", "F3");
const PROG = [C, Am, F, G];
const ARP: Record<string, string[]> = {
  [C]: ["C5", "G5", "E5", "G5"], [Am]: ["C5", "A5", "E5", "A5"], [F]: ["C5", "A5", "F5", "A5"], [G]: ["D5", "B5", "G5", "B5"],
};
const chordAt = (beat: number) => PROG[Math.floor(beat / 4) % 4];

export async function writeMusic(file: string) {
  const m = new Mix(TOTAL * B);
  const kicks: number[] = [];

  const hit = (beat: number, gain = 0.5) => {
    m.add(impact(), at(beat), gain);
    m.add(clap(), at(beat), 0.22, 0, 0.4);
  };
  const pad = (from: number, to: number, gain = 0.28) => {
    for (let b = from; b < to; b += 4) m.add(chord(chordOf(chordAt(b)), at(Math.min(4, to - b)) + 0.4, { attack: 0.5, bright: 1500 }), at(b), gain, 0, 0.6);
  };
  const groove = (from: number, to: number, withKick = true) => {
    for (let b = from; b < to; b++) {
      if (withKick) { m.add(kick(0.8), at(b), 0.7); kicks.push(at(b)); }
      if (b % 2 === 1) m.add(clap(), at(b), 0.3, 0, 0.3);
      m.add(hat(), at(b + 0.5), 0.16, 0.3);
    }
    for (let b = from; b < to; b += 2) {
      const root = chordOf(chordAt(b))[0];
      m.add(bass(root, B * 0.9), at(b), 0.42);
      m.add(bass(root * 2, B * 0.5), at(b + 1.5), 0.3);
    }
  };
  const arpeggio = (from: number, to: number, gain = 0.12) => {
    for (let b = from; b < to; b += 0.5) {
      const notes = ARP[chordAt(b)];
      m.add(pluck(hz(notes[Math.round((b - from) * 2) % 4]), 0.6), at(b), gain, Math.round(b * 2) % 2 ? 0.45 : -0.45, 0.6);
    }
  };

  // 0–6: hook. A swelling pad, a falling run of plucks onto the first cut.
  pad(0, 6, 0.3);
  ["C6", "G5", "E5", "C5"].forEach((n, i) => m.add(pluck(hz(n), 0.8), at(1.2 + i * 0.5), 0.2, i % 2 ? 0.4 : -0.4, 0.6));
  m.add(riser(at(1.4)), at(4.6), 0.3, 0, 0.3);
  // 6–30: groove under the hero, carport, slats and aerial, with a hit on each cut.
  hit(6, 0.6);
  groove(6, 30);
  pad(6, 30, 0.24);
  arpeggio(6, 30, 0.1);
  for (const b of [14, 22]) { hit(b, 0.4); m.add(hat(true), at(b), 0.14, 0.2, 0.5); }
  // 30–39: aerial, a little bigger.
  hit(30, 0.5);
  groove(30, 39);
  arpeggio(30, 39, 0.14);
  m.add(riser(at(3)), at(36), 0.3, 0, 0.3);
  // 39–50: the dusk. The groove drops out, warm chords and a bell-like shimmer on the price card.
  hit(40.3, 0.8);
  pad(39, 50, 0.34);
  ["C6", "E6", "G6", "C7", "E7"].forEach((n, i) => m.add(pluck(hz(n), 1.2), at(40.3) + i * 0.05, 0.22, i % 2 ? 0.5 : -0.5, 0.7));
  arpeggio(41, 50, 0.08);

  m.duck(kicks, 0.3, 0.2);
  m.finish(1.2);
  m.write(file);
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("home5m/music.ts")) {
  writeMusic("apps/home5m/out/music.wav").then(() => console.log("wrote apps/home5m/out/music.wav"));
}
