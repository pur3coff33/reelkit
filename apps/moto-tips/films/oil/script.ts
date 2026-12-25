// Film 1: "10W-40 o 20W-40?" What the narrator says (| = a caption phrase begins), the silence after each line (room for the
// gags), and the captions, phrase by phrase; *starred* words are yellow.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.55, say: "Ten double-u forty, o twenty double-u forty? | Kung akala mo watts 'yung double-u, | hindi 'yan bumbilya!", cap: "*10W-40* o *20W-40?*|Kung akala mo *watts* 'yung W,|hindi 'yan *bumbilya!*" },
  { id: "winter", gap: 1.35, say: "Winter 'yan. | Oo, winter. | Sa Pilipinas.", cap: "*Winter* 'yan.|Oo, *winter.*|Sa *Pilipinas.*" },
  { id: "cold", gap: 0.35, say: "'Yung unang numero, | para 'yan sa lamig. | Mas mababa, | mas madaling dumaloy ang langis, | kahit giniginaw.", cap: "'Yung *unang numero,*|para 'yan sa *lamig.*|Mas mababa,|mas madaling *dumaloy* ang langis,|kahit *giniginaw.*" },
  { id: "test", gap: 0.4, say: "'Yung ten double-u, | sinusubukan sa | negative twenty-five degrees. | 'Yung twenty double-u, | sa negative fifteen.", cap: "'Yung *10W,*|sinusubukan sa|*−25 degrees.*|'Yung *20W,*|sa *−15.*" },
  { id: "baguio", gap: 0.45, say: "E ang pinakamalamig | na naitala sa Baguio? | Six point three. | Positive pa 'yan!", cap: "E ang *pinakamalamig*|na naitala sa *Baguio?*|*6.3 °C.*|*Positive* pa 'yan!" },
  { id: "chill", gap: 0.7, say: "Ikaw, naka-jacket na. | 'Yung langis mo, | chill lang.", cap: "Ikaw, naka-*jacket* na.|'Yung langis mo,|*chill* lang." },
  { id: "forty", gap: 0.6, say: "'Yung forty naman sa dulo, | kapal 'yan ng langis | kapag mainit na ang makina. | Parehong forty? | Halos magkasing-kapal lang.", cap: "'Yung *40* naman sa dulo,|*kapal* 'yan ng langis|kapag *mainit* na ang makina.|Parehong *40?*|Halos *magkasing-kapal* lang." },
  { id: "diff", gap: 0.4, say: "Kaya dito sa atin, | maliit lang ang diperensya nila. | Sa unang start sa umaga, | mas mabilis lang umakyat | nang konti ang ten double-u.", cap: "Kaya dito sa atin,|*maliit* lang ang diperensya nila.|Sa *unang start* sa umaga,|mas mabilis lang umakyat|nang *konti* ang 10W." },
  { id: "lugaw", gap: 0.45, say: "E 'yung sabi ng tropa mo, | mas malapot, | mas matibay? | Langis 'yan, | hindi lugaw! | Kapag sobrang lapot, | hirap umikot ang makina, | at mas malakas sa gas.", cap: "E 'yung sabi ng tropa mo,|*mas malapot,*|*mas matibay?*|Langis 'yan,|hindi *lugaw!*|Kapag sobrang lapot,|*hirap umikot* ang makina,|at *mas malakas sa gas.*" },
  { id: "jaso", gap: 0.4, say: "Ang mas importante, | 'yung maliliit na letra sa likod. | JASO MA, | kung may clutch lever ang motor mo. | JASO MB, | para sa maraming scooter.", cap: "Ang mas importante,|'yung *maliliit na letra* sa likod.|*JASO MA,*|kung may *clutch lever* ang motor mo.|*JASO MB,*|para sa maraming *scooter.*" },
  { id: "manual", gap: 0.75, say: "At 'yung tamang numero? | Nasa manual. | Oo, 'yung librong ginawa mong | patungan ng kaldero.", cap: "At 'yung *tamang numero?*|Nasa *manual.*|Oo, 'yung librong ginawa mong|*patungan ng kaldero.*" },
  { id: "toyo", gap: 0.95, say: "Tapos, magpa-change oil ka naman. | 'Yung langis mo, | mukha nang toyo.", cap: "Tapos, magpa-*change oil* ka naman.|'Yung langis mo,|mukha nang *toyo.*" },
  { id: "hoy", gap: 1.9, say: "Hoy! | 'Wag mong isawsaw!", cap: "*Hoy!*|'Wag mong *isawsaw!*" },
];
