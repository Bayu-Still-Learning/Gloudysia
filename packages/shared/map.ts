export const riverX = (z: number) => 12 + Math.sin(z / 10) * 4;
export function height(x: number, z: number) {
  const hills = Math.sin(x / 9) * Math.cos(z / 11) * 1.2 * Math.min(1, Math.hypot(x, z) / 15);
  const t = Math.max(0, 1 - Math.abs(x - riverX(z)) / 4);
  return hills * (1 - t) - 1.6 * t;
}
// acak deterministik: semua pemain kelak melihat dunia yang sama
const rand = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
export function scatter(count: number, seed: number) {
  const out: [number, number, number][] = [];
  for (let i = seed; out.length < count; i++) {
    const x = rand(i) * 76 - 38, z = rand(i + 0.5) * 76 - 38;
    if (Math.abs(x - riverX(z)) > 4.5 && Math.hypot(x, z) > 4) out.push([x, height(x, z), z]);
  }
  return out;
}
export const trees = scatter(110, 1);
export const rocks = scatter(35, 900);
export const grass = scatter(1800, 2000);
export const bushes = scatter(30, 5000);
