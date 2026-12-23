// Real recordings used in place of synthesized effects (approved by the user, 2026-12-02). Licences and authors were read
// from Wikimedia Commons' API (extmetadata) and the VSCO 2 CE repository (CC0), never from memory. Every CC BY / CC BY-SA
// entry must be credited in the film's post notes: `foleyCredits(ids)` in foley.ts writes the lines.

export type Licence = "CC0" | "PD" | "CC BY 1.0" | "CC BY 3.0" | "CC BY 4.0" | "CC BY-SA 3.0" | "CC BY-SA 4.0";
export type FoleySource = { title: string; url: string; licence: Licence; credit: string; bytes: number; use: string };

const commons = (path: string) => `https://upload.wikimedia.org/wikipedia/commons/${path}`;
const vsco = (path: string) => `https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/Percussion/${path}`;
const VSCO = "Versilian Studios Chamber Orchestra 2 Community Edition";

export const FOLEY_SOURCES = {
  tr909: { title: "TR-909.ogg", url: commons("0/0a/TR-909.ogg"), licence: "CC BY 1.0", credit: "Sylvain87 (French Wikipedia), via Wikimedia Commons", bytes: 1175151, use: "the club's drums: a house beat played live on a Roland TR-909" },
  night: { title: "Soundscape at Cebu Provincial Capitol at night.ogg", url: commons("4/4c/Soundscape_at_Cebu_Provincial_Capitol_at_night.ogg"), licence: "CC BY-SA 4.0", credit: "Lady01v, via Wikimedia Commons", bytes: 1613471, use: "the street at night" },
  stamp: { title: "Rubber seal dabbed on ink pad.ogg", url: commons("9/9e/Rubber_seal_dabbed_on_ink_pad.ogg"), licence: "CC BY 3.0", credit: "Subhashish Panigrahi, via Wikimedia Commons", bytes: 343976, use: "paper stamps" },
  campfire: { title: "Campfire sound ambience.ogg", url: commons("b/b1/Campfire_sound_ambience.ogg"), licence: "CC BY 3.0", credit: "Glaneur de sons, via Wikimedia Commons", bytes: 554608, use: "fire crackle" },
  forge: { title: "WWS Fireoftheforge.ogg", url: commons("0/01/WWS_Fireoftheforge.ogg"), licence: "CC BY 4.0", credit: "Work With Sounds / La Fonderie, via Wikimedia Commons", bytes: 365939, use: "the fire's roar" },
  heartbeat: { title: "Heartbeat speedsup.wav", url: commons("9/9b/Heartbeat_speedsup.wav"), licence: "CC BY 4.0", credit: "Bob Smaude, via Wikimedia Commons", bytes: 415868, use: "heartbeat" },
  sparklers: { title: "WWS Sparklers.ogg", url: commons("2/28/WWS_Sparklers.ogg"), licence: "CC BY 4.0", credit: "Work With Sounds / Technical Museum of Slovenia, via Wikimedia Commons", bytes: 420915, use: "sparks and sparklers" },
  excavator: { title: "A small orange excavator shoveling gravel.ogg", url: commons("5/54/A_small_orange_excavator_shoveling_gravel.ogg"), licence: "CC BY-SA 3.0", credit: "T.Voekler, via Wikimedia Commons", bytes: 633924, use: "demolition" },
  crusher: { title: "Kleemann crushing plant Koskela depot.opus", url: commons("7/73/Kleemann_crushing_plant_Koskela_depot.opus"), licence: "CC BY 4.0", credit: "Antti Leppänen, via Wikimedia Commons", bytes: 2638039, use: "demolition rumble" },
  laughter: { title: "Small group laughter.ogg", url: commons("e/eb/Small_group_laughter.ogg"), licence: "CC BY 3.0", credit: "Ch0cchi, via Wikimedia Commons", bytes: 76134, use: "friends laughing" },
  lighter: { title: "Cheap cigarette lighter.ogg", url: commons("6/65/Cheap_cigarette_lighter.ogg"), licence: "PD", credit: "stephan, via Wikimedia Commons", bytes: 96660, use: "a cigarette lit" },
  door: { title: "Door handle creaking.ogg", url: commons("7/74/Door_handle_creaking.ogg"), licence: "PD", credit: "stephan, via Wikimedia Commons", bytes: 145741, use: "the door" },
  bassDrum5a: { title: "BDrumNewhit_v5_rr1_Sum.wav", url: vsco("BDrumNewhit_v5_rr1_Sum.wav"), licence: "CC0", credit: VSCO, bytes: 600000, use: "booms" },
  bassDrum5b: { title: "BDrumNewhit_v5_rr2_Sum.wav", url: vsco("BDrumNewhit_v5_rr2_Sum.wav"), licence: "CC0", credit: VSCO, bytes: 600000, use: "booms" },
  bassDrum7a: { title: "BDrumNewhit_v7_rr1_Sum.wav", url: vsco("BDrumNewhit_v7_rr1_Sum.wav"), licence: "CC0", credit: VSCO, bytes: 1100000, use: "impacts" },
  bassDrum7b: { title: "BDrumNewhit_v7_rr2_Sum.wav", url: vsco("BDrumNewhit_v7_rr2_Sum.wav"), licence: "CC0", credit: VSCO, bytes: 1000000, use: "impacts" },
  swellLong: { title: "susCymb1-cresc-Long_v1.wav", url: vsco("susCymb1-cresc-Long_v1.wav"), licence: "CC0", credit: VSCO, bytes: 3000000, use: "risers" },
  swellMedium: { title: "susCymb1-cresc-Median_v1.wav", url: vsco("susCymb1-cresc-Median_v1.wav"), licence: "CC0", credit: VSCO, bytes: 2300000, use: "risers" },
  crash: { title: "cymbal-crash1_ff_rr1.wav", url: vsco("cymbal-crash1_ff_rr1.wav"), licence: "CC0", credit: VSCO, bytes: 1800000, use: "impacts" },
  snareRoll: { title: "Snare2-rollSN_v3_rr1_Sum.wav", url: vsco("Snare2-rollSN_v3_rr1_Sum.wav"), licence: "CC0", credit: VSCO, bytes: 2900000, use: "tension" },
  timpaniA: { title: "Timpani1_Hit_v3_rr1_Sum.wav", url: vsco("Timpani/Timpani1_Hit_v3_rr1_Sum.wav"), licence: "CC0", credit: VSCO, bytes: 1600000, use: "the low hit" },
  timpaniB: { title: "Timpani1_Hit_v3_rr2_Sum.wav", url: vsco("Timpani/Timpani1_Hit_v3_rr2_Sum.wav"), licence: "CC0", credit: VSCO, bytes: 2000000, use: "the low hit" },
  timpaniRoll: { title: "Timpani1_Roll_v3_rr1_Sum.wav", url: vsco("Timpani/Rolls/Timpani1_Roll_v3_rr1_Sum.wav"), licence: "CC0", credit: VSCO, bytes: 5200000, use: "a low roll" },
} satisfies Record<string, FoleySource>;

export type FoleyId = keyof typeof FOLEY_SOURCES;
