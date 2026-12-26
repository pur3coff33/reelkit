// "Saan mo itinutulak ang manibela para kumaliwa?" Counter steering as a bet with a rooster. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Saan mo itinutulak | ang manibela | para kumaliwa?", cap: "*Saan* mo itinutulak|ang *manibela*|para *kumaliwa?*" },
  { id: "mali", gap: 0.7, say: "Sasabihin mo, | sa kaliwa. | Mukhang tama. | Mali.", cap: "Sasabihin mo,|sa *kaliwa.*|Mukhang tama.|*Mali.*" },
  { id: "pusta", gap: 0.6, say: "Pustahan tayo. | Si Kuya, | walang hawak. | Puro katawan lang.", cap: "Pustahan tayo.|Si Kuya,|*walang hawak.*|Puro *katawan* lang." },
  { id: "hilig", gap: 1.9, say: "Hilig. | Hilig pa. | Sige pa.", cap: "Hilig.|Hilig *pa.*|Sige pa." },
  { id: "tubig", gap: 0.8, say: "At least, | hydrated.", cap: "At least,|*hydrated.*" },
  { id: "manok", gap: 1.5, say: "Ngayon, ang manok. | Isang pakpak lang, | isang tulak sa hawakan.", cap: "Ngayon, ang *manok.*|*Isang pakpak* lang,|isang tulak sa hawakan." },
  { id: "saan", gap: 0.6, say: "Umiwas agad. | Pero saang hawakan | siya tumulak?", cap: "Umiwas agad.|Pero *saang* hawakan|siya tumulak?" },
  { id: "walis", gap: 0.9, say: "Magbalanse ka muna | ng walis tingting. | Gusto mong bumagsak | sa kaliwa? | Ang palad mo, | sa kanan muna.", cap: "Magbalanse ka muna|ng *walis tingting.*|Gusto mong bumagsak|sa *kaliwa?*|Ang palad mo,|sa *kanan* muna." },
  // Fajans, "Steering in bicycles and motorcycles" (2005); MSF: press left, lean left, go left.
  { id: "gulong", gap: 0.8, say: "Ganoon ang gulong. | Lumilipat sa kanan, | sandali lang. | Kaya ang motor, | bumabagsak sa kaliwa.", cap: "Ganoon ang *gulong.*|Lumilipat sa *kanan,*|sandali lang.|Kaya ang motor,|bumabagsak sa *kaliwa.*" },
  { id: "sagot", gap: 0.9, say: "Kaya ang sagot: | itulak ang kaliwa, | para kumaliwa. | Itulak ang kanan, | para kumanan.", cap: "Kaya ang sagot:|itulak ang *kaliwa,*|para *kumaliwa.*|Itulak ang *kanan,*|para *kumanan.*" },
  { id: "alam", gap: 0.7, say: "Ginagawa mo na 'yan | tuwing nagmomotor ka. | Hindi mo lang alam.", cap: "*Ginagawa* mo na 'yan|tuwing nagmomotor ka.|Hindi mo lang *alam.*" },
  { id: "tawag", gap: 0.7, say: "Countersteering ang tawag. | Ito ang pinakamabilis na iwas | kapag may biglang tumawid.", cap: "*Countersteering* ang tawag.|Ito ang pinakamabilis na iwas|kapag may biglang *tumawid.*" },
  { id: "ensayo", gap: 0.8, say: "Subukan sa bakanteng lote. | Magaan na tulak lang. | At habang umiiwas, | huwag pipreno.", cap: "Subukan sa *bakanteng lote.*|*Magaan* na tulak lang.|At habang umiiwas,|*huwag pipreno.*" },
  { id: "follow", gap: 1.4, say: "Follow, | bago ka mabasa ulit. | Naramdaman mo na ba | ang tulak na 'to?", cap: "*Follow,*|bago ka mabasa ulit.|Naramdaman mo na ba|ang *tulak* na 'to?" },
];
