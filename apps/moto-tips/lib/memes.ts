// Props for jokes people know from their own feeds. Say in the film's post.md where a joke comes from.
import { CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from "three";
import { shade, std } from "../../moto-gas/util";
import { box } from "./props";

export type Msg = { /** me: right side */ me?: boolean; text: string; /** small grey print under a bubble ("Seen") instead of a bubble */ note?: boolean };
/** A phone standing up, 0.3 m tall, showing a conversation; `set(n)` shows the first n messages (between: the next one pops in). */
export class Chat {
  root = new Group(); private g: CanvasRenderingContext2D; private t: CanvasTexture; private last = -1;
  constructor(private who: string, private list: Msg[], private note = "Active now") {
    const c = document.createElement("canvas"); c.width = 620; c.height = 1240; this.g = c.getContext("2d")!; this.t = new CanvasTexture(c); this.t.colorSpace = SRGBColorSpace; this.t.anisotropy = 16;
    const s = new Mesh(new PlaneGeometry(0.143, 0.286), new MeshBasicMaterial({ map: this.t, toneMapped: false })); s.position.set(0, 0.156, 0.0083);
    this.root.add(box(0.155, 0.312, 0.016, std(0x15161a, 0.25, 0.6), 0, 0.156, 0, 0.007)); shade(this.root); this.root.add(s); this.set(0);
  }
  set(n: number) {
    if (n === this.last) return; this.last = n; const g = this.g, W = 620, H = 1240, F = "Nunito, Arial";
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, W, H); g.fillStyle = "#f3f4f6"; g.fillRect(0, 0, W, 170);
    g.fillStyle = "#e0218a"; g.beginPath(); g.arc(88, 104, 42, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = `900 46px ${F}`; g.textAlign = "center"; g.fillText(this.who[0], 88, 120); g.textAlign = "left"; g.fillStyle = "#16171a"; g.font = `900 46px ${F}`; g.fillText(this.who, 152, 100); g.fillStyle = "#3aa757"; g.font = `700 30px ${F}`; g.fillText(this.note, 152, 142);
    g.fillStyle = "#f3f4f6"; g.fillRect(0, H - 130, W, 130); g.fillStyle = "#fff"; g.beginPath(); g.roundRect(30, H - 104, W - 60, 78, 39); g.fill(); g.fillStyle = "#a4a8b0"; g.font = `700 36px ${F}`; g.fillText("Aa", 62, H - 52);
    let y = H - 160; for (let i = this.list.length - 1; i >= 0; i--) { const m = this.list[i];
      const k = Math.min(1, Math.max(0, n - i)); if (!k) continue; if (m.note) { g.globalAlpha = k; g.fillStyle = "#8a8f99"; g.font = `900 50px ${F}`; g.textAlign = "right"; g.fillText(m.text, W - 40, y - 12); g.textAlign = "left"; g.globalAlpha = 1; y -= 78 * k; continue; } g.font = `900 78px ${F}`; const rows: string[] = [""]; for (const w of m.text.split(" ")) { const r = `${rows[rows.length - 1]} ${w}`.trim(); if (g.measureText(r).width > 470 && rows[rows.length - 1]) rows.push(w); else rows[rows.length - 1] = r; }
      const w = Math.max(...rows.map((r) => g.measureText(r).width)) + 72, h = rows.length * 84 + 48, x = m.me ? W - 30 - w : 30; y -= h * k; g.save(); g.translate(m.me ? x + w : x, y + h * k); g.scale(k, k); g.translate(m.me ? -w : 0, -h); g.fillStyle = m.me ? "#0a7cff" : "#e7e9ee"; g.beginPath(); g.roundRect(0, 0, w, h, 46); g.fill(); g.fillStyle = m.me ? "#fff" : "#16171a"; rows.forEach((r, j) => g.fillText(r, 36, 88 + j * 84)); g.restore(); y -= 26 * k;
    } this.t.needsUpdate = true;
  }
}
