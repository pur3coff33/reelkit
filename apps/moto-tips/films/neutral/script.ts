// Film 9: neutral downhill to save fuel? (Raider R150 Fi). Facts: .state/moto/facts/neutral.md. See films/oil/script.ts for how a script is written.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.9, say: "Pababa ang kalsada. | I-neutral mo na 'yan! | Tipid sa gas! | Talaga ba?", cap: "*Pababa* ang kalsada.|I-*neutral* mo na 'yan!|*Tipid sa gas!*|Talaga ba?" },
  { id: "inom", gap: 1.2, say: "Naka-neutral ka, | pero umaandar pa rin ang makina. | Umiinom pa rin 'yan. | Parang tropa mong | 'isang shot lang.'", cap: "Naka-*neutral* ka,|pero umaandar pa rin ang makina.|*Umiinom* pa rin 'yan.|Parang tropa mong|*'isang shot lang.'*" },
  { id: "putol", gap: 0.9, say: "Sa maraming naka-F-I, | baliktad pa nga. | Naka-gear ka, | sarado ang throttle, | pinuputol ng computer ang gas. | Naka-diet.", cap: "Sa maraming naka-*FI,*|*baliktad* pa nga.|Naka-*gear* ka,|*sarado* ang throttle,|*pinuputol* ng computer ang gas.|Naka-*diet.*" },
  { id: "piso", gap: 0.8, say: "Magkano ba ang pinag-uusapan natin? | Ten minutes naka-neutral, | mga dalawang piso. | Dalawang piso!", cap: "Magkano ba ang *pinag-uusapan* natin?|*Sampung minutong* naka-neutral,|mga *dalawang piso.*|*Dalawang piso!*" },
  { id: "kendi", gap: 1, say: "Isang kendi. | Isinugal mo | ang preno mo | para sa isang kendi.", cap: "Isang *kendi.*|Isinugal mo|ang *preno* mo|para sa isang *kendi.*" },
  { id: "pasan", gap: 0.7, say: "Kasi 'pag naka-neutral, | walang engine brake. | Lahat ng bigat, | pasan ng preno.", cap: "Kasi 'pag naka-neutral,|walang *engine brake.*|Lahat ng bigat,|*pasan* ng preno." },
  { id: "isaw", gap: 1.3, say: "Mahabang pababa, | mahabang preno. | Umiinit 'yan. | Pwede nang mag-ihaw | ng isaw.", cap: "Mahabang *pababa,*|mahabang *preno.*|*Umiinit* 'yan.|Pwede nang mag-ihaw|ng *isaw.*" },
  { id: "fade", gap: 1, say: "At 'pag sobrang init, | humihina ang kapit. | Pisil ka nang pisil, | ayaw nang huminto.", cap: "At 'pag *sobrang init,*|*humihina* ang kapit.|*Pisil* ka nang *pisil,*|ayaw nang *huminto.*" },
  { id: "manual", gap: 0.7, say: "Sabi mismo | sa manual ng Raider, | sa matarik na pababa, | magbawas ka ng gear. | Hayaan mong makina | ang pumigil.", cap: "Sabi mismo|sa manual ng *Raider,*|sa *matarik* na pababa,|*magbawas ka ng gear.*|Hayaan mong *makina*|ang pumigil." },
  { id: "patay", gap: 0.8, say: "Mas malala | 'yung patay-makina pa. | 'Yung gearbox, | hindi na nalalangisan nang maayos.", cap: "Mas malala|'yung *patay-makina* pa.|'Yung *gearbox,*|hindi na *nalalangisan* nang maayos." },
  { id: "kaya", gap: 0.7, say: "Kaya pababa? | Low gear. | Sarado ang throttle. | Chill.", cap: "Kaya *pababa?*|*Low gear.*|*Sarado* ang throttle.|*Chill.*" },
  { id: "teka", gap: 2.8, say: "Ang neutral, | pang-stoplight lang. | At 'pag nag-aaway | ang nanay at tatay mo.", cap: "Ang *neutral,*|pang-*stoplight* lang.|At 'pag nag-aaway|ang *nanay* at *tatay* mo." },
];
