// "Apat na letra": the Suzuki Raider 150 in the Philippines, 2004 to 2026, a mini documentary. Taglish: numbers and parts in English.
// One thread: the four letters printed on every one of them, D O H C, read backwards, one letter for each act, each with a wrong guess first:
// C in 2004 (carburetor? camshaft), H with the new face of 2009 (headlight? head), O with the launch over 2,000 riders came to in 2016. D is kept for the end.
import type { Script } from "../../../moto-tips/lib/script";

export const script: Script = [
  { id: "hook", gap: 0.35, say: "Twenty-two years na ang Raider dito sa atin. | At mula noon hanggang ngayon, | may apat na letra sa gilid: | D, O, H, C.", cap: "*22 years* na ang Raider dito sa atin.|At mula noon hanggang ngayon,|may *apat na letra* sa gilid:|*D, O, H, C.*" },
  { id: "ano", gap: 0.5, say: "Kabisado 'yan ng buong barkada. | Pero ano ba talaga ang ibig sabihin? | Basahin natin nang pabaliktad.", cap: "Kabisado 'yan ng buong *barkada.*|Pero ano ba talaga ang *ibig sabihin?*|Basahin natin nang *pabaliktad.*" },
  { id: "y04", gap: 0.3, say: "Two thousand four: | ang unang Raider one fifty. | Carburetor pa, | pero six-speed na.", cap: "*2004:*|ang unang *Raider 150.*|*Carburetor* pa,|pero *6-speed* na." },
  { id: "fxr", gap: 0.4, say: "Same bore at stroke | ng F X R one fifty, | isang sport bike.", cap: "Same *bore* at *stroke*|ng *FXR150,*|isang *sport bike.*" },
  { id: "c", gap: 0.5, say: "C: carburetor? | Hindi. Camshaft. | Umiikot na bakal na may umbok, | taga-bukas ng valve.", cap: "*C:* carburetor?|Hindi. *Camshaft.*|Umiikot na bakal na may *umbok,*|taga-bukas ng *valve.*" },
  { id: "y09", gap: 0.35, say: "Two thousand nine: bagong mukha. | G S X R ang peg.", cap: "*2009:* bagong mukha.|*GSX-R* ang peg." },
  { id: "h", gap: 0.5, say: "H: headlight? | Hindi rin. Head. | Ulo ng engine, | kung saan nakatira ang camshaft.", cap: "*H:* headlight?|Hindi rin. *Head.*|*Ulo* ng engine,|kung saan nakatira ang *camshaft.*" },
  { id: "y16", gap: 0.35, say: "Twenty sixteen: Raider Reloaded. | Over two thousand riders ang pumunta sa launch. | May galing pang Tacloban.", cap: "*2016:* Raider *Reloaded.*|Over *2,000 riders* ang pumunta sa launch.|May galing pang *Tacloban.*" },
  { id: "o", gap: 0.5, say: "O: over two thousand? | Over lang. | Kasi nakapatong ang camshaft | sa ibabaw mismo ng mga valve.", cap: "*O:* over 2,000?|*Over* lang.|Kasi nakapatong ang camshaft|sa *ibabaw* mismo ng mga valve." },
  { id: "y17", gap: 0.35, say: "Twenty seventeen: nagka-F I. | Fuel injection, | radiator, | at mas malaking valves. | From sixteen, naging eighteen horsepower.", cap: "*2017:* nagka-*Fi.*|*Fuel injection,*|*radiator,*|at mas malaking *valves.*|From 16, naging *18 horsepower.*" },
  { id: "carb", gap: 0.35, say: "Pero hindi tinanggal ang carb. | Sabay silang ibinenta. | More than one hundred thirty thousand na ang Raider noon.", cap: "Pero hindi tinanggal ang *carb.*|*Sabay* silang ibinenta.|More than *130,000* na ang Raider noon." },
  { id: "gsx", gap: 0.45, say: "At 'yung engine ng F I, | nasa G S X R one fifty din. | Iba lang ang timpla.", cap: "At 'yung engine ng *Fi,*|nasa *GSX-R150* din.|Iba lang ang *timpla.*" },
  { id: "y25", gap: 0.35, say: "Twenty twenty-five: fifth generation. | May slipper clutch na. | At sa Raider PRO, | may A B S at keyless pa.", cap: "*2025:* fifth generation.|May *slipper clutch* na.|At sa *Raider PRO,*|may *ABS* at *keyless* pa." },
  { id: "y26", gap: 0.5, say: "Ngayong twenty twenty-six: | ang Shadow Edition.", cap: "Ngayong *2026:*|ang *Shadow Edition.*" },
  { id: "kulang", gap: 0.45, say: "Isang letra na lang ang kulang. | 'Yung D.", cap: "Isang letra na lang ang kulang.|'Yung *D.*" },
  { id: "rj", gap: 0.3, say: "'Yung kapatid niyang Raider J, | isa ang camshaft, | dalawa ang valve.", cap: "'Yung kapatid niyang *Raider J,*|*isa* ang camshaft,|*dalawa* ang valve." },
  { id: "d", gap: 0.4, say: "Ang Raider one fifty: double. | Dalawang camshaft, | apat na valve. | Isang camshaft para sa papasok, | isa para sa palabas.", cap: "Ang Raider 150: *double.*|*Dalawang* camshaft,|*apat* na valve.|Isang camshaft para sa *papasok,*|isa para sa *palabas.*" },
  { id: "rpm", gap: 0.5, say: "Kaya hindi hinihingal sa mataas na R P M. | Sa ten thousand, | bumubukas ang bawat valve | nang eighty-three times | bawat segundo.", cap: "Kaya hindi hinihingal sa mataas na *RPM.*|Sa *10,000,*|bumubukas ang bawat valve|nang *83 times*|bawat *segundo.*" },
  { id: "buo", gap: 0.5, say: "Double Overhead Camshaft. | 'Yan ang nakasulat sa gilid.", cap: "*Double Overhead Camshaft.*|'Yan ang nakasulat sa gilid." },
  { id: "joke", gap: 0.8, say: "Pero sa barkada, iba ang ibig sabihin n'yan: | Di Own. | Hiram sa Cousin.", cap: "Pero sa barkada, iba ang ibig sabihin n'yan:|*D*i *O*wn.|*H*iram sa *C*ousin." },
  { id: "tanong", gap: 1.2, say: "Ikaw, alin ang Raider mo: | carb, | F I, | o hiram?", cap: "Ikaw, alin ang Raider mo:|*carb,*|*Fi,*|o *hiram?*" },
];
