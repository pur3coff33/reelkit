// "Para kanino ang order?": the Honda Click in the Philippines, 2015 to 2026, as one delivery. Taglish: numbers and parts in English.
// One thread: a lunch is on its way (`hook`), nobody knows for whom. The engine that rests after three seconds is nudged in `tanda`; both meet in `kanya` and `pahinga`.
import type { Script } from "../../../moto-tips/lib/script";

export const script: Script = [
  { id: "hook", gap: 0.35, say: "May order. | Isang lunch, | isang rider, | isang Honda Click.", cap: "May *order.*|Isang *lunch,*|isang *rider,*|isang *Honda Click.*" },
  { id: "kanino", gap: 0.5, say: "Para kanino? | Malalaman natin pagdating.", cap: "*Para kanino?*|Malalaman natin pagdating." },
  { id: "biro", gap: 0.5, say: "Sa kalsada, may biro: | ito raw ang pambansang motor | ng foodpanda rider. | Paano nga ba siya umabot doon?", cap: "Sa kalsada, may biro:|ito raw ang *pambansang motor*|ng *foodpanda rider.*|Paano nga ba siya *umabot doon?*" },
  { id: "y15", gap: 0.35, say: "Magsimula tayo sa twenty fifteen. | Honda Click one twenty-five i: | liquid-cooled, | fuel injection.", cap: "Magsimula tayo sa *2015.*|Honda *Click 125i:*|*liquid-cooled,*|*fuel injection.*" },
  { id: "iss", gap: 0.45, say: "At may ugali siya na bagay sa traffic. | 'Pag three seconds ka nang nakahinto, | namamatay mag-isa ang makina. | Pihit lang, | andar ulit.", cap: "At may ugali siya na *bagay sa traffic.*|’Pag *3 seconds* ka nang nakahinto,|*namamatay mag-isa* ang makina.|*Pihit* lang,|andar ulit." },
  { id: "tanda", gap: 0.55, say: "Tandaan mo 'yang three seconds. | 'Yung makina, may pahinga. | 'Yung rider, wala pa.", cap: "Tandaan mo ’yang *3 seconds.*|’Yung makina, may *pahinga.*|’Yung rider, *wala pa.*" },
  { id: "box", gap: 0.5, say: "Sa ilalim ng upuan, | eighteen liters. | Kasya ang helmet. | Ang pizza, hindi. | Kaya may box sa likod.", cap: "Sa ilalim ng upuan,|*18 liters.*|Kasya ang *helmet.*|Ang *pizza,* hindi.|Kaya may *box* sa likod." },
  { id: "y18", gap: 0.35, say: "Twenty eighteen: | bagong porma, | at may kapatid na siya, | ang one fifty i.", cap: "*2018:*|bagong porma,|at may *kapatid* na siya,|ang *150i.*" },
  { id: "mura", gap: 0.5, say: "'Yung one twenty-five i, | seventy-four thousand nine hundred pesos. | Mas mura pa nang thirteen thousand | kaysa noong twenty fifteen.", cap: "’Yung *125i,*|*₱74,900.*|Mas mura pa nang *₱13,000*|kaysa noong *2015.*" },
  { id: "y20", gap: 0.45, say: "Twenty twenty: | lockdown. | Bawal ang angkas, | kaya maraming motorcycle taxi rider | ang lumipat sa delivery.", cap: "*2020:*|*lockdown.*|Bawal ang *angkas,*|kaya maraming motorcycle taxi rider|ang lumipat sa *delivery.*" },
  { id: "hpi", gap: 0.4, say: "Sabi mismo ng Honda Philippines, | marami sa mga delivery rider | ang naka-Click at Beat.", cap: "Sabi mismo ng *Honda Philippines,*|marami sa mga delivery rider|ang naka-*Click* at *BeAT.*" },
  { id: "cebu", gap: 0.6, say: "At sa Cebu, | may isang naka-Click one fifty i | na nagtayo ng grupo | para maghatid ng grocery at gamot. | Delivery fee? | Libre.", cap: "At sa *Cebu,*|may isang naka-*Click 150i*|na nagtayo ng grupo|para maghatid ng *grocery* at *gamot.*|Delivery fee?|*Libre.*" },
  { id: "y22", gap: 0.35, say: "Twenty twenty-two: | Click one sixty, | four valves na.", cap: "*2022:*|*Click160,*|*4 valves* na." },
  { id: "v3", gap: 0.45, say: "At bagong one twenty-five, | may USB port para sa phone, | at sa Batangas na ina-assemble.", cap: "At bagong *125,*|may *USB port* para sa phone,|at sa *Batangas* na ina-assemble." },
  { id: "y26", gap: 0.35, say: "Ngayong twenty twenty-six, | pati makina ng one twenty-five, | gawa na rin sa Batangas.", cap: "Ngayong *2026,*|pati *makina* ng 125,|gawa na rin sa *Batangas.*" },
  { id: "export", gap: 0.45, say: "At noong May, | siya naman ang dineliver: | papuntang Cambodia at Laos.", cap: "At noong *May,*|siya naman ang *dineliver:*|papuntang *Cambodia* at *Laos.*" },
  { id: "bago", gap: 0.6, say: "Dumating pa ang Click Street, | at ang bagong Click one sixty.", cap: "Dumating pa ang *Click125 Street,*|at ang bagong *Click160.*" },
  { id: "teka", gap: 0.7, say: "Teka. | 'Yung order natin, | nandito na. | Para kanino?", cap: "*Teka.*|’Yung *order* natin,|nandito na.|*Para kanino?*" },
  { id: "kanya", gap: 0.5, say: "Para sa kanya. | Padala ng pamilya niya. | Buong araw siyang naghahatid ng pagkain ng iba. | 'Yung sa kanya, | ngayon lang dumating.", cap: "Para sa *kanya.*|Padala ng *pamilya* niya.|Buong araw siyang naghahatid ng pagkain ng *iba.*|’Yung sa *kanya,*|ngayon lang dumating." },
  { id: "pahinga", gap: 1.5, say: "Sa wakas, | may pahinga rin ang rider. | Three seconds.", cap: "Sa wakas,|may *pahinga* rin ang rider.|*3 seconds.*" },
  { id: "tanong", gap: 2.7, say: "Ikaw, | anong Click ang kasama mo sa biyahe? | At kumain ka na ba?", cap: "Ikaw,|anong *Click* ang kasama mo sa biyahe?|At *kumain ka na ba?*" },
];
