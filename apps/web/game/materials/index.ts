// Preset material dunia (Milestone 2/3). Menggunakan pbrFactory (cached) + warna base.
import { MeshStandardMaterial, Color, Texture } from "three";
import { getPbrTexture } from "../textures/pbrFactory";

export type WorldPreset = "wood" | "stone" | "ground" | "sand" | "mud" | "metal" | "fabric" | "bush" | "grass";

const BASE: Record<WorldPreset, [number, number, number]> = {
  wood: [0.48, 0.33, 0.2], stone: [0.55, 0.53, 0.49], ground: [0.23, 0.32, 0.21],
  sand: [0.78, 0.7, 0.5], mud: [0.3, 0.25, 0.18], metal: [0.6, 0.6, 0.62],
  fabric: [0.75, 0.73, 0.67], bush: [0.45, 0.18, 0.3], grass: [0.56, 0.69, 0.3],
};

export function makeWorldMaterial(preset: WorldPreset, size = 512): MeshStandardMaterial {
  const t = getPbrTexture(preset, size);
  const m = new MeshStandardMaterial({
    color: new Color(...BASE[preset]),
    map: t.map as Texture,
    normalMap: t.normalMap as Texture,
    roughnessMap: t.roughnessMap as Texture,
    roughness: 0.95,
    metalness: preset === "metal" ? 0.8 : 0.05,
    flatShading: false,
  });
  return m;
}

export function makeGroundMaterial(): MeshStandardMaterial {
  // Terrain: vertexColors dipakai World.tsx; material bergaya PBR dengan noise.
  const t = getPbrTexture("ground", 512);
  return new MeshStandardMaterial({ map: t.map as Texture, normalMap: t.normalMap as Texture, roughness: 1, metalness: 0 });
}