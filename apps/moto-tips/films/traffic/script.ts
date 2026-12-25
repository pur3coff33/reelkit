// Film 15 (off-topic): why is there traffic with no accident? (jeepney, tricycle, many bikes). Facts: .state/moto/facts/traffic.md. See films/oil/script.ts for how a script is written.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.9, say: "Isang oras ka nang nakatigil. | Walang banggaan. | Walang nasiraan. | Eh bakit | may traffic?!", cap: "*Isang oras* ka nang nakatigil.|Walang *banggaan.*|Walang *nasiraan.*|Eh bakit|may *traffic?!*" },
  { id: "ring", gap: 0.7, say: "Twenty oh eight, sa Japan. | Twenty-two na kotse, | paikot. | Walang harang, | walang stoplight. | Mga tatlong minuto, | traffic na.", cap: "*2008,* sa *Japan.*|*22* na kotse,|*paikot.*|Walang *harang,*|walang *stoplight.*|Mga *tatlong minuto,*|*traffic* na." },
  { id: "preno", gap: 1.1, say: "Kasi may isang | bahagyang pumreno. | 'Yung sunod, | mas madiin. | 'Yung sunod, | mas madiin. | 'Yung nasa dulo, | nakatigil na.", cap: "Kasi may *isang*|*bahagyang* pumreno.|'Yung sunod,|*mas madiin.*|'Yung sunod,|*mas madiin.*|'Yung nasa dulo,|*nakatigil* na." },
  { id: "multo", gap: 1.1, say: "Ang tawag diyan, | phantom jam. | Multong traffic.", cap: "Ang tawag diyan,|*phantom jam.*|*Multong* traffic." },
  { id: "atras", gap: 1.2, say: "At gumagalaw 'yan | paatras. | Twenty kilometers per hour. | Mas mabilis pa | sa'yo.", cap: "At gumagalaw 'yan|*paatras.*|*20 kph.*|*Mas mabilis* pa|*sa'yo.*" },
  { id: "isa", gap: 0.8, say: "Eto ang maganda. | Isang driver lang | na steady ang takbo, | hindi sumisiksik, | kumalma ang buong pila. | Twenty-two percent, tipid pa sa gas.", cap: "Eto ang *maganda.*|*Isang driver* lang|na *steady* ang takbo,|hindi *sumisiksik,*|*kumalma* ang buong pila.|*22%,* *tipid* pa sa gas." },
  { id: "edsa", gap: 1.2, say: "Siyempre, | sa totoong kalsada, | sobra-sobra rin ang sasakyan. | At may jeep | na huminto | sa gitna.", cap: "Siyempre,|sa *totoong* kalsada,|*sobra-sobra* rin ang sasakyan.|At may *jeep*|na huminto|sa *gitna.*" },
  { id: "davao", gap: 0.9, say: "At akala mo Maynila na | ang pinakamabagal? | Sa listahan ng TomTom, | twenty twenty-five, | mas mabagal pa | ang Davao.", cap: "At akala mo *Maynila* na|ang pinakamabagal?|Sa listahan ng *TomTom,*|*2025,*|mas *mabagal* pa|ang *Davao.*" },
  { id: "ambag", gap: 1.2, say: "Kaya ang ambag mo? | Huwag tumutok. | Mag-iwan ng espasyo. | Hindi 'yan | imbitasyon!", cap: "Kaya ang *ambag* mo?|Huwag *tumutok.*|Mag-iwan ng *espasyo.*|Hindi 'yan|*imbitasyon!*" },
  { id: "busina", gap: 1, say: "At 'yung busina, | hindi 'yan nagpapausad. | Sinubukan na | ng lahat.", cap: "At 'yung *busina,*|hindi 'yan *nagpapausad.*|*Sinubukan* na|ng lahat." },
  { id: "buhay", gap: 0.8, say: "Dahan-dahan, | pero tuloy-tuloy. | Parang | paghuhulog sa SSS.", cap: "*Dahan-dahan,*|pero *tuloy-tuloy.*|Parang|*paghuhulog sa SSS.*" },
  { id: "teka", gap: 3, say: "Teka. | Bakit nakatigil pa rin tayo? | Hoy! | Green na!", cap: "*Teka.*|Bakit *nakatigil* pa rin tayo?|*Hoy!*|*Green* na!" },
];
