// Film 8: riding into a flood (Click 125i). Facts: .state/moto/facts/baha.md. See films/oil/script.ts for how a script is written.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 1, say: "Baha. | Kaya ba ng motor mo? | Sabi ng tropa mo, | 'Kaya 'yan!' | Naka-jeep siya.", cap: "*Baha.*|Kaya ba ng motor mo?|Sabi ng tropa mo,|*'Kaya 'yan!'*|Naka-*jeep* siya." },
  { id: "ilong", gap: 0.6, say: "Hindi paa mo | ang dapat mong isipin. | 'Yung ilong | ng makina mo.", cap: "Hindi *paa* mo|ang dapat mong isipin.|'Yung *ilong*|ng *makina* mo." },
  { id: "higop", gap: 0.9, say: "Sa air filter | humihinga ang makina. | 'Pag inabot ng tubig, | hihigop 'yan. | Parang milk tea.", cap: "Sa *air filter*|humihinga ang makina.|'Pag inabot ng tubig,|*hihigop* 'yan.|Parang *milk tea.*" },
  { id: "piga", gap: 0.9, say: "Ang hangin, | napipiga. | Ang tubig, | hindi. | Parang tropa mong | matigas ang ulo.", cap: "Ang *hangin,*|*napipiga.*|Ang *tubig,*|*hindi.*|Parang tropa mong|*matigas ang ulo.*" },
  { id: "rod", gap: 0.9, say: "Kaya 'pag umikot ang makina, | 'yung connecting rod | ang susuko. | Baluktot.", cap: "Kaya 'pag umikot ang makina,|'yung *connecting rod*|ang *susuko.*|*Baluktot.*" },
  { id: "start", gap: 0.9, say: "Kaya 'pag namatayan ka sa baha, | huwag mong i-start! | Kahit isang beses. | Kahit | 'testing lang.'", cap: "Kaya 'pag namatayan ka sa baha,|*huwag mong i-start!*|Kahit *isang beses.*|Kahit|*'testing lang.'*" },
  { id: "tulak", gap: 1.3, say: "Itulak mo. | Libreng leg day.", cap: "*Itulak* mo.|Libreng *leg day.*" },
  { id: "gauge", gap: 0.7, say: "Sa flood gauge ng M-M-D-A, | hanggang gutter, | eight inches. | Hanggang tuhod, | nineteen. | Hindi na pwede | ang maliliit na sasakyan.", cap: "Sa flood gauge ng *MMDA,*|hanggang *gutter,*|*8 inches.*|Hanggang *tuhod,*|*19.*|*Hindi na pwede*|ang maliliit na sasakyan." },
  { id: "tiyan", gap: 0.9, say: "Ang Click, | thirteen centimeters lang | mula kalsada hanggang tiyan. | Gutter pa lang, | basa na ang pusod.", cap: "Ang *Click,*|*13 cm* lang|mula kalsada hanggang *tiyan.*|*Gutter* pa lang,|basa na ang *pusod.*" },
  { id: "daga", gap: 0.7, say: "At 'yung tubig, | may ihi ng daga. | Leptospirosis. | Kahit walang sugat, | sabi ng D-O-H, | magpa-check up ka.", cap: "At 'yung tubig,|may *ihi ng daga.*|*Leptospirosis.*|Kahit *walang sugat,*|sabi ng *DOH,*|magpa-*check up* ka." },
  { id: "latte", gap: 1, say: "Pag-ahon mo, | silipin ang langis. | 'Pag kulay gatas, | may tubig na 'yan. | Hindi 'yan latte.", cap: "Pag-ahon mo,|silipin ang *langis.*|'Pag kulay *gatas,*|may *tubig* na 'yan.|Hindi 'yan *latte.*" },
  { id: "goto", gap: 0.8, say: "Pinakamagandang diskarte? | Huwag tumawid. | Mag-goto ka muna.", cap: "Pinakamagandang *diskarte?*|*Huwag tumawid.*|Mag-*goto* ka muna." },
  { id: "hoy", gap: 2.8, say: "Hoy! | 'Yung tsinelas mo, | nauna na | sa Cavite.", cap: "*Hoy!*|'Yung *tsinelas* mo,|nauna na|sa *Cavite.*" },
];
