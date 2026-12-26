// "May pako sa gulong mo. Bubunutin mo ba?" The nail is the plug, and the rooster is a dentist. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.4, say: "May pako sa gulong mo. | Bubunutin mo ba?", cap: "May *pako* sa gulong mo.|*Bubunutin* mo ba?" },
  { id: "manok", gap: 2.6, say: "Binunot niya.", cap: "*Binunot* niya." },
  { id: "timba", gap: 0.8, say: "Ang pako, | siya na mismo ang takip. | Parang timbang may tapal. | Tanggalin mo, | ubos.", cap: "Ang pako,|siya na mismo ang *takip.*|Parang *timbang* may tapal.|Tanggalin mo,|*ubos.*" },
  { id: "sagot", gap: 0.7, say: "Kaya kung tubeless | at may hangin pa, | iwan mo muna. | Dahan-dahan, | sa pinakamalapit na vulcanizing.", cap: "Kaya kung *tubeless*|at may hangin pa,|*iwan* mo muna.|Dahan-dahan,|sa pinakamalapit na *vulcanizing.*" },
  { id: "tubo", gap: 0.8, say: "Pero kung may interior, | huwag nang sakyan. | Tulak na 'yan.", cap: "Pero kung may *interior,*|huwag nang sakyan.|*Tulak* na 'yan." },
  { id: "follow", gap: 1.5, say: "Follow, | habang may hangin pa. | Ano ang huling tumusok sa 'yo?", cap: "*Follow,*|habang may hangin pa.|Ano ang *huling* tumusok sa 'yo?" },
];
