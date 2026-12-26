// A DRAFT by lib/draft.ts: no narrator yet.
export const SECONDS = 39;
export const VOICE: { id: string; file: string; from: number; to: number }[] = [];
/** When each caption phrase of a line starts. */
export const W = {
  hook: [0.30, 1.39, 2.41],
  lapad: [4.37, 5.65],
  tingin: [7.40, 7.93],
  aray: [14.40],
  ex: [16.02, 16.73, 17.88],
  sagot: [19.90, 20.92, 22.32, 23.35],
  sunod: [24.76, 25.91, 26.75],
  gawin: [28.07, 29.28, 30.00, 31.08],
  follow: [32.82, 33.42, 34.75, 35.90],
} as const;
export const CAPTIONS: { from: number; to: number; text: string }[] = [
  { from: 0.25, to: 1.34, text: "Bakit yung *lubak*" },
  { from: 1.34, to: 2.36, text: "na iniiwasan mo," },
  { from: 2.36, to: 3.92, text: "yun pa ang *tinatamaan* mo?" },
  { from: 4.32, to: 5.60, text: "Ang *lapad* ng kalsada." },
  { from: 5.60, to: 6.85, text: "*Isa* lang ang lubak." },
  { from: 7.35, to: 7.88, text: "Tapos," },
  { from: 7.88, to: 9.25, text: "*nagkatinginan* kayo." },
  { from: 14.35, to: 15.17, text: "*Aray* ko po." },
  { from: 15.97, to: 16.68, text: "Parang *ex.*" },
  { from: 16.68, to: 17.83, text: "Alam mong *masakit,*" },
  { from: 17.83, to: 19.15, text: "binalikan mo pa rin." },
  { from: 19.85, to: 20.87, text: "Eto ang dahilan." },
  { from: 20.87, to: 22.27, text: "Kung saan ka *nakatitig,*" },
  { from: 22.27, to: 23.30, text: "doon pumupunta" },
  { from: 23.30, to: 24.11, text: "ang *motor.*" },
  { from: 24.71, to: 25.86, text: "Sumusunod ang ulo," },
  { from: 25.86, to: 26.70, text: "ang balikat," },
  { from: 26.70, to: 27.52, text: "ang *kamay.*" },
  { from: 28.02, to: 29.23, text: "Kaya huwag titigan" },
  { from: 29.23, to: 29.95, text: "ang *lubak.*" },
  { from: 29.95, to: 31.03, text: "Titigan ang *daan*" },
  { from: 31.03, to: 31.97, text: "sa tabi niya." },
  { from: 32.77, to: 33.37, text: "*Follow,*" },
  { from: 33.37, to: 34.70, text: "kung may lubak sa inyo" },
  { from: 34.70, to: 35.85, text: "na may *pangalan* na." },
  { from: 35.85, to: 37.23, text: "Ano'ng pangalan niya?" },
];
