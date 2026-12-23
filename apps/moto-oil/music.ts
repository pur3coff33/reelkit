// "Paano Gumagana ang Engine Oil sa Motor" score: 120 BPM (0.5 s a beat), D minor,
// synced automatically to the Taglish voice layout in layout.gen.ts.
// Run: npx tsx apps/moto-oil/music.ts  -> apps/moto-oil/out/music.wav
import { Mix, bass, chord, clap, hat, hz, impact, kick, pluck, riser } from "../../src/kit/music/synth";
import { SECONDS, VOICE_TRACKS } from "./layout.gen";

const BPM = 120;
const B = 60 / BPM;
const TOTAL_BEATS = Math.ceil(SECONDS / B);
const at = (beat: number) => beat * B;
const chordOf = (names: string) => names.split(" ").map(hz);

const Dm = "D3 F3 A3 C4";
const Bb = "A#2 D3 F3 A3";
const F = "F2 A2 C3 E3";
const C = "C3 E3 G3 B3";
const PROG = [Dm, Bb, F, C];

const ARP: Record<string, string[]> = {
  [Dm]: ["D5", "A5", "F5", "A5"],
  [Bb]: ["D5", "A#5", "F5", "A5"],
  [F]: ["C5", "A5", "F5", "C6"],
  [C]: ["C5", "G5", "E5", "G5"],
};

const chordAt = (beat: number) => PROG[Math.floor(beat / 4) % 4];

export async function writeMusic(file: string) {
  const m = new Mix(SECONDS);
  const kicks: number[] = [];

  const cutBeats = VOICE_TRACKS.slice(1).map((v) => v.from / B);
  const introEnd = Math.round(cutBeats[0]); // start of Step 1
  const outroStart = Math.round(cutBeats[cutBeats.length - 1]); // start of Full Loop
  const closeBeat = (VOICE_TRACKS[VOICE_TRACKS.length - 1].voiceAt + VOICE_TRACKS[VOICE_TRACKS.length - 1].voiceDur - 2.4) / B;

  const hit = (beat: number, gain = 0.48) => {
    m.add(impact(), at(beat), gain);
    m.add(clap(), at(beat), 0.20, 0, 0.35);
  };

  const pad = (from: number, to: number, gain = 0.24) => {
    for (let b = from; b < to; b += 4) {
      m.add(chord(chordOf(chordAt(b)), at(Math.min(4, to - b)) + 0.35, { attack: 0.4, bright: 1450 }), at(b), gain, 0, 0.55);
    }
  };

  const groove = (from: number, to: number, intensity = 1) => {
    for (let b = from; b < to; b++) {
      m.add(kick(0.82), at(b), 0.68 * intensity);
      kicks.push(at(b));
      if (b % 2 === 1) m.add(clap(), at(b), 0.24 * intensity, 0, 0.26);
      m.add(hat(), at(b + 0.25), 0.09 * intensity, -0.25);
      m.add(hat(), at(b + 0.5), 0.16 * intensity, 0.25);
      m.add(hat(), at(b + 0.75), 0.10 * intensity, -0.15);
    }
    for (let b = from; b < to; b += 2) {
      const root = chordOf(chordAt(b))[0];
      m.add(bass(root, B * 0.85), at(b), 0.42 * intensity);
      m.add(bass(root, B * 0.4), at(b + 1.0), 0.24 * intensity);
      m.add(bass(root * 2, B * 0.45), at(b + 1.5), 0.30 * intensity);
    }
  };

  const arpeggio = (from: number, to: number, gain = 0.11) => {
    for (let b = from; b < to; b += 0.5) {
      const notes = ARP[chordAt(b)];
      const idx = Math.round((b - from) * 2) % 4;
      m.add(pluck(hz(notes[idx]), 0.48), at(b), gain, idx % 2 ? 0.4 : -0.4, 0.5);
    }
  };

  // Intro hook under v1: gentle engine-heartbeat kick + pad + subtle riser into Step 1
  pad(0, introEnd, 0.24);
  for (let b = 0; b < introEnd; b++) {
    m.add(kick(0.75), at(b), 0.46);
    kicks.push(at(b));
    m.add(hat(), at(b + 0.5), 0.10, 0.2);
  }
  arpeggio(4, introEnd, 0.11);
  m.add(riser(at(2.0)), at(Math.max(0, introEnd - 2.0)), 0.30, 0, 0.3);

  // Main body across Steps 1..5
  groove(introEnd, outroStart, 0.96);
  pad(introEnd, outroStart, 0.22);
  arpeggio(introEnd, outroStart, 0.11);

  // Soft impacts on each cutaway shot transition
  for (const cb of cutBeats) {
    hit(cb, 0.46);
    m.add(hat(true), at(cb), 0.14, 0.2, 0.45);
  }
  m.add(riser(at(2.0)), at(Math.max(0, outroStart - 2.0)), 0.28, 0, 0.3);

  // Outro: groove softens then resolves cleanly on the final line
  pad(outroStart, TOTAL_BEATS, 0.28);
  groove(outroStart, Math.floor(closeBeat), 0.78);
  hit(closeBeat, 0.62);
  ["D5", "F5", "A5", "D6", "F6"].forEach((n, i) => {
    m.add(pluck(hz(n), 1.4), at(closeBeat) + i * 0.055, 0.18, i % 2 ? 0.45 : -0.45, 0.65);
  });

  m.duck(kicks, 0.28, 0.18);
  m.finish(1.2);
  m.write(file);
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("moto-oil/music.ts")) {
  writeMusic("apps/moto-oil/out/music.wav").then(() => console.log(`wrote apps/moto-oil/out/music.wav (${SECONDS} s)`));
}
