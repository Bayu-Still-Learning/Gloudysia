import { CanvasTexture, Color, RepeatWrapping } from 'three';

// Deterministic value-noise helpers (Perlin-style) implemented locally
function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

function valueNoise2(x: number, y: number): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = smooth(xf), v = smooth(yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
}

function fbm2(x: number, y: number, octaves = 4): number {
  let amp = 0.5, freq = 1, sum = 0, norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += amp * valueNoise2(x * freq, y * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

// Generates a procedural PBR ground/terrain texture
export function terrainTexture(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      const nx = x / size, ny = y / size;
      // Value-noise/fbm elevation for terrain coloring
      const elevation = fbm2(nx * 6, ny * 6, 4) * 0.6 + fbm2(nx * 32, ny * 32, 2) * 0.1;
      let color;
      if (elevation > 0.55) color = '#b7b08d'; // dry top/hills
      else if (elevation > 0.42) color = '#5c763b'; // mossy
      else if (elevation > 0.38) color = '#cbb381'; // sandy edge
      else color = '#3a5036'; // rich
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const tex = new CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}
export function sandTexture(size=512) { /* similar to terrainTexture, yellower, speckled */ }

export function mossTexture(size=512) { /* moss highlight */ }

export function stoneTexture(size=512) { /* grayscale+crack overlay */ }

// ... Air and ore textures are in shaders or with emissive overlays
