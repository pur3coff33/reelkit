// Real animals: scans and hand-made textured models, never built from primitives (the user, 2026-12-27: those "look like AI generated").
// A film names the ones it uses (`animals: ["turtle"]` in the film export) and gets one with `w.animal("turtle")`: about life size, standing on
// the ground, looking to -x like everything else. Files in assets/animals; a CC BY credit goes in the film's post.md as written here.
import { Box3, type Bone, Group, type Mesh, MeshBasicMaterial, MeshStandardMaterial, type Object3D, Vector3 } from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";

type Entry = { file: string; /** nose to tail, metres */ long: number; /** turn about the vertical that makes it look to -x */ turn: number; /** the file has it on its back */ flip?: boolean; credit: string };
export const ANIMALS = {
  turtle: { file: "turtle.glb", long: 0.3, turn: 0, credit: '"Turtle By RISD Naturelab - optimised" by Thomas Flynn (Sketchfab, CC BY 4.0, modified)' },
  horse: { file: "horse.glb", long: 2.4, turn: Math.PI / 2, credit: '"HORSE [DRAFT HORSE]" by BlueMesh (Sketchfab, CC BY 4.0, modified)' },
  goat: { file: "goat.glb", long: 1.25, turn: -Math.PI / 2, credit: 'Microsoft Rocketbox (MIT; keep assets/animals/rocketbox-LICENSE.md)' },
  goatWhite: { file: "goat-white.glb", long: 1.25, turn: -Math.PI / 2, credit: 'Microsoft Rocketbox (MIT; keep assets/animals/rocketbox-LICENSE.md)' },
  dog: { file: "dog.glb", long: 0.95, turn: 0, credit: '"Dog" by Paleo Modelist (Sketchfab, CC BY 4.0, modified)' },
  beagle: { file: "beagle.glb", long: 0.75, turn: -Math.PI / 2, credit: 'Microsoft Rocketbox (MIT; keep assets/animals/rocketbox-LICENSE.md)' },
  cat: { file: "cat.glb", long: 0.55, turn: 0, flip: true, credit: '"3d modelling my cat: Fripouille" by guillaume bolis (Sketchfab, CC BY 4.0, modified)' },
  pig: { file: "pig.glb", long: 1.4, turn: -2.44, credit: '"lowpoly pig" by fabiotambone (Sketchfab, CC BY 4.0, modified)' },
  pigBlack: { file: "pig-black.glb", long: 1.4, turn: -2.44, credit: '"lowpoly pig black" by fabiotambone (Sketchfab, CC BY 4.0, modified)' },
  snail: { file: "snail.glb", long: 0.09, turn: -Math.PI / 2, credit: '"Snail" by misfit410 (Sketchfab, CC BY 4.0, modified)' },
  hen: { file: "hen.glb", long: 0.42, turn: -Math.PI / 2, credit: 'Microsoft Rocketbox (MIT; keep assets/animals/rocketbox-LICENSE.md)' },
  henWhite: { file: "hen-white.glb", long: 0.42, turn: -Math.PI / 2, credit: 'Microsoft Rocketbox (MIT; keep assets/animals/rocketbox-LICENSE.md)' },
  frog: { file: "frog.glb", long: 0.12, turn: -Math.PI / 2, credit: '"Green Frog" by lawtrigg (Sketchfab, CC BY 4.0, modified)' },
  cow: { file: "cow.glb", long: 2.3, turn: -Math.PI / 2, credit: '"Cow" by Josué Boisvert (Sketchfab, CC BY 4.0, modified)' },
  bull: { file: "bull.glb", long: 2.4, turn: -Math.PI / 2, credit: 'Microsoft Rocketbox (MIT; keep assets/animals/rocketbox-LICENSE.md)' },
} satisfies Record<string, Entry>;
export type AnimalName = keyof typeof ANIMALS;
/** `root` is yours to place, turn and scale; `body` sits inside it (bob or tilt this one); `top` is its height, `long` its length. */
export type Animal = { root: Group; body: Group; bones: Record<string, Bone>; top: number; long: number };

export function makeAnimal(name: AnimalName, model: Object3D): Animal {
  const a: Entry = ANIMALS[name], m = cloneSkinned(model), body = new Group(), root = new Group(), bones: Record<string, Bone> = {}; if (a.flip) m.rotation.x += Math.PI; const way = new Group(); way.add(m); way.rotation.y = a.turn; way.updateMatrixWorld(true);
  const box = new Box3().setFromObject(way, true), size = box.getSize(new Vector3()), mid = box.getCenter(new Vector3()), s = a.long / size.x, hold = new Group(); hold.add(way); way.position.sub(new Vector3(mid.x, box.min.y, mid.z)); hold.scale.setScalar(s);
  m.traverse((o) => { if ((o as Bone).isBone) bones[o.name] = o as Bone; const x = o as Mesh; if (!x.isMesh) return; if (x.material instanceof MeshBasicMaterial) x.material = new MeshStandardMaterial({ map: x.material.map, roughness: 0.8 }); x.castShadow = x.receiveShadow = true; x.frustumCulled = false; for (const k of Array.isArray(x.material) ? x.material : [x.material]) if (k instanceof MeshStandardMaterial) { k.metalness = 0; k.roughness = Math.max(0.55, k.roughness); if (k.map) k.map.anisotropy = 8; } });
  body.add(hold); root.add(body); return { root, body, bones, top: size.y * s, long: a.long };
}
