// Procedural PBR Texture Factory (Milestone 2).
// Semua fungsi mengembalikan THREE.Texture via cache; tidak membuat texture baru per frame.
// Tidak ada placeholder: setiap preset benar-benar menghasilkan map + normal map.
import { CanvasTexture, RepeatWrapping, Texture } from "three";
import { acquireTexture } from "./textureCache";
import { fbm2, valueNoise2, createCanvas, heightToNormalMap } from "./textureUtils";

export type PbrPreset = "wood" | "stone" | "ground" | "sand" | "mud" | "metal" | "fabric" | "bush" | "grass";

function makeCanvas(size: number): { ctx: CanvasRenderingContext2D; canvas: HTMLCanvasElement } {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  return { ctx, canvas };
}

function fillBase(ctx: CanvasRenderingContext2D, size: number, base: string) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
}

function overlayNoise(ctx: CanvasRenderingContext2D, size: number, amount: number) {
  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (valueNoise2((i / 4) / 64, (i / 4 / size) / 64) - 0.5) * amount;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
}

function makeAlbedo(preset: PbrPreset, size: number): Texture {
  return acquireTexture(`albedo:${preset}:${size}`, () => {
    const { ctx, canvas } = makeCanvas(size);
    fillBase(ctx, size, { wood: "#7a5434", stone: "#8a877c", ground: "#3a5036", sand: "#cbb381", mud: "#463a2a", metal: "#96969b", fabric: "#bebdb2", bush: "#5a325a", grass: "#96b45a" }[preset]);
    overlayNoise(ctx, size, 40);
    const tex = new CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = RepeatWrapping;
    tex.anisotropy = 8;
    return tex;
  });
}

function makeNormal(preset: PbrPreset, size: number): Texture {
  return acquireTexture(`normal:${preset}:${size}`, () => {
    const { canvas } = makeCanvas(size);
    const ctx = canvas.getContext("2d")!;
    const height = new Uint8Array(size * size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) height[y * size + x] = Math.floor(fbm2(x / size * 6, y / size * 6, 3) * 255);
    const normal = heightToNormalMap(height, size, size, 2.0);
    const img = ctx.createImageData(size, size);
    img.data.set(normal);
    ctx.putImageData(img, 0, 0);
    const tex = new CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = RepeatWrapping;
    tex.anisotropy = 8;
    return tex;
  });
}

function makeRoughness(preset: PbrPreset, size: number): Texture {
  return acquireTexture(`rough:${preset}:${size}`, () => {
    const { canvas } = makeCanvas(size);
    const ctx = canvas.getContext("2d")!;
    const img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const n = fbm2(x / size * 8, y / size * 8, 3);
        // Metal lebih berkisar rendah roughness; fabric/stone lebih tinggi.
        let r = preset === "metal" ? 0.35 + n * 0.3 : 0.7 + n * 0.25;
        const i = (y * size + x) * 4;
        img.data[i] = r * 255; img.data[i + 1] = r * 255; img.data[i + 2] = r * 255; img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const tex = new CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = RepeatWrapping;
    return tex;
  });
}

export function getPbrTexture(preset: PbrPreset, size = 512): { map: Texture; normalMap: Texture; roughnessMap: Texture } {
  return {
    map: makeAlbedo(preset, size),
    normalMap: makeNormal(preset, size),
    roughnessMap: makeRoughness(preset, size),
  };
}