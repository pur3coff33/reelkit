// Real places for the studio shots, instead of a plain backdrop: a worn table or a shop floor under the props, a photo of a real
// workshop or street out of focus behind them, reflected in the chrome. A film opts in shot by shot with `places`.
// Photos and textures: Poly Haven, CC0 (garage, auto_service, cobblestone_street_night; green_rough_planks, brown_planks_09, concrete_floor_worn_001).
import { BackSide, type Camera, CanvasTexture, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, type PMREMGenerator, RepeatWrapping, Scene, SphereGeometry, SRGBColorSpace, type Texture, TextureLoader } from "three";
import { staticFile } from "remotion";

export type Place = "talyer" | "bodega" | "gabi";
type Spec = { /** part of the photo behind the props, 0..1 across it */ face: number; /** brings the photo's horizon down behind the table, radians */ dip: number; top: "mesa" | "kahoy" | "semento"; /** metres one texture covers */ tile: number; /** the far edge, z, and how softly it ends */ edge: number; fade: number; bright: number; env: number; paint: number };
const SPEC: Record<Place, Spec> = {
  talyer: { face: 0.89, dip: 0.17, top: "mesa", tile: 1.1, edge: -0.62, fade: 0.03, bright: 0.95, env: 1.5, paint: 0xffffff },
  bodega: { face: 0.31, dip: -0.03, top: "kahoy", tile: 0.9, edge: -0.62, fade: 0.03, bright: 0.9, env: 1.3, paint: 0xd8c0a0 },
  gabi: { face: 0.45, dip: 0.1, top: "semento", tile: 1.4, edge: -3.2, fade: 1.6, bright: 1.25, env: 0.9, paint: 0x8d93a8 },
};
type Pics = { photo: Texture; diff: Texture; nor: Texture };
export type PlacePics = Partial<Record<Place, Pics>>;
export async function loadPlaces(which: Place[]): Promise<PlacePics> {
  const tex = new TextureLoader(), f = (n: string) => tex.loadAsync(staticFile(`assets/places/${n}.jpg`));
  return Object.fromEntries(await Promise.all([...new Set(which)].map(async (p) => { const [photo, diff, nor] = await Promise.all([f(p), f(`${SPEC[p].top}_diff`), f(`${SPEC[p].top}_nor`)]); return [p, { photo, diff, nor }] as const; })));
}
const DEEP = 6, WIDE = 7;
export function makePlaces(pm: PMREMGenerator, pics: PlacePics, stage: Scene) {
  const made = Object.fromEntries((Object.entries(pics) as [Place, Pics][]).map(([name, x]) => {
    const s = SPEC[name]; x.photo.colorSpace = x.diff.colorSpace = SRGBColorSpace;
    const behind = new Scene(), tilt = new Group(), ball = new Mesh(new SphereGeometry(40, 48, 32), new MeshBasicMaterial({ map: x.photo, side: BackSide, color: 0xffffff })); ball.material.color.setScalar(s.bright);
    ball.rotation.y = Math.PI * 2 * (0.75 - s.face); tilt.rotation.x = -s.dip; tilt.add(ball); behind.add(tilt);
    for (const t of [x.diff, x.nor]) { t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(WIDE / s.tile, DEEP / s.tile); t.anisotropy = 16; }
    const c = document.createElement("canvas"); c.width = 4; c.height = 1024; const g = c.getContext("2d")!, l = g.createLinearGradient(0, 0, 0, Math.max(2, (s.fade / DEEP) * 1024)); l.addColorStop(0, "#000"); l.addColorStop(1, "#fff"); g.fillStyle = l; g.fillRect(0, 0, 4, 1024);
    const top = new Mesh(new PlaneGeometry(WIDE, DEEP), new MeshStandardMaterial({ map: x.diff, normalMap: x.nor, alphaMap: new CanvasTexture(c), transparent: true, roughness: 0.7, color: s.paint })); top.rotation.x = -Math.PI / 2; top.position.set(0, 0, s.edge + DEEP / 2); top.receiveShadow = true; top.visible = false; top.renderOrder = -1; stage.add(top);
    return [name, { s, behind, tilt, top, env: pm.fromEquirectangular(x.photo).texture }];
  })) as Partial<Record<Place, { s: Spec; behind: Scene; tilt: Group; top: Mesh; env: Texture }>>;
  return {
    /** Sets the stage in a place (or clears it); returns what to draw out of focus behind it. */
    use(name: Place | undefined, cam: Camera) { for (const m of Object.values(made)) m!.top.visible = false; const m = name && made[name]; if (!m) return null; m.top.visible = true; m.tilt.position.copy(cam.position); stage.environment = m.env; stage.environmentIntensity = m.s.env; return m.behind; },
  };
}
