// "Iaangkas mo ang inaanak mo?" RA 10666: not only an age, three checks. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Iaangkas mo | ang inaanak mo | sa motor?", cap: "*Iaangkas* mo|ang *inaanak* mo|sa motor?" },
  // RA 10666: 3,000 pesos the first time, 5,000 the second, 10,000 the third.
  { id: "multa", gap: 0.6, say: "Mahuli ka, | tatlong libo ang multa. | Mas malaki pa | sa aguinaldo niya.", cap: "Mahuli ka,|*₱3,000* ang multa.|Mas malaki pa|sa *aguinaldo* niya." },
  { id: "edad", gap: 0.8, say: "At hindi lang edad | ang titingnan. | May tatlong tanong.", cap: "At hindi lang *edad*|ang titingnan.|May *tatlong tanong.*" },
  { id: "jeep", gap: 0.6, say: "Isipin mo, | nakatayo ka sa bus, | walang hawakan. | Pumreno ang driver. | Lipad ka.", cap: "Isipin mo,|nakatayo ka sa *bus,*|*walang hawakan.*|*Pumreno* ang driver.|*Lipad* ka." },
  { id: "katawan", gap: 0.6, say: "Ganyan ang batang nakalawit ang paa. | Hihinto ang motor, | tuloy ang katawan. | Paa at yakap | ang preno niya.", cap: "Ganyan ang batang *nakalawit* ang paa.|Hihinto ang *motor,*|tuloy ang *katawan.*|*Paa* at *yakap*|ang preno niya." },
  { id: "harap", gap: 1.3, say: "Eh kung sa harap? | Sa harap, | ginawa mo siyang airbag.", cap: "Eh kung sa *harap?*|Sa harap,|ginawa mo siyang *airbag.*" },
  { id: "tatlo", gap: 0.5, say: "Eto ang tatlo. | Abot ba ng paa ang footpeg? | Kaya ba niyang yumakap | sa baywang mo? | May helmet ba | na kasya sa kanya?", cap: "Eto ang *tatlo.*|Abot ba ng *paa* ang footpeg?|Kaya ba niyang *yumakap*|sa baywang mo?|May *helmet* ba|na *kasya* sa kanya?" },
  { id: "isa", gap: 0.8, say: "Isang hindi? | Hindi muna. | Mag-tricycle na lang.", cap: "Isang *hindi?*|*Hindi muna.*|Mag-*tricycle* na lang." },
  { id: "follow", gap: 1.4, say: "Follow, para ligtas ang pasyal. | Ilang taon ka | nung una kang umangkas?", cap: "*Follow,* para ligtas ang pasyal.|*Ilang taon* ka|nung una kang umangkas?" },
];
