// "Naka-LED ka na, bakit madilim pa rin?" A reflector is made for one spot of light; then aiming. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Naka-LED ka na. | Bakit madilim pa rin | ang daan mo?", cap: "Naka-*LED* ka na.|Bakit *madilim* pa rin|ang daan mo?" },
  { id: "bulag", gap: 0.7, say: "Bulag ang kasalubong mo. | Ikaw naman, | lubak pa rin ang tama. | Ang totoo, | hindi lakas ang kulang.", cap: "*Bulag* ang kasalubong mo.|Ikaw naman,|*lubak* pa rin ang tama.|Ang totoo,|hindi *lakas* ang kulang." },
  // Philips: a beam comes out parallel only when the filament sits exactly at the focal point; the H7 tolerance is 0.2 mm.
  { id: "tuldok", gap: 0.6, say: "Sa loob ng headlight, | may salamin. | Nakasukat 'yan | sa iisang tuldok ng ilaw.", cap: "Sa loob ng *headlight,*|may *salamin.*|Nakasukat 'yan|sa *iisang tuldok* ng ilaw." },
  { id: "hose", gap: 0.7, say: "Parang hose. | Tama ang pisil, | diretso. | Mali ang pisil, | basa ang kapitbahay.", cap: "Parang *hose.*|*Tama* ang pisil,|*diretso.*|*Mali* ang pisil,|basa ang *kapitbahay.*" },
  { id: "sabog", gap: 0.6, say: "Kapag wala sa tuldok | ang LED mo, | sabog ang ilaw. | Sa mata, | hindi sa kalsada.", cap: "Kapag *wala sa tuldok*|ang LED mo,|*sabog* ang ilaw.|Sa *mata,*|hindi sa *kalsada.*" },
  { id: "manok", gap: 2.0, say: "Alas dos ng madaling-araw. | Akala ng manok, | umaga na.", cap: "*Alas dos* ng madaling-araw.|Akala ng *manok,*|*umaga* na." },
  { id: "tapat", gap: 0.6, say: "Ang ayos, dalawa. | Una, | ang chip ng LED, | dapat nasa puwesto | ng dating filament.", cap: "Ang ayos, *dalawa.*|Una,|ang *chip* ng LED,|dapat nasa *puwesto*|ng dating *filament.*" },
  { id: "pader", gap: 0.8, say: "Pangalawa, itutok mo. | Tapat sa pader, | dapat mas mababa | ang tama ng ilaw | kaysa sa headlight.", cap: "Pangalawa, *itutok* mo.|Tapat sa *pader,*|dapat *mas mababa*|ang tama ng ilaw|kaysa sa *headlight.*" },
  { id: "follow", gap: 1.4, say: "Follow, para may liwanag ang buhay. | Stock o LED, | ano ang ilaw mo?", cap: "*Follow,* para may liwanag ang buhay.|*Stock* o *LED,*|ano ang ilaw mo?" },
];
