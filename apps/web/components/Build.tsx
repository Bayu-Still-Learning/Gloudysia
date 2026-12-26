"use client";
import type { Action } from "@glodysia/shared/world";
import { BUILDINGS, type Building, type BuildingId } from "@glodysia/shared/building";
import { ITEMS, type Inventory, type ItemId } from "@glodysia/shared/survival";

const btn = "mt-2 mr-2 rounded bg-white/20 px-3 py-1 disabled:opacity-40";
const panel = "absolute bottom-24 left-3 z-10 w-72 rounded bg-black/80 p-3 text-sm";
const list = (c: object) => (Object.entries(c) as [ItemId, number][]).map(([i, n]) => `${n} ${ITEMS[i].name}`).join(", ");

export function BuildMenu({ pick }: { pick: (t: BuildingId) => void }) {
  return (
    <section aria-label="Bangun" className={panel}>
      <h2 className="text-lg">Bangun</h2>
      {(Object.keys(BUILDINGS) as BuildingId[]).map((t) => (
        <button key={t} className={btn} onClick={(e) => { e.currentTarget.blur(); pick(t); }}>{BUILDINGS[t].name}: {list(BUILDINGS[t].cost)}</button>
      ))}
    </section>
  );
}

type Props = { b: Building; inv: Inventory; time: number; act: (a: Action) => void; close: () => void };
export function BuildingPanel({ b, inv, time, act, close }: Props) {
  const button = (label: string, fn: () => void, off = false) => (
    <button key={label} className={btn} disabled={off} onClick={(e) => { e.currentTarget.blur(); fn(); }}>{label}</button>
  );
  const items = Object.keys(ITEMS) as ItemId[];
  const wait = b.readyAt === null ? null : Math.max(0, Math.ceil(b.readyAt - time));
  return (
    <section aria-label={BUILDINGS[b.type].name} className={panel}>
      <h2 className="text-lg">{BUILDINGS[b.type].name}</h2>
      {BUILDINGS[b.type].warm > 0 && <p>Menghangatkan saat kamu di dekatnya.</p>}
      {b.type === "storage" && <>
        <p>Isi: {list(b.store) || "kosong"}</p>
        {items.filter((i) => inv[i]).map((i) => button(`Simpan ${ITEMS[i].name}`, () => act({ type: "store", id: b.id, item: i })))}
        {items.filter((i) => b.store[i]).map((i) => button(`Ambil ${ITEMS[i].name}`, () => act({ type: "take", id: b.id, item: i })))}
      </>}
      {b.type === "furnace" && <>
        <p>Kayu yang dipanaskan dengan oksigen terbatas terurai menjadi arang yang kaya karbon (pirolisis).</p>
        {wait === null
          ? button("Buat arang (3 Kayu, 30 detik)", () => act({ type: "smelt", id: b.id }), (inv.wood ?? 0) < 3)
          : button(wait ? `Diproses, ${wait} detik` : "Ambil arang", () => act({ type: "collect", id: b.id }), wait > 0)}
      </>}
      <div>
        {button("Bongkar (bahan kembali separuh)", () => act({ type: "remove", id: b.id }), Object.keys(b.store).length > 0 || b.readyAt !== null)}
        {button("Tutup", close)}
      </div>
    </section>
  );
}
