// Film 12: is a 300-peso helmet good enough? (Dream-type underbone). Facts: .state/moto/facts/helmet.md. See films/oil/script.ts for how a script is written.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 1, say: "Three hundred pesos na helmet. | Pwede na? | Depende. | Magkano ba | ang ulo mo?", cap: "*₱300* na *helmet.*|Pwede na?|Depende.|Magkano ba|ang *ulo* mo?" },
  { id: "takip", gap: 1, say: "Basta may takip sa ulo? | Kaldero, | hindi. | Balde, | hindi. | Pakwan, | lalong hindi.", cap: "Basta may *takip* sa ulo?|*Kaldero,*|hindi.|*Balde,*|hindi.|*Pakwan,*|lalong *hindi.*" },
  { id: "sticker", gap: 0.6, say: "Sa batas, | walang nakasulat na presyo. | Ang hahanapin, | 'yung sticker. | P-S, | o I-C-C.", cap: "Sa batas,|walang nakasulat na *presyo.*|Ang hahanapin,|'yung *sticker.*|*PS,*|o *ICC.*" },
  { id: "peke", gap: 1, say: "Pero may pekeng sticker. | Kaya i-scan mo ang Q-R | sa app ng D-T-I. | 'Pag 'No record found,' | no helmet ka rin.", cap: "Pero may *pekeng* sticker.|Kaya i-scan mo ang *QR*|sa app ng *DTI.*|'Pag *'No record found,'*|*no helmet* ka rin." },
  { id: "multa", gap: 1.1, say: "Walang helmet, | one thousand five hundred ang multa. | Substandard na helmet, | three thousand. | Doble. | Mas mahal | ang mura.", cap: "Walang helmet,|*₱1,500* ang multa.|*Substandard* na helmet,|*₱3,000.*|*Doble.*|Mas *mahal*|ang *mura.*" },
  { id: "siko", gap: 1.1, say: "Helmet sa siko? | Huli ka rin. | Pero safe | ang siko mo.", cap: "Helmet sa *siko?*|*Huli* ka rin.|Pero *safe*|ang *siko* mo." },
  { id: "ulam", gap: 1.1, say: "May isa, | ginawang lalagyan ng ulam. | Nahuli. | Makalipas ang labinlimang minuto, | nahuli ulit.", cap: "May isa,|ginawang lalagyan ng *ulam.*|Nahuli.|Makalipas ang *labinlimang minuto,*|nahuli *ulit.*" },
  { id: "strap", gap: 0.9, say: "Nakasuot nga, | hindi naman naka-strap. | Sombrero 'yan. | Isang daliri lang | ang dapat kasya.", cap: "Nakasuot nga,|hindi naman naka-*strap.*|*Sombrero* 'yan.|*Isang daliri* lang|ang dapat kasya." },
  { id: "foam", gap: 0.9, say: "'Yung foam sa loob, | isang beses lang sumasalo. | Naaksidente na? | Palitan na. | Hindi na 'yan babalik sa dati.", cap: "'Yung *foam* sa loob,|*isang beses* lang sumasalo.|Naaksidente na?|*Palitan* na.|Hindi na 'yan *babalik* sa dati." },
  { id: "pag", gap: 0.8, say: "Sa pag-aaral, | kapag naka-helmet sa aksidente, | forty-two percent na mas mababa | ang tsansang mamatay. | 'Yan ang sulit.", cap: "Sa pag-aaral,|kapag naka-*helmet* sa aksidente,|*42%* na mas mababa|ang *tsansang mamatay.*|*'Yan* ang sulit." },
  { id: "renta", gap: 0.9, say: "Kaya 'yung helmet, | hindi 'yan gastos. | Bahay 'yan | ng utak mo.", cap: "Kaya 'yung helmet,|hindi 'yan *gastos.*|*Bahay* 'yan|ng *utak* mo." },
  { id: "teka", gap: 2.8, say: "Teka. | 'Yung manok, | naka-helmet. | Ikaw?", cap: "*Teka.*|'Yung *manok,*|naka-*helmet.*|*Ikaw?*" },
];
