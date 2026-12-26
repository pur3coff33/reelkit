// "Bakit ka natutumba sa U-turn?" Body position, as race coverage of an alley. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Bakit ka natutumba | sa U-turn?", cap: "Bakit ka *natutumba*|sa *U-turn?*" },
  { id: "laban", gap: 0.4, say: "Heto na siya! | Kumpletong race suit. | Sayad ang tuhod! | Ang bilis: | limang kilometro kada oras.", cap: "*Heto na siya!*|Kumpletong race suit.|Sayad ang *tuhod!*|Ang bilis:|*limang* kilometro kada oras." },
  { id: "higa", gap: 1.3, say: "At, | humiga na po siya.", cap: "At,|*humiga* na po siya." },
  { id: "kutson", gap: 0.6, say: "Buti na lang, | may kutson.", cap: "Buti na lang,|may *kutson.*" },
  { id: "mabilis", gap: 0.6, say: "Sa mabilis na kurba, | tama 'yan. | Sabay ang katawan | at motor.", cap: "Sa *mabilis* na kurba,|tama 'yan.|*Sabay* ang katawan|at motor." },
  { id: "mabagal", gap: 0.6, say: "Pero sa mabagal, | walang sasalo sa 'yo. | Babagsak ka lang.", cap: "Pero sa *mabagal,*|walang sasalo sa 'yo.|*Babagsak* ka lang." },
  { id: "timba", gap: 0.9, say: "May dala kang timba | sa kanan. | Saan ka hihilig? | Sa kaliwa.", cap: "May dala kang *timba*|sa kanan.|Saan ka hihilig?|Sa *kaliwa.*" },
  // MSF Basic RiderCourse: slow tight turns, lean the motorcycle, not the body; look through the turn.
  { id: "sagot", gap: 0.8, say: "Ganoon sa U-turn. | Motor lang ang ihilig. | Ang katawan mo, | nakatayo.", cap: "Ganoon sa *U-turn.*|*Motor* lang ang ihilig.|Ang katawan mo,|*nakatayo.*" },
  { id: "labasan", gap: 0.6, say: "At tumingin sa labasan, | hindi sa semento.", cap: "At tumingin sa *labasan,*|hindi sa semento." },
  { id: "ulit", gap: 0.9, say: "Ayan! | Kampeon ng eskinita.", cap: "Ayan!|*Kampeon* ng eskinita." },
  { id: "follow", gap: 1.4, say: "Follow, | libre ang kutson. | Saan ka huling natumba?", cap: "*Follow,*|libre ang kutson.|*Saan* ka huling natumba?" },
];
