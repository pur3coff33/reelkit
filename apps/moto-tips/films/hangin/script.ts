// Film 6: nitrogen or plain air in the tyres (NMAX 155). Facts: .state/moto/facts/hangin.md. See films/oil/script.ts for how a script is written.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.9, say: "Nagpa-nitrogen ka ng gulong? | Sosyal! | May sasabihin ako. | Huwag kang iiyak.", cap: "Nagpa-*nitrogen* ka ng gulong?|*Sosyal!*|May sasabihin ako.|Huwag kang *iiyak.*" },
  { id: "libre", gap: 1, say: "'Yung hanging hinihinga mo ngayon, | seventy-eight percent nitrogen na. | Libre. | Naka-subscribe ka na | habang buhay.", cap: "'Yung hanging *hinihinga* mo ngayon,|*78%* *nitrogen* na.|*Libre.*|Naka-*subscribe* ka na|habang buhay." },
  { id: "plane", gap: 1.3, say: "Saan ba talaga kailangan 'yan? | Sa malalaking eroplano. | Ikaw ba, | mag-te-take off?", cap: "Saan ba talaga *kailangan* 'yan?|Sa malalaking *eroplano.*|Ikaw ba,|*mag-te-take off?*" },
  { id: "claim", gap: 0.5, say: "Mas mabagal naman daw sumingaw. | Totoo 'yan. | May nag-test. | Isang taong tinambay ang mga gulong.", cap: "Mas mabagal naman daw *sumingaw.*|*Totoo* 'yan.|May nag-*test.*|*Isang taong* tinambay ang mga gulong." },
  { id: "nums", gap: 0.5, say: "Ang nitrogen, | two point two P-S-I ang nabawas. | Ang ordinaryong hangin, | three point five.", cap: "Ang *nitrogen,*|*2.2 PSI* ang nabawas.|Ang *ordinaryong hangin,*|*3.5.*" },
  { id: "diff", gap: 1.1, say: "Ang lamang, | one point three P-S-I. | Sa isang taon. | Mas mabilis pang kumunat | ang chicharon mo.", cap: "Ang *lamang,*|*1.3 PSI.*|Sa *isang taon.*|Mas mabilis pang kumunat|ang *chicharon* mo." },
  { id: "prob", gap: 1, say: "Ang tunay na problema, | hindi kung anong hangin. | Kundi kung | may hangin pa.", cap: "Ang *tunay* na problema,|hindi kung *anong* hangin.|Kundi kung|*may hangin pa.*" },
  { id: "mangga", gap: 1.2, say: "Kelan mo huling | chineck ang gulong mo? | At huwag mong pisilin. | Hindi 'yan mangga.", cap: "Kelan mo huling|*chineck* ang gulong mo?|At huwag mong *pisilin.*|Hindi 'yan *mangga.*" },
  { id: "kulang", gap: 0.8, say: "'Pag kulang sa hangin, | pangit lumiko, | mabilis mapudpod, | at mas malakas pa sa gas.", cap: "'Pag *kulang* sa hangin,|pangit *lumiko,*|mabilis *mapudpod,*|at mas malakas pa sa *gas.*" },
  { id: "gawin", gap: 1, say: "Kaya linggo-linggo, | i-check mo, | habang malamig ang gulong. | 'Yung tamang P-S-I, | nasa manual. | Oo, | 'yung pinampapaypay mo.", cap: "Kaya *linggo-linggo,*|i-check mo,|habang *malamig* ang gulong.|'Yung tamang *PSI,*|nasa *manual.*|Oo,|'yung *pinampapaypay* mo." },
  { id: "sulit", gap: 0.9, say: "Kung libre ang nitrogen, | go. | Kung may bayad, | i-fishball mo na lang.", cap: "Kung *libre* ang nitrogen,|*go.*|Kung may *bayad,*|i-*fishball* mo na lang." },
  { id: "teka", gap: 2.6, say: "Teka. | 'Yung utot, | may nitrogen din. | Hoy! | Huwag mong subukan!", cap: "*Teka.*|'Yung *utot,*|may *nitrogen* din.|*Hoy!*|Huwag mong subukan!" },
];
