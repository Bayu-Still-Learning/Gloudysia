export const ITEMS = {
  wood: { name: "Kayu", weight: 2, food: 0 },
  stone: { name: "Batu", weight: 3, food: 0 },
  berry: { name: "Buah liar", weight: 0.2, food: 12 },
  charcoal: { name: "Arang", weight: 0.5, food: 0 },
  axe: { name: "Kapak batu", weight: 2.5, food: 0 },
  pick: { name: "Beliung batu", weight: 3.5, food: 0 },
} as const;
export type ItemId = keyof typeof ITEMS;
export type Inventory = Partial<Record<ItemId, number>>;
export const CAPACITY = 40;
export const weight = (inv: Inventory) =>
  (Object.keys(inv) as ItemId[]).reduce((w, id) => w + ITEMS[id].weight * inv[id]!, 0);

/** false jika melebihi kapasitas atau stok tidak cukup */
export function change(inv: Inventory, id: ItemId, n: number) {
  const next = (inv[id] ?? 0) + n;
  if (next < 0 || (n > 0 && weight(inv) + ITEMS[id].weight * n > CAPACITY + 1e-9)) return false;
  if (next) inv[id] = next; else delete inv[id];
  return true;
}

export const freshStats = () => ({ health: 100, hunger: 100, thirst: 100, stamina: 100, temp: 37 });
export type Stats = ReturnType<typeof freshStats>;
const clamp = (v: number) => Math.min(100, Math.max(0, v));
export function tick(s: Stats, dt: number, running: boolean, wet: boolean, night: boolean, warmth = 0) {
  s.hunger = clamp(s.hunger - dt * 0.12);
  s.thirst = clamp(s.thirst - dt * (running ? 0.35 : 0.18));
  s.stamina = clamp(s.stamina + dt * (running ? -9 : 7));
  const goal = Math.min(37, 37 - (night ? 2.5 : 0) - (wet ? 1.5 : 0) + warmth);
  s.temp += (goal - s.temp) * Math.min(1, dt * 0.03);
  const harm = !s.hunger || !s.thirst || s.temp < 35;
  s.health = clamp(s.health + dt * (harm ? -1 : 0.5));
}
