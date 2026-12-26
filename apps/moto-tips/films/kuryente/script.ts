// "Mas tipid ba talaga ang e-scooter kaysa sa Click mo?" Three rounds of boxing. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Mas tipid ba talaga | ang e-scooter | kaysa sa Click mo?", cap: "Mas *tipid* ba talaga|ang *e-scooter*|kaysa sa *Click* mo?" },
  { id: "sulok", gap: 0.7, say: "Sa pulang sulok, | ang Click. | Sa asul na sulok, | ang e-scooter. | Tatlong round.", cap: "Sa *pulang* sulok,|ang Click.|Sa *asul* na sulok,|ang e-scooter.|*Tatlong round.*" },
  { id: "isa", gap: 0.5, say: "Round one: | isang daang kilometro.", cap: "*Round one:*|*isang daang* kilometro." },
  // Meralco December 2026 rate 15.5903 pesos per kWh; petrol 65.40 to 69.50 pesos a litre.
  { id: "gastos", gap: 1.0, say: "Ang Click, | sandaan at trenta hanggang sandaan at sitenta y kuwatro. | Ang de-kuryente, | kuwarenta y tres hanggang singkuwenta y sais.", cap: "Ang *Click,*|*₱130 hanggang ₱174.*|Ang *de-kuryente,*|*₱43 hanggang ₱56.*" },
  { id: "tumba", gap: 1.4, say: "Tumba ang Click!", cap: "*Tumba* ang Click!" },
  { id: "sulok2", gap: 0.8, say: "Pahinga muna. | Ang isa, nagpa-gas. | Ang isa, | naghahanap ng saksakan.", cap: "Pahinga muna.|Ang isa, nagpa-*gas.*|Ang isa,|naghahanap ng *saksakan.*" },
  { id: "dalawa", gap: 1.0, say: "Round two: | EDSA.", cap: "*Round two:*|*EDSA.*" },
  { id: "bawal", gap: 0.9, say: "Hindi siya pinapasok. | Bawal sa EDSA at C-five | ang mabagal na e-bike. | Dalawang libo't limang daan ang multa.", cap: "*Hindi* siya pinapasok.|Bawal sa EDSA at *C5*|ang mabagal na e-bike.|*₱2,500* ang multa." },
  { id: "tatlo", gap: 0.7, say: "Round three: | layo.", cap: "*Round three:*|*layo.*" },
  { id: "karga", gap: 0.9, say: "Isang full tank, | lampas dalawang daang kilometro. | Isang karga | ng maliit na e-scooter, | kuwarenta y otso.", cap: "Isang *full tank,*|lampas *200 km.*|Isang karga|ng maliit na e-scooter,|*48.*" },
  { id: "baterya", gap: 0.9, say: "At balang araw, | papalitan ang baterya. | Itanong ang presyo | bago bumili.", cap: "At balang araw,|*papalitan* ang baterya.|Itanong ang presyo|*bago* bumili." },
  { id: "sagot", gap: 0.9, say: "Kaya sino ang panalo? | Depende sa ruta mo. | Maikli, | loob ng bayan, | may saksakan? | E-scooter.", cap: "Kaya sino ang panalo?|Depende sa *ruta* mo.|*Maikli,*|loob ng bayan,|may saksakan?|*E-scooter.*" },
  { id: "click", gap: 0.9, say: "Malayo, | EDSA araw-araw? | Click.", cap: "Malayo,|EDSA araw-araw?|*Click.*" },
  { id: "trike", gap: 0.8, say: "Parang tricycle. | Mura sa kanto, | hindi mo sasakyan | pa-Baguio.", cap: "Parang *tricycle.*|Mura sa kanto,|hindi mo sasakyan|pa-*Baguio.*" },
  { id: "follow", gap: 1.6, say: "Follow, | para sa rematch. | Ilang kilometro ka | araw-araw?", cap: "*Follow,*|para sa rematch.|*Ilang kilometro* ka|araw-araw?" },
];
