// A DRAFT by lib/draft.ts: no narrator yet.
export const SECONDS = 28;
export const VOICE: { id: string; file: string; from: number; to: number }[] = [];
/** When each caption phrase of a line starts. */
export const W = {
  hook: [0.30, 1.57],
  manok: [3.00],
  timba: [6.50, 7.16, 8.55, 10.08, 10.98],
  sagot: [12.25, 13.46, 14.48, 15.32, 16.16],
  tubo: [18.82, 20.22, 21.37],
  follow: [23.01, 23.60, 24.87],
} as const;
export const CAPTIONS: { from: number; to: number; text: string }[] = [
  { from: 0.25, to: 1.52, text: "May *pako* sa gulong mo." },
  { from: 1.52, to: 2.65, text: "*Bubunutin* mo ba?" },
  { from: 2.95, to: 3.95, text: "*Binunot* niya." },
  { from: 6.45, to: 7.11, text: "Ang pako," },
  { from: 7.11, to: 8.50, text: "siya na mismo ang *takip.*" },
  { from: 8.50, to: 10.03, text: "Parang *timbang* may tapal." },
  { from: 10.03, to: 10.93, text: "Tanggalin mo," },
  { from: 10.93, to: 11.50, text: "*ubos.*" },
  { from: 12.20, to: 13.41, text: "Kaya kung *tubeless*" },
  { from: 13.41, to: 14.43, text: "at may hangin pa," },
  { from: 14.43, to: 15.27, text: "*iwan* mo muna." },
  { from: 15.27, to: 16.11, text: "Dahan-dahan," },
  { from: 16.11, to: 18.17, text: "sa pinakamalapit na *vulcanizing.*" },
  { from: 18.77, to: 20.17, text: "Pero kung may *interior,*" },
  { from: 20.17, to: 21.32, text: "huwag nang sakyan." },
  { from: 21.32, to: 22.26, text: "*Tulak* na 'yan." },
  { from: 22.96, to: 23.55, text: "*Follow,*" },
  { from: 23.55, to: 24.82, text: "habang may hangin pa." },
  { from: 24.82, to: 26.57, text: "Ano ang *huling* tumusok sa 'yo?" },
];
