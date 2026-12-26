import { CanvasTexture, Color, PerlinNoise, RepeatWrapping } from 'three';

// Generates a procedural PBR ground/terrain texture
export function terrainTexture(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      // terrain coloring logic
      const nx = x / size, ny = y / size;
      // Perlin noise for height (simplified, you may use simplex-noise lib)
      const elevation = PerlinNoise.noise(nx * 6, ny * 6, 0) * 0.6 + PerlinNoise.noise(nx * 32, ny * 32, 1) * 0.1;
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

// Easily expand to: bump/roughness/displacement maps as needed with variations

export function sandTexture(size=512) { /* similar to terrainTexture, yellower, speckled */ }

export function mossTexture(size=512) { /* moss highlight */ }

export function stoneTexture(size=512) { /* grayscale+crack overlay */ }

// ... Air and ore textures are in shaders or with emissive overlays
