// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

const by = (t: number) => t - 0.12;
export const CUTS = {
  pababa: 0, neutral: by(W.hook[1]), tipid: by(W.hook[2]), talaga: by(W.hook[3]),
  naka: by(W.inom[0]), andar: by(W.inom[1]), inom: by(W.inom[2]), shot: by(W.inom[3]),
  fi: by(W.putol[0]), baliktad: by(W.putol[1]), gear: by(W.putol[2]), sarado: by(W.putol[3]), gupit: by(W.putol[4]), diet: by(W.putol[5]),
  magkano: by(W.piso[0]), sampu: by(W.piso[1]), dalawa: by(W.piso[2]), milyon: by(W.piso[3]),
  kendi: by(W.kendi[0]), sugal: by(W.kendi[1]), timbang: by(W.kendi[3]),
  takbo: by(W.pasan[0]), lubid: by(W.pasan[1]) - 0.35, pasan: by(W.pasan[2]),
  haba: by(W.isaw[0]), preno: by(W.isaw[1]), isaw: by(W.isaw[3]),
  sobra: by(W.fade[0]), kapit: by(W.fade[1]), pisil: by(W.fade[2]), ayaw: by(W.fade[3]),
  manual: by(W.manual[0]), bawas: by(W.manual[3]), pigil: by(W.manual[4]),
  susi: by(W.patay[0]), gearbox: by(W.patay[2]), tuyo: by(W.patay[3]),
  kaya: by(W.kaya[0]), low: by(W.kaya[1]), sarado2: by(W.kaya[2]), chill: by(W.kaya[3]),
  ilaw: by(W.teka[0]), away: by(W.teka[2]),
};
export const AT = {
  n: W.hook[1] + 0.32, wings: W.hook[2] + 0.08, stare: W.hook[3] + 1.0, // the lever finds N; the tropa's arms; the rooster looks at us
  n2: W.inom[0] + 0.5, sip: W.inom[2] + 0.05, shot: W.inom[4] + 0.12,
  flip: W.putol[1] + 0.12, click1: W.putol[2] + 0.45, shut: W.putol[3] + 0.12, snip: W.putol[4] + 0.2, cake: W.putol[5] + 0.32,
  tag: W.piso[0] + 0.1, coin1: W.piso[2] + 0.35, coin2: W.piso[2] + 0.8, rich: W.piso[3] + 0.06,
  candy: W.kendi[0] + 0.05, bet: W.kendi[2] + 0.12, tip: W.kendi[3] + 0.7,
  snap: W.pasan[1] + 0.3, load1: W.pasan[2] + 0.1, load2: W.pasan[2] + 0.6, load3: W.pasan[3] + 0.0, last: W.pasan[3] + 0.62,
  hot: W.isaw[2] + 0.05, isaw: W.isaw[4] + 0.1,
  weak: W.fade[1] + 0.12, pull1: W.fade[2] + 0.08, pull2: W.fade[2] + 0.42, pull3: W.fade[2] + 0.76, gone: W.fade[3] + 0.15,
  open: W.manual[1] + 0.3, page: W.manual[2] + 0.1, down1: W.manual[3] + 0.3, down2: W.manual[3] + 0.85, hold: W.manual[5] + 0.1,
  off: W.patay[1] + 0.35, dry: W.patay[2] + 0.75, tuyo: W.patay[3] + 0.5,
  low: W.kaya[1] + 0.12, shut2: W.kaya[2] + 0.1, chill: W.kaya[3] + 0.02,
  red: W.teka[1] + 0.05, pan: W.teka[2] + 0.35, n3: W.teka[3] + 0.35, n4: W.teka[3] + 2.0, sink: W.teka[3] + 2.9,
};
export { SECONDS };
