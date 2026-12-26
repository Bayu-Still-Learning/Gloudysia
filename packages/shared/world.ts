import { RECIPES, TECHS } from "@glodysia/game-data/science";
import { BUILDINGS, moveAll, place, type Building, type BuildingId } from "./building";
import { bushes, riverX, rocks, trees } from "./map";
import { change, ITEMS, type Inventory, type ItemId } from "./survival";

export type Drop = { id: number; item: ItemId; x: number; z: number };
export type Shared = { points: number; found: string[]; techs: string[]; stock: Record<string, number>; drops: Drop[]; buildings: Building[]; nextId: number };
export type Me = { inv: Inventory; sample: null | { m: number; v: number } };
export type Action = { type: string; kind?: string; id?: number; item?: ItemId; building?: BuildingId; x?: number; z?: number; rot?: number; value?: number; tech?: string };
export const newShared = (): Shared => ({ points: 0, found: [], techs: [], stock: {}, drops: [], buildings: [], nextId: 0 });

const SOURCES = { pohon: [trees, "wood", "axe"], batu: [rocks, "stone", "pick"], semak: [bushes, "berry", null] } as const;

export function apply(w: Shared, me: Me, at: { x: number; z: number }, time: number, a: Action): { ok: boolean; msg: string } {
  const yes = (msg = "") => ({ ok: true, msg }), no = (msg = "Tidak bisa dilakukan.") => ({ ok: false, msg });
  const near = (x: number, z: number, r = 3.5) => Math.hypot(x - at.x, z - at.z) < r;
  const item = a.item && Object.hasOwn(ITEMS, a.item) ? a.item : null;
  const b = w.buildings.find((b) => b.id === a.id);
  const here = b && near(b.x, b.z, 4) ? b : null;

  switch (a.type) {
    case "gather": {
      const src = SOURCES[a.kind as keyof typeof SOURCES], p = src?.[0][a.id!];
      if (!src || !p || !near(p[0], p[2])) return no("Terlalu jauh.");
      const [, got, tool] = src, key = `${a.kind}:${a.id}`, left = w.stock[key] ?? 5;
      if (!left) return no("Sumber ini sudah habis.");
      const n = tool && me.inv[tool] && change(me.inv, got, 2) ? 2 : change(me.inv, got, 1) ? 1 : 0;
      if (!n) return no("Tas terlalu berat.");
      w.stock[key] = left - 1;
      return yes(`+${n} ${ITEMS[got].name} (sisa ${left - 1})`);
    }
    case "drink": return Math.abs(at.x - riverX(at.z)) < 5 ? yes("Kamu minum. Di dunia nyata, olah dulu air sungai.") : no();
    case "eat": return item && ITEMS[item].food && change(me.inv, item, -1) ? yes() : no();
    case "drop":
      if (!item || !change(me.inv, item, -1)) return no();
      w.drops = [...w.drops, { id: w.nextId++, item, x: at.x, z: at.z + 1 }];
      return yes();
    case "pickup": {
      const d = w.drops.find((d) => d.id === a.id);
      if (!d || !near(d.x, d.z)) return no("Barang sudah tidak ada.");
      if (!change(me.inv, d.item, 1)) return no("Tas terlalu berat.");
      w.drops = w.drops.filter((x) => x !== d);
      return yes(`+1 ${ITEMS[d.item].name}`);
    }
    case "build": {
      const { x, z, rot, building: t } = a;
      if (!t || !Object.hasOwn(BUILDINGS, t) || !Number.isFinite(x) || !Number.isFinite(z) || !Number.isFinite(rot)) return no();
      const clear = Math.abs(x!) < 36 && Math.abs(z!) < 36 && Math.abs(x! - riverX(z!)) > 5 && ![...trees, ...rocks].some(([tx, , tz]) => Math.hypot(tx - x!, tz - z!) < 1.8);
      if (!clear || !near(x!, z!, 4) || !place(me.inv, w.buildings, t, x!, z!, rot!)) return no("Tidak bisa dibangun: periksa bahan atau pindah tempat.");
      w.buildings = [...w.buildings];
      return yes(`${BUILDINGS[t].name} dibangun.`);
    }
    case "remove":
      if (!here || here.readyAt !== null || Object.keys(here.store).length) return no();
      (Object.entries(BUILDINGS[here.type].cost) as [ItemId, number][]).forEach(([i, n]) => change(me.inv, i, Math.floor(n / 2)));
      w.buildings = w.buildings.filter((x) => x !== here);
      return yes();
    case "store": case "take":
      if (here?.type !== "storage" || !item) return no();
      if (a.type === "store") moveAll(me.inv, here.store, item, false); else moveAll(here.store, me.inv, item);
      return yes();
    case "smelt":
      if (here?.type !== "furnace" || here.readyAt !== null || !change(me.inv, "wood", -3)) return no();
      here.readyAt = time + 30;
      return yes();
    case "collect":
      if (here?.type !== "furnace" || here.readyAt === null || time < here.readyAt || !change(me.inv, "charcoal", 1)) return no();
      here.readyAt = null;
      return yes();
    case "sample": {
      if ((item !== "wood" && item !== "stone") || !change(me.inv, item, -1)) return no("Bahan sampel kurang.");
      const v = 1 + Math.floor(Math.random() * 4);
      me.sample = { v, m: v * (item === "wood" ? 0.6 : 2.7) };
      return yes();
    }
    case "answer": {
      if (!me.sample) return no();
      const rho = me.sample.m / (me.sample.v / 1000);
      if (!(Math.abs(a.value! - rho) <= rho * 0.01)) return no("Belum tepat. Ubah liter ke m³, lalu bagi massa dengan volume.");
      const key = `rho-${rho.toFixed(0)}`, fresh = !w.found.includes(key);
      if (fresh) { w.found.push(key); w.points += 2; }
      me.sample = null;
      return yes(fresh ? `Benar: ${rho.toFixed(0)} kg/m³. +2 poin riset.` : "Benar, tetapi material ini sudah tercatat.");
    }
    case "research": {
      const t = TECHS.find((t) => t.id === a.tech);
      if (!t || w.techs.includes(t.id) || w.points < t.cost || !t.needs.every((n) => w.techs.includes(n))) return no();
      w.points -= t.cost; w.techs.push(t.id);
      return yes(`${t.name} terbuka.`);
    }
    case "craft": {
      const r = RECIPES.find((r) => r.item === a.item);
      if (!r || !w.techs.includes(r.tech) || me.inv[r.item]) return no();
      const needs = Object.entries(r.needs) as [ItemId, number][];
      if (needs.some(([i, n]) => (me.inv[i] ?? 0) < n)) return no("Bahan kurang.");
      needs.forEach(([i, n]) => change(me.inv, i, -n)); change(me.inv, r.item, 1);
      return yes(`${ITEMS[r.item].name} dibuat.`);
    }
    default: return no();
  }
}
