// "ABS ba talaga ang nasa motor mo, o CBS lang?" What each one does when the road is wet steel. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "A-B-S ba talaga | ang nasa motor mo, | o C-B-S lang?", cap: "*ABS* ba talaga|ang nasa motor mo,|o *CBS* lang?" },
  { id: "manok", gap: 1.2, say: "Hindi 'yang abs.", cap: "Hindi *'yang* abs." },
  { id: "sticker", gap: 0.7, say: "Si Kuya, may sticker. | A-B-S, nakasulat. | Pareho na raw 'yon.", cap: "Si Kuya, may *sticker.*|*ABS* nakasulat.|Pareho na raw 'yon." },
  { id: "bakal", gap: 1.8, say: "Basang bakal | sa kalsada. | Preno!", cap: "Basang *bakal*|sa kalsada.|*Preno!*" },
  { id: "hindi", gap: 0.8, say: "Ang sticker, | hindi pumreno.", cap: "Ang sticker,|*hindi* pumreno." },
  { id: "cbs", gap: 0.8, say: "Ang C-B-S, | parang dalawang tsinelas | na iisang tali. | Hila mo ang isa, | sabay silang hihinto.", cap: "Ang *CBS,*|parang dalawang *tsinelas*|na iisang tali.|Hila mo ang isa,|*sabay* silang hihinto." },
  { id: "dulas", gap: 0.7, say: "Pero sa madulas, | puwede pa ring | sabay na dumulas.", cap: "Pero sa *madulas,*|puwede pa ring|*sabay* na dumulas." },
  // IIHS; Honda and Yamaha owner's manuals: ABS lets go and grabs again to stop the wheel locking.
  { id: "abs", gap: 0.8, say: "Ang A-B-S, | parang pitik. | Kapit, bitaw, | kapit, bitaw, | maraming beses sa isang segundo.", cap: "Ang *ABS,*|parang *pitik.*|Kapit, bitaw,|kapit, bitaw,|*maraming beses* sa isang segundo." },
  { id: "sagot", gap: 0.8, say: "Kaya kahit madulas, | umiikot pa ang gulong. | At habang umiikot, | nakakaliko ka pa.", cap: "Kaya kahit madulas,|*umiikot* pa ang gulong.|At habang umiikot,|*nakakaliko* ka pa." },
  { id: "panel", gap: 0.8, say: "Paano malalaman? | Buksan ang susi. | Hanapin ang ilaw na A-B-S | sa panel.", cap: "Paano malalaman?|Buksan ang *susi.*|Hanapin ang ilaw na *ABS*|sa panel." },
  { id: "wala", gap: 0.7, say: "Kung wala, | C-B-S 'yan, | o wala talaga.", cap: "Kung wala,|*CBS* 'yan,|o wala talaga." },
  { id: "follow", gap: 1.4, say: "Follow, | bago ka bumili ng sticker. | Ano ang nasa motor mo: | A-B-S, o C-B-S?", cap: "*Follow,*|bago ka bumili ng sticker.|Ano ang nasa motor mo:|*ABS* o *CBS?*" },
];
