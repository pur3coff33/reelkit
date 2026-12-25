// "Paano ba lumabas sa rotonda?" About a minute: who goes first, and when to use the signal lights. Sources in post.md. See films/oil/script.ts for how a script is written.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.7, say: "Kanina ka pa umiikot | sa rotonda, | kasi hindi mo alam | kung paano lumabas?", cap: "Kanina ka pa *umiikot*|sa *rotonda,*|kasi hindi mo alam|kung paano *lumabas?*" },
  { id: "sagot", gap: 0.8, say: "Signal light lang | ang sagot diyan.", cap: "*Signal light* lang|ang sagot diyan." },
  { id: "una", gap: 1.0, say: "Bago pumasok, | bagal muna. | 'Yung nasa loob na, | siya ang mauuna. | Kahit tricycle pa 'yan.", cap: "Bago pumasok,|*bagal* muna.|'Yung *nasa loob* na,|siya ang *mauuna.*|Kahit *tricycle* pa 'yan." },
  { id: "liko", gap: 0.9, say: "Lilipat sa loob? | Kaliwa. | Palabas na? | Kanan.", cap: "Lilipat sa *loob?*|*Kaliwa.*|*Palabas* na?|*Kanan.*" },
  { id: "kailan", gap: 1.1, say: "Kailan ang kanan? | Paglampas mo ng exit | bago 'yung sa'yo.", cap: "*Kailan* ang kanan?|Paglampas mo ng exit|*bago* 'yung sa'yo." },
  { id: "agad", gap: 0.8, say: "Pero kung unang exit ka, | kanan na agad, | bago pa pumasok.", cap: "Pero kung *unang exit* ka,|*kanan* na agad,|bago pa pumasok." },
  { id: "hazard", gap: 1.1, say: "Huwag naka-hazard. | Ano 'yan, | mixed signals?", cap: "Huwag naka-*hazard.*|Ano 'yan,|*mixed signals?*" },
  { id: "lampas", gap: 2.6, say: "Lumampas ka? | Huwag pumreno, | huwag umatras. | Ikot ka lang ulit.", cap: "*Lumampas* ka?|Huwag *pumreno,*|huwag *umatras.*|*Ikot* ka lang ulit." },
  { id: "patay", gap: 1.0, say: "At pagkalabas, | patayin ang signal. | Tapos na ang Pasko.", cap: "At pagkalabas,|*patayin* ang signal.|Tapos na ang *Pasko.*" },
  { id: "crush", gap: 3.3, say: "Buti pa ang motor mo, | may signal. | 'Yung crush mo, | wala.", cap: "Buti pa ang motor mo,|may *signal.*|'Yung *crush* mo,|*wala.*" },
];
