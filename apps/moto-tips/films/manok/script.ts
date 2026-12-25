// Film 14 (off-topic): why does the rooster crow at 3 AM? Facts: .state/moto/facts/manok.md. See films/oil/script.ts for how a script is written.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 2.2, say: "Alas-tres ng madaling-araw. | Ang sarap ng tulog mo. | Tapos...", cap: "*Alas-tres* ng madaling-araw.|Ang *sarap* ng tulog mo.|Tapos..." },
  { id: "bakit", gap: 0.7, say: "Bakit?! | Nakakita ba siya ng araw? | Hindi. | Ang dilim pa.", cap: "*Bakit?!*|Nakakita ba siya ng *araw?*|*Hindi.*|Ang *dilim* pa." },
  { id: "orasan", gap: 0.8, say: "May orasan sa loob ang manok. | Sa Japan, | nilagay sila | sa palaging madilim-dilim. | Tumilaok pa rin. | Halos twenty-four hours ang ikot.", cap: "May *orasan* sa loob ang manok.|Sa *Japan,*|nilagay sila|sa palaging *madilim-dilim.*|*Tumilaok* pa rin.|Halos *24 oras* ang ikot." },
  { id: "duty", gap: 0.9, say: "Nauuna siya sa liwanag | nang mga dalawang oras. | Kaya alas-tres, | alas-kuwatro, | on duty na.", cap: "Nauuna siya sa liwanag|nang mga *dalawang oras.*|Kaya *alas-tres,*|*alas-kuwatro,*|*on duty* na." },
  { id: "lupa", gap: 1.1, say: "Para saan? | 'Akin 'to! | Huwag kayong lalapit!' | Titulo ng lupa, | pero pasigaw.", cap: "Para saan?|*'Akin 'to!*|*Huwag kayong lalapit!'*|*Titulo ng lupa,*|pero *pasigaw.*" },
  { id: "boss", gap: 1, say: "At may ranggo 'yan. | Boss muna ang titilaok. | 'Yung iba, | pila. | Parang opisina.", cap: "At may *ranggo* 'yan.|*Boss* muna ang titilaok.|'Yung iba,|*pila.*|Parang *opisina.*" },
  { id: "promo", gap: 1, say: "'Pag absent ang boss, | 'yung pangalawa ang nauuna. | Promoted.", cap: "'Pag *absent* ang boss,|'yung *pangalawa* ang nauuna.|*Promoted.*" },
  { id: "lakas", gap: 0.9, say: "Gaano kalakas? | One hundred decibels | sa isang metro. | Parang chainsaw.", cap: "Gaano *kalakas?*|*100 decibels*|sa *isang metro.*|Parang *chainsaw.*" },
  { id: "tenga", gap: 1.2, say: "Eh bakit hindi siya nabibingi? | Pagbuka ng tuka, | nagsasara ang tenga. | May sariling earplugs. | Ikaw, | wala.", cap: "Eh bakit hindi siya *nabibingi?*|Pagbuka ng *tuka,*|nagsasara ang *tenga.*|May sariling *earplugs.*|Ikaw,|*wala.*" },
  { id: "ilaw", gap: 1.2, say: "At 'yung headlight mo | pag-uwi nang alas-dose? | Pwede rin siyang tumilaok diyan. | Ikaw pala | ang may kasalanan.", cap: "At 'yung *headlight* mo|pag-uwi nang *alas-dose?*|Pwede rin siyang *tumilaok* diyan.|*Ikaw* pala|ang may *kasalanan.*" },
  { id: "dami", gap: 1, say: "Two hundred twenty-eight million | ang manok sa Pilipinas. | Mga dalawa | kada tao. | Nasaan 'yung sa'yo?", cap: "*228 milyon*|ang *manok* sa Pilipinas.|Mga *dalawa*|kada *tao.*|Nasaan 'yung *sa'yo?*" },
  { id: "trabaho", gap: 0.8, say: "Kaya 'pag ginising ka nang alas-tres, | huwag kang magalit. | Nagtatrabaho lang siya.", cap: "Kaya 'pag ginising ka nang *alas-tres,*|huwag kang *magalit.*|*Nagtatrabaho* lang siya." },
  { id: "teka", gap: 3.2, say: "Teka. | Linggo ngayon, ah. | Day off mo! | Hoy!", cap: "*Teka.*|*Linggo* ngayon, ah.|Day off mo!|*Hoy!*" },
];
