// Film 2: "Delo Gold sa motor, pwede ba?" See films/oil/script.ts for how a script is written.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.8, say: "Delo Gold sa motor? | Boss, pang-truck 'yan. | Truck ba 'yang motor mo?", cap: "*Delo Gold* sa motor?|Boss, *pang-truck* 'yan.|*Truck* ba 'yang motor mo?" },
  { id: "tito", gap: 0.8, say: "Sabi ng tito mo, | matagal na niyang ginagamit, | at buhay pa ang motor. | Oo, buhay. | Naka-oxygen.", cap: "Sabi ng *tito mo,*|matagal na niyang ginagamit,|at *buhay pa* ang motor.|Oo, *buhay.*|Naka-*oxygen.*" },
  { id: "twist", gap: 0.45, say: "Pero teka, | hindi siya lason. | Magandang langis 'yan, | para sa makinang diesel.", cap: "Pero teka,|hindi siya *lason.*|*Magandang langis* 'yan,|para sa makinang *diesel.*" },
  { id: "clutch", gap: 0.35, say: "Ang tanong, | 'yung clutch mo. | Sa karamihan ng motor na may kambyo, | iisa ang langis | ng makina at ng clutch.", cap: "Ang tanong,|'yung *clutch* mo.|Sa karamihan ng motor na may *kambyo,*|*iisa* ang langis|ng *makina* at ng *clutch.*" },
  { id: "ligo", gap: 0.7, say: "Ibig sabihin, | naliligo ang clutch mo sa langis. | Araw-araw. | Mas masipag pa sa'yo.", cap: "Ibig sabihin,|*naliligo* ang clutch mo sa langis.|*Araw-araw.*|Mas masipag pa *sa'yo.*" },
  { id: "kapit", gap: 0.6, say: "Pero kahit madulas, | kailangan niyang kumapit. | Parang ex mo. | Ayaw bumitaw.", cap: "Pero kahit *madulas,*|kailangan niyang *kumapit.*|Parang *ex mo.*|Ayaw *bumitaw.*" },
  { id: "jaso", gap: 0.4, say: "Kaya may tinatawag na JASO MA. | Ibig sabihin, | sinubukan ang langis na 'yan | sa basang clutch.", cap: "Kaya may tinatawag na *JASO MA.*|Ibig sabihin,|*sinubukan* ang langis na 'yan|sa *basang clutch.*" },
  { id: "delo", gap: 0.8, say: "E 'yung Delo Gold? | Pang-diesel ang mga rating sa papel niya. | JASO MA? | Wala kaming nakita.", cap: "E 'yung *Delo Gold?*|*Pang-diesel* ang mga rating sa papel niya.|*JASO MA?*|*Wala* kaming nakita." },
  { id: "slip", gap: 0.8, say: "At kapag dumulas ang clutch, | sigaw nang sigaw ang makina, | pero 'yung motor, | nagmumuni-muni.", cap: "At kapag *dumulas* ang clutch,|*sigaw nang sigaw* ang makina,|pero 'yung motor,|*nagmumuni-muni.*" },
  { id: "pwede", gap: 0.5, say: "May diesel oil ba na pwede? | Oo, | kung may JASO MA sa bote. | Walang nakasulat? | Sugal 'yan.", cap: "May diesel oil ba na *pwede?*|*Oo,*|kung may *JASO MA* sa bote.|Walang nakasulat?|*Sugal* 'yan." },
  { id: "scooter", gap: 0.45, say: "Naka-scooter ka? | Kadalasan, tuyo ang clutch niyan, | pero iba rin ang langis na hanap. | Buksan mo ang manual.", cap: "Naka-*scooter* ka?|Kadalasan, *tuyo* ang clutch niyan,|pero iba rin ang langis na hanap.|Buksan mo ang *manual.*" },
  { id: "tipid", gap: 0.7, say: "Kaya kung magtitipid ka, | 'wag sa langis. | Sa milk tea ka magtipid.", cap: "Kaya kung *magtitipid* ka,|'wag sa *langis.*|Sa *milk tea* ka magtipid." },
  { id: "hoy", gap: 1.9, say: "Hoy! | Hindi ko sinabing | ibuhos mo sa makina!", cap: "*Hoy!*|Hindi ko sinabing|*ibuhos* mo sa makina!" },
];
