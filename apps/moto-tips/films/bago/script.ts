// "Bagong motor: dahan-dahan ba, o birit agad?" Break-in, three riders, one real turtle. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Bagong motor. | Dahan-dahan ba, | o birit agad?", cap: "Bagong *motor.*|*Dahan-dahan* ba,|o *birit* agad?" },
  { id: "plastik", gap: 0.6, say: "May plastik pa | ang upuan. | Mamaya na natin 'yan | pag-usapan.", cap: "May *plastik* pa|ang upuan.|Mamaya na natin 'yan|*pag-usapan.*" },
  { id: "dahan", gap: 0.4, say: "Si Kuya Dahan. | Trenta lang, | buong araw.", cap: "Si Kuya *Dahan.*|*30* lang,|buong araw." },
  { id: "pagong", gap: 1.6, say: "Nalampasan siya | ng pagong.", cap: "*Nalampasan* siya|ng pagong." },
  { id: "mental", gap: 0.8, say: "Ang tawag diyan, | turtle mentality.", cap: "Ang tawag diyan,|*turtle mentality.*" },
  { id: "birit", gap: 1.5, say: "Si Kuya Birit. | Sagad agad.", cap: "Si Kuya *Birit.*|*Sagad* agad." },
  { id: "luto", gap: 0.7, say: "Luto.", cap: "*Luto.*" },
  { id: "taho", gap: 0.8, say: "Si Ate Taho. | Takbo, | hinto, | taho. | Takbo, | hinto, | taho.", cap: "Si Ate *Taho.*|Takbo,|hinto,|*taho.*|Takbo,|hinto,|*taho.*" },
  { id: "sapatos", gap: 0.9, say: "Ang bagong makina, | parang bagong sapatos. | Hindi mo itatago, | hindi mo rin | ipangtatakbo agad. | Ilalakad mo muna.", cap: "Ang bagong makina,|parang bagong *sapatos.*|Hindi mo *itatago,*|hindi mo rin|*ipangtatakbo* agad.|Ilalakad mo muna." },
  { id: "loob", gap: 0.8, say: "Sa loob, | magaspang pa | ang mga piyesa. | Kailangan nilang | magkakilala.", cap: "Sa loob,|*magaspang* pa|ang mga piyesa.|Kailangan nilang|*magkakilala.*" },
  // Honda Click125i manual: avoid full throttle for the first 500 km; first oil change at 1,000 km.
  { id: "sagot", gap: 0.9, say: "Kaya ang tama, | si Ate Taho. | Paiba-iba ang bilis, | walang sagad | sa unang limang daang kilometro.", cap: "Kaya ang tama,|si Ate *Taho.*|*Paiba-iba* ang bilis,|walang *sagad*|sa unang *500 km.*" },
  { id: "langis", gap: 0.8, say: "At sa isang libong kilometro, | palit agad ng langis. | Nandoon ang kinaskas.", cap: "At sa *1,000 km,*|palit agad ng *langis.*|Nandoon ang kinaskas." },
  { id: "follow", gap: 1.5, say: "Follow, | at puwede mo nang tanggalin | ang plastik. | Ilang kilometro na ang sa 'yo?", cap: "*Follow,*|at puwede mo nang tanggalin|ang *plastik.*|Ilang *kilometro* na ang sa 'yo?" },
];
