// "Rampa": the Yamaha Aerox, 1997 to 2026, a mini documentary. Taglish: numbers and parts in English.
// One question: an automatic with a downshift button, so what does it shift? Asked in `tanong`, set up by the ramp in `rampa`, answered from `balik` on.
import type { Script } from "../../../moto-tips/lib/script";

export const script: Script = [
  { id: "hook", gap: 0.3, say: "Automatic na scooter, | pero may pang-downshift. | Teka.", cap: "*Automatic* na scooter,|pero may *pang-downshift.*|Teka." },
  { id: "tanong", gap: 0.45, say: "Walang clutch, | walang kambyo, | walang gears na pinapalitan. | So ano 'yung dina-downshift niya?", cap: "Walang *clutch,*|walang *kambyo,*|walang *gears* na pinapalitan.|So ano 'yung *dina-downshift* niya?" },
  { id: "lolo", gap: 0.35, say: "Para masagot 'yan, | kilalanin muna natin ang lolo niya.", cap: "Para masagot 'yan,|kilalanin muna natin ang *lolo* niya." },
  { id: "y97", gap: 0.3, say: "Nineteen ninety-seven, sa Europe: | ang unang Aerox. | Fifty cc, two-stroke.", cap: "*1997,* sa Europe:|ang *unang Aerox.*|*50 cc, two-stroke.*" },
  { id: "porma", gap: 0.35, say: "Porma, pang-Grand Prix. | Takbo, | naka-limit sa forty-five.", cap: "Porma, *pang-Grand Prix.*|Takbo,|naka-limit sa *45.*" },
  { id: "disc97", gap: 0.5, say: "Pero naka-disc brake na siya, | harap at likod. | Tandaan mo 'yan.", cap: "Pero naka-*disc brake* na siya,|*harap at likod.*|Tandaan mo 'yan." },
  { id: "y17", gap: 0.3, say: "Twenty years later, | twenty seventeen: | dumating sa atin ang Mio Aerox.", cap: "*20 years* later,|*2017:*|dumating sa atin ang *Mio Aerox.*" },
  { id: "spec", gap: 0.35, say: "One fifty-five cc, | liquid-cooled, | ang taba ng gulong. | Pero Mio pa rin ang apelyido.", cap: "*155 cc,*|*liquid-cooled,*|ang *taba* ng gulong.|Pero *Mio* pa rin ang apelyido." },
  { id: "ugali", gap: 0.3, say: "At ugaling Mio rin: | piga lang, takbo.", cap: "At ugaling *Mio* rin:|*piga* lang, takbo." },
  { id: "cvt", gap: 0.3, say: "Kasi sa loob niyan, | dalawang pulley | at isang belt.", cap: "Kasi sa loob niyan,|dalawang *pulley*|at isang *belt.*" },
  { id: "bola", gap: 0.4, say: "Pagbilis ng ikot, | tumatalsik palabas ang mga flyball, | sumisikip ang pulley, | at umaakyat ang belt.", cap: "Pagbilis ng ikot,|tumatalsik palabas ang mga *flyball,*|sumisikip ang *pulley,*|at umaakyat ang *belt.*" },
  { id: "rampa", gap: 0.45, say: "Kung hagdan ang manual, | rampa ang automatic. | Walang baitang. | At 'yung flyball ang nagdedesisyon, | hindi ikaw.", cap: "Kung *hagdan* ang manual,|*rampa* ang automatic.|Walang baitang.|At 'yung *flyball* ang nagdedesisyon,|*hindi ikaw.*" },
  { id: "y18", gap: 0.3, say: "Twenty eighteen: ang Mio Aerox S. | May A B S sa harap, | keyless, | at kusang namamatay ang engine kapag nakahinto.", cap: "*2018:* ang Mio Aerox *S.*|May *ABS* sa harap,|*keyless,*|at kusang namamatay ang engine kapag *nakahinto.*" },
  { id: "ubos", gap: 0.4, say: "First batch: | one hundred fifty-five units. | Ilang oras lang, ubos.", cap: "First batch:|*155 units.*|Ilang oras lang, *ubos.*" },
  { id: "y21", gap: 0.35, say: "Twenty twenty-one: | bagong mukha, | mas malaking tangke, | at konektado na sa phone mo.", cap: "*2021:*|bagong *mukha,*|mas malaking *tangke,*|at konektado na sa *phone* mo." },
  { id: "drum", gap: 0.5, say: "Pero 'yung brake sa likod, | drum pa rin. | 'Yung lolo niya, | naka-disc na noon pa.", cap: "Pero 'yung brake sa likod,|*drum* pa rin.|'Yung *lolo* niya,|naka-*disc* na noon pa." },
  { id: "clark", gap: 0.35, say: "June twenty twenty-five, sa Clark. | Akala ng Aerox Club, | simpleng track day lang. | 'Yun pala, may bagong Aerox.", cap: "June *2025,* sa *Clark.*|Akala ng *Aerox Club,*|simpleng track day lang.|'Yun pala, may *bagong Aerox.*" },
  { id: "y25", gap: 0.4, say: "Disc na rin sa likod, sa wakas. | At wala na 'yung Mio sa pangalan. | Aerox na lang, | gaya ng lolo.", cap: "*Disc* na rin sa likod, sa wakas.|At wala na 'yung *Mio* sa pangalan.|*Aerox* na lang,|gaya ng *lolo.*" },
  { id: "sp", gap: 0.35, say: "At may mas mataas na variant: | ang S P. | May traction control, | at may button sa kaliwa: | 'yung pang-downshift.", cap: "At may mas mataas na variant:|ang *SP.*|May *traction control,*|at may *button* sa kaliwa:|'yung *pang-downshift.*" },
  { id: "y26", gap: 0.35, say: "Ngayong twenty twenty-six, | may purple pa, | na sa Pilipinas lang meron.", cap: "Ngayong *2026,*|may *purple* pa,|na sa *Pilipinas* lang meron." },
  { id: "balik", gap: 0.45, say: "So, balik sa tanong: | ano 'yung dina-downshift?", cap: "So, balik sa tanong:|ano 'yung *dina-downshift?*" },
  { id: "motor", gap: 0.35, say: "Sa S P, | wala nang flyball. | Electric motor na | ang gumagalaw sa pulley.", cap: "Sa *SP,*|wala nang *flyball.*|*Electric motor* na|ang gumagalaw sa pulley." },
  { id: "pindot", gap: 0.45, say: "Pindot: | bumubuka ang pulley, | bumababa ang belt, | umaakyat ang RPM. | May hatak agad.", cap: "*Pindot:*|bumubuka ang *pulley,*|bumababa ang *belt,*|umaakyat ang *RPM.*|May *hatak* agad." },
  { id: "sagot", gap: 0.6, say: "Walang gear na napalitan. | Rampa pa rin siya, | nilagyan lang | ng tatlong baitang.", cap: "Walang *gear* na napalitan.|*Rampa* pa rin siya,|nilagyan lang|ng *tatlong baitang.*" },
  { id: "joke", gap: 0.7, say: "Nakakatawa tayo, 'no? | Bumili tayo ng automatic | para hindi na magkambyo. | Tapos nagdagdag tayo ng thirty-eight thousand | para makapagkambyo ulit.", cap: "Nakakatawa tayo, 'no?|Bumili tayo ng *automatic*|para *hindi na* magkambyo.|Tapos nagdagdag tayo ng *₱38,000*|para makapagkambyo *ulit.*" },
  { id: "ikaw", gap: 0.9, say: "Kaya ikaw: | piga lang, | o may pindot?", cap: "Kaya ikaw:|*piga* lang,|o may *pindot?*" },
];
