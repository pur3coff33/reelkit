// "Pantra": the Honda TMX and the work it does, a mini documentary. Taglish: numbers and parts in English.
// One thread: a weighing scale. What the bike pulls goes on it (`timbang`, `lahat`), three parts and a trip in 1974 say why it can, then everything
// comes off (`tanggal`), and the heaviest load of all never moves the needle (`bigat`).
import type { Script } from "../../../moto-tips/lib/script";

export const script: Script = [
  { id: "hook", gap: 0.35, say: "One hundred twenty-six kilos. | Ganyan kabigat ang motor na 'to. | Pero hulaan mo | kung gaano kabigat ang pasan niya.", cap: "*126 kilos.*|Ganyan kabigat ang motor na 'to.|Pero *hulaan mo*|kung gaano kabigat ang *pasan* niya." },
  { id: "pantra", gap: 0.5, say: "Pantra ang tawag natin sa kanya. | Pang-tricycle. | Pantrabaho.", cap: "*Pantra* ang tawag natin sa kanya.|Pang-*tricycle.*|Pan*trabaho.*" },
  { id: "timbang", gap: 0.25, say: "Ikabit natin ang sidecar: | plus one hundred thirty. | Sakay ang driver, | limang pasahero, | at konting bagahe.", cap: "Ikabit natin ang *sidecar:*|plus *130.*|Sakay ang *driver,*|*limang* pasahero,|at konting *bagahe.*" },
  { id: "lahat", gap: 0.35, say: "Six hundred thirty-six kilos lahat. | Mga five times ng sarili niyang bigat.", cap: "*636 kilos* lahat.|Mga *5 times* ng sarili niyang bigat." },
  { id: "test", gap: 0.55, say: "Galing 'yan sa isang study ng U P. | Test 'yan, ha. | Hindi challenge.", cap: "Galing 'yan sa isang study ng *UP.*|*Test* 'yan, ha.|Hindi *challenge.*" },
  { id: "paano", gap: 0.35, say: "So paano niya kinakaya?", cap: "So *paano* niya kinakaya?" },
  { id: "ngipin", gap: 0.3, say: "Una, ang sprocket sa likod. | Sa T M X Alpha, dating forty-four ang ngipin: | malakas humatak. | Twenty twenty-one, ginawang thirty-eight, | para sa bumibiyaheng solo.", cap: "Una, ang *sprocket* sa likod.|Sa TMX Alpha, dating *44* ang ngipin:|malakas *humatak.*|*2021,* ginawang *38,*|para sa bumibiyaheng *solo.*" },
  { id: "shock", gap: 0.3, say: "Pangalawa, dalawang shock sa likod, | may puwesto pa para sa dagdag, | at may kabitan na ng sidecar.", cap: "Pangalawa, *dalawang shock* sa likod,|may puwesto pa para sa *dagdag,*|at may *kabitan* na ng sidecar." },
  { id: "makina", gap: 0.45, say: "Pangatlo, ang engine. | Walang cam chain. | Mga pushrod | ang nagbubukas ng valves.", cap: "Pangatlo, ang *engine.*|Walang *cam chain.*|Mga *pushrod*|ang nagbubukas ng *valves.*" },
  { id: "bakit", gap: 0.4, say: "At hindi 'yan nagkataon lang.", cap: "At *hindi* 'yan nagkataon lang." },
  { id: "biyahe", gap: 0.3, say: "Nineteen seventy-four: | dalawang tao ng Honda | ang nag-ikot sa anim na bansa. | Kasama ang Pilipinas.", cap: "*1974:*|dalawang tao ng *Honda*|ang nag-ikot sa *6* na bansa.|Kasama ang *Pilipinas.*" },
  { id: "nakita", gap: 0.35, say: "Ang nakita nila: | bata sa tangke, | misis sa likod, | may gulay, may manok, | may baboy pa.", cap: "Ang nakita nila:|*bata* sa tangke,|*misis* sa likod,|may *gulay,* may *manok,*|may *baboy* pa." },
  { id: "noon", gap: 0.4, say: "Noon 'yan, ha. | May batas na ngayon para sa mga bata.", cap: "*Noon* 'yan, ha.|May *batas* na ngayon para sa mga bata." },
  { id: "cg", gap: 0.45, say: "Pag-uwi nila, | nag-design sila ng motor para sa ganoong buhay: | ang C G one twenty-five. | Matibay na frame, | pushrod na engine, | at patag na tangke, | para may maupuan ang bata.", cap: "Pag-uwi nila,|nag-design sila ng motor para sa *ganoong buhay:*|ang *CG125.*|Matibay na *frame,*|*pushrod* na engine,|at *patag* na tangke,|para may maupuan ang *bata.*" },
  { id: "pareho", gap: 0.5, say: "'Yung bore at stroke niya, | pareho pa rin sa T M X Alpha ngayon.", cap: "'Yung *bore* at *stroke* niya,|*pareho* pa rin sa TMX Alpha ngayon." },
  { id: "dito", gap: 0.3, say: "Dito sa atin, nauna ang T M one ten, | nineteen seventy-six. | Nineteen eighty-one: T M X one fifty-five, | para talaga sa tricycle.", cap: "Dito sa atin, nauna ang *TM110,*|*1976.*|*1981:* TMX *155,*|para talaga sa *tricycle.*" },
  { id: "sunod", gap: 0.45, say: "Two thousand three, T M X one twenty-five. | Twenty twelve, Supremo. | Twenty fourteen, Alpha.", cap: "*2003,* TMX *125.*|*2012,* *Supremo.*|*2014,* *Alpha.*" },
  { id: "karibal", gap: 0.5, say: "May karibal siya: | ang Kawasaki Barako. | Noong twenty twenty-five, | Kawasaki ang may hawak | ng sixty-one point five percent ng tricycle market.", cap: "May *karibal* siya:|ang *Kawasaki Barako.*|Noong *2025,*|*Kawasaki* ang may hawak|ng *61.5%* ng tricycle market." },
  { id: "tanggal", gap: 0.35, say: "Tapos may mga nakaisip: | paano kung tanggalin | lahat ng pasan niya?", cap: "Tapos may mga nakaisip:|paano kung *tanggalin*|*lahat* ng pasan niya?" },
  { id: "cafe", gap: 0.4, say: "Ayun. | Cafe racer.", cap: "Ayun.|*Cafe racer.*" },
  { id: "milyon", gap: 0.45, say: "Pati Honda, nakisakay. | Twenty twenty-two, | ang seven millionth na motor na ginawa nila dito: | T M X Alpha, | naka-cafe racer.", cap: "Pati *Honda,* nakisakay.|*2022,*|ang *7 millionth* na motor na ginawa nila dito:|*TMX Alpha,*|naka-*cafe racer.*" },
  { id: "kape", gap: 0.75, say: "Dati, taga-deliver ng kape. | Ngayon, cafe racer. | Tapos ang karibal niya, | Barako.", cap: "Dati, taga-*deliver* ng kape.|Ngayon, *cafe racer.*|Tapos ang karibal niya,|*Barako.*" },
  { id: "bigat", gap: 0.7, say: "Pero ang pinakamabigat niyang pasan, | wala sa timbangan: | bigas, | tuition, | buong pamilya.", cap: "Pero ang *pinakamabigat* niyang pasan,|wala sa *timbangan:*|*bigas,*|*tuition,*|buong *pamilya.*" },
  { id: "tanong", gap: 1.0, say: "Kayo? | Sino'ng napagtapos | ng pantra n'yo?", cap: "Kayo?|Sino'ng *napagtapos*|ng *pantra* n'yo?" },
];
