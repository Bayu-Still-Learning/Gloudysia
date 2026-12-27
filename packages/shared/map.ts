// World konstanta (deterministik: semua pemain melihat dunia sama)
export const WORLD_RADIUS = 120; // radius peta bermain (unit)
export const WORLD_SIZE = WORLD_RADIUS * 2; // sisi peta
export const riverX = (z: number) => 12 + Math.sin(z / 10) * 4;

// Multi-layer noise terima deterministik (sin-based) untuk elevasi & bioma
function hash(n: number) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function valueNoise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi + yi * 57), b = hash(xi + 1 + yi * 57), c = hash(xi + (yi + 1) * 57), d = hash(xi + 1 + (yi + 1) * 57);
  return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
}
function fbm(x: number, y: number, oct = 4) {
  let amp = 0.5, freq = 1, sum = 0, norm = 0;
  for (let o = 0; o < oct; o++) { sum += amp * valueNoise(x * freq, y * freq); norm += amp; amp *= 0.5; freq *= 2; }
  return sum / norm;
}

// Elevasi: kontur bukit natural + lembah sungai + sedikit tektonik.
export function height(x: number, z: number) {
  const dx = x, dz = z;
  const base = fbm(dx / 45, dz / 45, 5) * 26;                       // lapisan besar: gunung/dataran
  const detail = fbm(dx / 9, dz / 9, 3) * 3.2;                       // detail halus
  const ridge = Math.pow(Math.abs(fbm(dx / 30 + 4, dz / 30 - 3, 3) - 0.5), 2) * 26; // punggungan
  // sungai: lembah linear mengikuti riverX(z)
  const d = Math.abs(dx - riverX(dz));
  const valley = Math.exp(-Math.pow(d / 5, 2)) * -7;
  // pegunungan di tepi utara/selatan agar ada dataran tinggi
  const edge = Math.min(0, Math.abs(dx) / WORLD_RADIUS, Math.abs(dz) / WORLD_RADIUS) * 14;
  return base + detail + ridge + valley + edge;
}

// Bioma berdasarkan elevasi & kemiringan aproksimasi (nilai tetap deterministik)
export type BiomaId = "forest" | "grass" | "river" | "rock" | "peak" | "wetland";
export function bioma(x: number, z: number): BiomaId {
  const h = height(x, z);
  const d = Math.abs(x - riverX(z));
  const slope = Math.abs(height(x + 1, z) - height(x - 1, z)) + Math.abs(height(x, z + 1) - height(x, z - 1));
  if (d < 4.5 && h < 1.2) return "river";
  if (h > 14) return "peak";
  if (h > 6) return "rock";
  if (h < -1.5 && d < 9) return "wetland";
  if (slope > 2.6) return "rock";
  return "forest";
}

// acak deterministik: semua pemain kelak melihat dunia yang sama
export function scatter(count: number, seed: number, spread = WORLD_RADIUS * 0.92) {
  const out: [number, number, number][] = [];
  for (let i = seed; out.length < count; i++) {
    const x = (hash(i) * 2 - 1) * spread, z = (hash(i + 0.5) * 2 - 1) * spread;
    if (Math.abs(x - riverX(z)) > 4.5 && Math.hypot(x, z) > 8) out.push([x, height(x, z), z]);
  }
  return out;
}

export function getTerrainHeight(x: number, z: number) {
  return height(x, z);
}
export const trees = scatter(320, 1, WORLD_RADIUS * 0.95);
export const rocks = scatter(160, 900, WORLD_RADIUS * 0.95);
export const grass = scatter(5200, 2000, WORLD_RADIUS * 0.98);
export const bushes = scatter(120, 5000, WORLD_RADIUS * 0.95);
// pohon jenis 2 (pinus) ditambahkan di World.tsx untuk variasi siluet
export const pines = scatter(140, 9000, WORLD_RADIUS * 0.95);
