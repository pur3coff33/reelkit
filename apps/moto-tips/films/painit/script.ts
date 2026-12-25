// Film 5: "Kailangan bang painitin ang motor?" See films/oil/script.ts for how a script is written.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 1.4, say: "Alas-singko ng umaga, | nagpapainit ka na naman ng motor. | Motor ba 'yan, | o sinaing?", cap: "*Alas-singko* ng umaga,|*nagpapainit* ka na naman ng motor.|Motor ba 'yan,|o *sinaing?*" },
  { id: "titig", gap: 2.4, say: "Sampung minuto kang nakatayo, | nakatitig, | parang may hinihintay kang | mag-sorry.", cap: "*10 minuto* kang nakatayo,|*nakatitig,*|parang may hinihintay kang|*mag-sorry.*" },
  { id: "dati", gap: 1.3, say: "Dati, may dahilan. | 'Yung de-carburetor, | hirap talagang gumising. | Parang ikaw, | 'pag Lunes.", cap: "Dati, *may dahilan.*|'Yung *de-carburetor,*|hirap talagang *gumising.*|Parang *ikaw,*|'pag *Lunes.*" },
  { id: "fi", gap: 0.4, say: "Pero kung fuel-injected 'yan, | may computer na | na nagtitimpla ng gasolina | habang malamig pa ang makina.", cap: "Pero kung *fuel-injected* 'yan,|may *computer* na|na *nagtitimpla* ng gasolina|habang *malamig* pa ang makina." },
  { id: "minuto", gap: 0.5, say: "Kaya isang minuto lang, | sapat na. | Tapos, | umandar ka nang dahan-dahan.", cap: "Kaya *isang minuto* lang,|*sapat na.*|Tapos,|umandar ka nang *dahan-dahan.*" },
  { id: "birahin", gap: 1.4, say: "'Wag mo munang birahin. | Ikaw nga, | 'pag ginising at pinatakbo agad, | sasakit ang likod mo.", cap: "*'Wag* mo munang birahin.|Ikaw nga,|'pag ginising at *pinatakbo agad,*|sasakit ang *likod* mo." },
  { id: "idle", gap: 1.3, say: "'Pag matagal na naka-idle, | walang hanging dumadaan sa makina. | Umiinit siya, | pero walang pinupuntahan. | Parang relasyon n'yo.", cap: "'Pag matagal na naka-*idle,*|walang *hanging* dumadaan sa makina.|*Umiinit* siya,|pero walang *pinupuntahan.*|Parang *relasyon n'yo.*" },
  { id: "zero", gap: 1.5, say: "At alam mo ang konsumo | ng nakatigil na motor? | Zero kilometers per liter.", cap: "At alam mo ang *konsumo*|ng *nakatigil* na motor?|*0 km per liter.*" },
  { id: "usok", gap: 1.0, say: "Seryoso muna: | 'wag na 'wag magpapainit | sa loob ng bahay | o sa saradong garahe. | Nakamamatay ang usok.", cap: "*Seryoso* muna:|*'wag na 'wag* magpapainit|sa *loob ng bahay*|o sa *saradong garahe.*|*Nakamamatay* ang usok." },
  { id: "bukas", gap: 0.9, say: "Kaya bukas: | start, | helmet, | gloves, | alis. | Tapos na ang isang minuto.", cap: "Kaya bukas:|*start,*|*helmet,*|*gloves,*|*alis.*|Tapos na ang *isang minuto.*" },
  { id: "tulog", gap: 0.6, say: "May siyam na minuto ka pang tulog.", cap: "May *9 na minuto* ka pang tulog." },
  { id: "welcome", gap: 3.2, say: "You're welcome.", cap: "*You're welcome.*" },
];
