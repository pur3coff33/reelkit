/** `say`: what the narrator is sent; | marks where each caption phrase begins. `cap`: the same phrases as shown, *starred* yellow. */
export type Line = { id: string; say: string; /** seconds of silence after it */ gap: number; cap: string };
export type Script = Line[];
export const spoken = (l: Line) => l.say.replace(/\s*\|\s*/g, " ");
