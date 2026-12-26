// "Naabutan mo pa ba ang motor na umuusok at amoy 2T?" Who killed the two-stroke, a whodunit. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Naabutan mo pa ba | ang motor na umuusok | at amoy two-T?", cap: "*Naabutan* mo pa ba|ang motor na *umuusok*|at amoy *2T?*" },
  { id: "krimen", gap: 0.7, say: "Maliit. | Maingay. | Ang bilis. | Tapos, isang araw, | wala na.", cap: "Maliit.|Maingay.|Ang *bilis.*|Tapos, isang araw,|*wala na.*" },
  { id: "sino", gap: 1.0, say: "Sino ang pumatay | sa two-stroke?", cap: "*Sino* ang pumatay|sa *two-stroke?*" },
  { id: "suspek", gap: 0.8, say: "Tatlo ang suspek. | Si Usok. | Si Gas. | At si Batas.", cap: "*Tatlo* ang suspek.|Si *Usok.*|Si *Gas.*|At si *Batas.*" },
  { id: "noon", gap: 5.0, say: "Noong araw, | siya ang hari | ng tricycle.", cap: "Noong araw,|siya ang *hari*|ng tricycle." },
  { id: "lakas", gap: 0.9, say: "Bakit ang lakas? | Ang motor mo ngayon, | pumuputok | kada dalawang ikot. | Siya, | kada ikot.", cap: "Bakit ang lakas?|Ang motor mo ngayon,|pumuputok|kada *dalawang* ikot.|Siya,|kada *ikot.*" },
  { id: "usok", gap: 0.8, say: "Suspek isa, si Usok. | Hinahalo ang langis | sa gasolina, | at sabay sinusunog. | Kaya may ulap sa likod niya.", cap: "Suspek *isa,* si Usok.|*Hinahalo* ang langis|sa gasolina,|at sabay sinusunog.|Kaya may *ulap* sa likod niya." },
  { id: "alibi", gap: 0.7, say: "Pero usok lang siya. | May utak sa likod nito.", cap: "Pero usok lang siya.|May *utak* sa likod nito." },
  { id: "gas", gap: 0.9, say: "Suspek dalawa, si Gas. | Sa two-stroke, | sabay ang pasok ng bago | at labas ng luma.", cap: "Suspek *dalawa,* si Gas.|Sa two-stroke,|*sabay* ang pasok ng bago|at labas ng luma." },
  { id: "jeep", gap: 1.2, say: "Parang jeep | na sabay ang sakay | at baba. | May pasaherong lumampas | na hindi pa nakakaupo.", cap: "Parang *jeep*|na sabay ang sakay|at baba.|May pasaherong *lumampas*|na hindi pa nakakaupo." },
  { id: "batas", gap: 0.9, say: "Suspek tatlo, si Batas. | Naghigpit sila | sa usok ng sasakyan.", cap: "Suspek *tatlo,* si Batas.|Naghigpit sila|sa *usok* ng sasakyan." },
  // Philippine Star, 2003: 1.7 million of 2.8 million tricycle drivers still used two-strokes.
  { id: "bilang", gap: 0.8, say: "Noong dalawang libo't tatlo, | isa punto pitong milyong tricycle driver | ang naka-two-stroke pa.", cap: "Noong *2003,*|*1.7 milyong* tricycle driver|ang naka-two-stroke pa." },
  { id: "sagot", gap: 1.0, say: "Kaya sino? | Nagtapon siya ng gasolinang | hindi pa nasusunog. | At doon siya nahuli ng batas.", cap: "Kaya *sino?*|Nagtapon siya ng *gasolinang*|hindi pa nasusunog.|At doon siya *nahuli* ng batas." },
  { id: "paalam", gap: 1.4, say: "Paalam, | amoy two-T.", cap: "*Paalam,*|amoy *2T.*" },
  { id: "buhay", gap: 1.5, say: "Sandali. | Umaandar pa.", cap: "Sandali.|*Umaandar* pa." },
  { id: "follow", gap: 1.6, say: "Follow, | kung naamoy mo 'to | habang nanonood. | Ano ang two-stroke ninyo noon?", cap: "*Follow,*|kung naamoy mo 'to|habang nanonood.|Ano ang *two-stroke* ninyo noon?" },
];
