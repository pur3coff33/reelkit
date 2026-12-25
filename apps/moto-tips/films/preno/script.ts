// Film 7: front or rear brake? (XRM 125). Facts: .state/moto/facts/preno.md. See films/oil/script.ts for how a script is written.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.7, say: "Front brake, | o rear brake? | Sabi ng tropa mo, | 'Likod lang! | Sesemplang ka sa harap!'", cap: "*Front* brake,|o *rear* brake?|Sabi ng tropa mo,|*'Likod lang!*|Sesemplang ka sa *harap!'*" },
  { id: "tropa", gap: 1.1, say: "'Yang tropa mo, | 'yan din 'yung nagsasabing | 'Malapit na ako,' | habang naliligo pa.", cap: "'Yang tropa mo,|'yan din 'yung nagsasabing|*'Malapit na ako,'*|habang *naliligo* pa." },
  { id: "bigat", gap: 1, say: "'Pag pumreno ka, | tumatapon ang bigat | sa harap. | Parang mga pasahero | ng jeep.", cap: "'Pag *pumreno* ka,|tumatapon ang bigat|sa *harap.*|Parang mga *pasahero*|ng jeep." },
  { id: "dikit", gap: 0.6, say: "Kaya 'yung gulong sa harap, | lalong dumidikit sa kalsada. | Seventy percent ng preno mo, | nandiyan. | O higit pa.", cap: "Kaya 'yung gulong sa harap,|lalong *dumidikit* sa kalsada.|*70%* ng preno mo,|*nandiyan.*|O higit pa." },
  { id: "test", gap: 0.6, say: "May nag-test sa Malaysia. | Fifty kilometers per hour. | Sabay ang preno, | seventeen meters. | Likod lang, | twenty-eight.", cap: "May nag-test sa *Malaysia.*|*50 kph.*|*Sabay* ang preno,|*17 metro.*|*Likod* lang,|*28.*" },
  { id: "jeep", gap: 1.2, say: "Eleven meters ang diperensya. | Halos dalawang jeep 'yan.", cap: "*11 metro* ang diperensya.|Halos *dalawang jeep* 'yan." },
  { id: "piga", gap: 1.3, say: "Pero huwag mong bibiglain. | Pigain mo, | parang calamansi. | Hindi hampas, | parang may ipis.", cap: "Pero huwag mong *bibiglain.*|*Pigain* mo,|parang *calamansi.*|Hindi *hampas,*|parang may *ipis.*" },
  { id: "sabay", gap: 0.6, say: "Sabay. | Harap at likod. | Dahan-dahan, | tapos diin.", cap: "*Sabay.*|*Harap* at *likod.*|Dahan-dahan,|*tapos diin.*" },
  { id: "ingat", gap: 0.7, say: "Sa kurbada, | sa buhangin, | sa basa, | bago ka pa pumasok, | mabagal ka na.", cap: "Sa *kurbada,*|sa *buhangin,*|sa *basa,*|bago ka pa pumasok,|*mabagal* ka na." },
  { id: "utak", gap: 1, say: "At 'yung utak mo, | late din. | Bago ka pa makapreno, | fourteen meters na | ang natakbo mo.", cap: "At 'yung *utak* mo,|*late* din.|Bago ka pa makapreno,|*14 metro* na|ang natakbo mo." },
  { id: "lote", gap: 1, say: "Kaya mag-practice ka | sa bakanteng lote. | Huwag | sa likod ng truck.", cap: "Kaya mag-*practice* ka|sa *bakanteng lote.*|Huwag|sa likod ng *truck.*" },
  { id: "teka", gap: 2.8, say: "Teka. | Kelan ka ba huling nagpalit | ng brake pad? | Naku. | Mas makapal pa | 'yung potato chips ko.", cap: "*Teka.*|Kelan ka ba huling nagpalit|ng *brake pad?*|Naku.|Mas makapal pa|'yung *potato chips* ko." },
];
