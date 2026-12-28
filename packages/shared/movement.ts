export type Pose = { x: number; y: number; z: number; face: number; state?: string };
/** tolak data rusak, keluar dunia, atau berpindah lebih cepat dari lari */
export function accept(prev: Pose, next: Pose, seconds: number) {
  const n = [next?.x, next?.y, next?.z, next?.face];
  if (!n.every((v) => typeof v === "number" && Number.isFinite(v))) return false;
  if (Math.abs(next.x) > 40 || Math.abs(next.z) > 40 || next.y < -5 || next.y > 20) return false;
  return Math.hypot(next.x - prev.x, next.z - prev.z) <= 10 * Math.min(seconds, 2) + 0.5;
}
