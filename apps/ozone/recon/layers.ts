// Things pinned flat on a wall (photos, notes, scraps) need distinct depths where they overlap, or the depth buffer can't
// tell which is in front and they flicker from frame to frame. layerize gives each item the lowest layer that no earlier
// item touching it already has, so piles get stacked and items that are apart share a layer (and sit close to the wall).

export function layerize(items: { x: number; y: number; r: number }[]): number[] {
  const layers: number[] = [];
  items.forEach((a, i) => {
    const taken = new Set<number>();
    for (let j = 0; j < i; j++) {
      const b = items[j];
      if (Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r) taken.add(layers[j]);
    }
    let l = 0;
    while (taken.has(l)) l++;
    layers.push(l);
  });
  return layers;
}
