// "Sa manibela mo ba ikinakabit ang bagong phone?" Engine shake and a phone's camera, then the anti-distracted driving law. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "'Yung bagong phone mo, | sa manibela mo ba | ikinakabit?", cap: "'Yung *bagong phone* mo,|sa *manibela* mo ba|ikinakabit?" },
  { id: "ayaw", gap: 0.7, say: "May parte sa loob niyan | na ayaw ng alog. | Kapag nasira, | malabo na lahat ng selfie. | At hindi pa 'yan | ang pinakamahal.", cap: "May parte sa loob niyan|na ayaw ng *alog.*|Kapag nasira,|*malabo* na lahat ng selfie.|At hindi pa 'yan|ang *pinakamahal.*" },
  { id: "lente", gap: 0.6, say: "Sa loob ng camera, | may lenteng nakalutang. | Siya ang pumipigil sa alog. | Parang waiter | na may dalang sabaw.", cap: "Sa loob ng *camera,*|may lenteng *nakalutang.*|Siya ang pumipigil sa alog.|Parang *waiter*|na may dalang *sabaw.*" },
  // Apple support 102175: not advised on high-power engines; a damping mount for small ones.
  { id: "alog", gap: 0.7, say: "Kaya niya ang lakad mo. | Pero ang makina, | libo-libong alog kada minuto. | Apple na ang nagsabi, | puwedeng masira.", cap: "Kaya niya ang *lakad* mo.|Pero ang *makina,*|*libo-libong* alog kada minuto.|*Apple* na ang nagsabi,|puwedeng *masira.*" },
  { id: "selfie", gap: 1.5, say: "Selfie mo dati, | artista. | Selfie mo ngayon, | CCTV ng barangay.", cap: "Selfie mo *dati,*|*artista.*|Selfie mo *ngayon,*|*CCTV* ng barangay." },
  // RA 10913: also while stopped at a red light; 5,000 pesos the first time.
  { id: "mahal", gap: 0.7, say: "Eto 'yung mas mahal. | Pindutin mo habang naka-red light, | limang libo. | Oo, | kahit nakahinto ka.", cap: "Eto 'yung *mas mahal.*|Pindutin mo habang naka-*red light,*|*₱5,000.*|Oo,|kahit *nakahinto* ka." },
  { id: "tama", gap: 0.7, say: "Puwede sa manibela, | basta hindi harang sa tingin. | Lagyan ng pang-iwas alog. | O ibulsa mo na lang.", cap: "*Puwede* sa manibela,|basta hindi *harang* sa tingin.|Lagyan ng *pang-iwas alog.*|O *ibulsa* mo na lang." },
  { id: "follow", gap: 1.4, say: "Follow, bago masira ang susunod. | Ikaw, | saan nakalagay ang phone mo?", cap: "*Follow,* bago masira ang susunod.|Ikaw,|*saan* nakalagay ang phone mo?" },
];
