import { change, type Inventory, type ItemId } from "./survival";

export const BUILDINGS = {
  campfire: { name: "Api unggun", cost: { wood: 4, stone: 2 }, size: [1, 0.4, 1], color: "#d9702b", warm: 4 },
  shelter: { name: "Pondok kayu", cost: { wood: 10 }, size: [2.4, 1.8, 2], color: "#8a5a33", warm: 4 },
  storage: { name: "Peti simpan", cost: { wood: 6 }, size: [1.2, 0.8, 0.8], color: "#b98b4e", warm: 0 },
  furnace: { name: "Tungku batu", cost: { stone: 10 }, size: [1.3, 1.5, 1.3], color: "#77736b", warm: 2 },
} as const;
export type BuildingId = keyof typeof BUILDINGS;
export type Building = { id: number; type: BuildingId; x: number; z: number; rot: number; store: Inventory; readyAt: number | null };

export function place(inv: Inventory, list: Building[], type: BuildingId, x: number, z: number, rot: number) {
  const cost = Object.entries(BUILDINGS[type].cost) as [ItemId, number][];
  if (cost.some(([i, n]) => (inv[i] ?? 0) < n) || list.some((b) => Math.hypot(b.x - x, b.z - z) < 2.5)) return false;
  cost.forEach(([i, n]) => change(inv, i, -n));
  list.push({ id: list.reduce((m, b) => Math.max(m, b.id + 1), 0), type, x, z, rot, store: {}, readyAt: null });
  return true;
}
/** pindahkan sebanyak yang muat */
export function moveAll(from: Inventory, to: Inventory, item: ItemId, limit = true) {
  while (from[item]) {
    if (limit) { if (!change(to, item, 1)) return; } else to[item] = (to[item] ?? 0) + 1;
    change(from, item, -1);
  }
}
