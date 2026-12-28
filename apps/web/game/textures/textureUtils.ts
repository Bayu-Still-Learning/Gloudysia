// Utilitas generasi tekstur prosedural: hash, noise fbm, canvas helpers,
// dan pembuatan normal map dari heightfield (gradient + Sobel), semuanya deterministic.

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

export function valueNoise2(x: number, y: number): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = smoothstep(xf), v = smoothstep(yf);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
}

export function fbm2(x: number, y: number, octaves = 4): number {
  let amp = 0.5, freq = 1, sum = 0, norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += amp * valueNoise2(x * freq, y * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

export type CanvasLike = { width: number; height: number; getContext: (type: string) => any };

export function createCanvas(size: number): CanvasLike {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  return canvas;
}

export function canvasTexture(canvas: CanvasLike, repeat = true) {
  const tex = new (require("three").CanvasTexture)(canvas as any);
  if (repeat) tex.wrapS = tex.wrapT = (require("three").RepeatWrapping as any);
  tex.anisotropy = 8;
  return tex as import("three").Texture;
}

// Heightfield (0..1) -> normal map RGB (OpenGL convention: +Y up).
export function heightToNormalMap(heightData: Uint8Array | Float32Array, w: number, h: number, strength = 1.5): Uint8Array {
  const normals = new Uint8Array(w * h * 3);
  const sample = (x: number, y: number) => {
    const xi = (x + w) % w, yi = (y + h) % h;
    return heightData[yi * w + xi] / 255;
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = sample(x + 1, y) - sample(x - 1, y);
      const dy = sample(x, y + 1) - sample(x, y - 1);
      let nx = -dx * strength;
      let ny = -dy * strength;
      let nz = 1;
      const len = Math.hypot(nx, ny, nz);
      nx /= len; ny /= len; nz /= len;
      const i = (y * w + x) * 3;
      normals[i] = Math.round(((nx * 0.5 + 0.5) * 255));
      normals[i + 1] = Math.round(((ny * 0.5 + 0.5) * 255));
      normals[i + 2] = Math.round(((nz * 0.5 + 0.5) * 255));
    }
  }
  return normals;
}