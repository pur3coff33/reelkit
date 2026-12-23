import { describe, expect, it } from "vitest";
import { layerize } from "./layers";

describe("layerize", () => {
  it("puts items that don't touch on the same layer", () => {
    expect(layerize([{ x: 0, y: 0, r: 0.1 }, { x: 1, y: 0, r: 0.1 }])).toEqual([0, 0]);
  });

  it("gives every item in a pile its own layer", () => {
    expect(layerize([{ x: 0, y: 0, r: 0.2 }, { x: 0.1, y: 0, r: 0.2 }, { x: 0.05, y: 0.1, r: 0.2 }])).toEqual([0, 1, 2]);
  });

  it("reuses a layer when the items on it are apart", () => {
    // A overlaps B, B overlaps C, A and C are apart.
    expect(layerize([{ x: 0, y: 0, r: 0.15 }, { x: 0.25, y: 0, r: 0.15 }, { x: 0.5, y: 0, r: 0.15 }])).toEqual([0, 1, 0]);
  });
});
