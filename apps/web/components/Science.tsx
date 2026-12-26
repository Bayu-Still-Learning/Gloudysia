"use client";
import type { Action } from "@glodysia/shared/world";
import { useState } from "react";
import { calculate, FORMULAS, RECIPES, TECHS } from "@glodysia/game-data/science";
import { ITEMS, type Inventory, type ItemId } from "@glodysia/shared/survival";

export type Progress = { inv: Inventory; points: number; found: string[]; techs: string[]; log: string[]; sample: null | { m: number; v: number } };
const btn = "rounded bg-white/20 px-3 py-1 disabled:opacity-40";
const field = "rounded bg-white px-2 py-1 text-black";

export default function Science({ game, redraw, act, msg }: { game: Progress; redraw: () => void; act: (a: Action) => void; msg: string }) {
  const [query, setQuery] = useState(""), [id, setId] = useState("density");
  const [raw, setRaw] = useState<string[]>([]), [factors, setFactors] = useState<number[]>([]);
  const [out, setOut] = useState<string[]>([]), [answer, setAnswer] = useState("");
  const def = FORMULAS.find((f) => f.id === id)!;

  const run = () => {
    try {
      const r = calculate(def, raw, factors);
      setOut(r.steps);
      game.log = [`${def.name}: ${r.steps.at(-1)}`, ...game.log].slice(0, 5);
      redraw();
    } catch (e) { setOut([(e as Error).message]); }
  };
  return (
    <section aria-label="Science Journal" className="absolute inset-4 z-10 overflow-auto rounded bg-[#10201a]/95 p-4 text-sm">
      <h2 className="text-xl">Science Journal — {game.points} poin riset</h2>
      <div className="mt-3 grid gap-6 md:grid-cols-3">
        <div>
          <input className={field} placeholder="Cari rumus" aria-label="Cari rumus" value={query} onChange={(e) => setQuery(e.target.value)} />
          {FORMULAS.filter((f) => `${f.name} ${f.category}`.toLowerCase().includes(query.toLowerCase())).map((f) => (
            <button key={f.id} className={`mt-1 block text-left ${f.id === id ? "font-bold underline" : ""}`} onClick={() => { setId(f.id); setRaw([]); setFactors([]); setOut([]); }}>{f.name} ({f.category})</button>
          ))}
        </div>
        <div>
          <h3 className="text-lg">{def.formula}</h3>
          <p>{def.explain}</p><p>Batasan: {def.limits}</p><p>Penerapan: {def.use}</p>
          <p className="opacity-70">Rujukan: {def.ref} (perlu ditinjau)</p>
          {[...def.inputs, def.out].map(([s, n, u]) => <p key={s}>{s}: {n}, satuan {u}</p>)}
          {def.inputs.map(([s, , u, , alt], i) => (
            <div key={id + s} className="mt-2 flex gap-2">
              <input className={`${field} w-28`} inputMode="decimal" aria-label={s} placeholder={s} value={raw[i] ?? ""} onChange={(e) => { const n = [...raw]; n[i] = e.target.value; setRaw(n); }} />
              {alt ? (
                <select className={field} aria-label={`Satuan ${s}`} value={factors[i] ?? 1} onChange={(e) => { const n = [...factors]; n[i] = Number(e.target.value); setFactors(n); }}>
                  <option value={1}>{u}</option><option value={alt[1]}>{alt[0]}</option>
                </select>
              ) : <span>{u}</span>}
            </div>
          ))}
          <button className={`${btn} mt-2`} onClick={run}>Hitung</button>
          {out.map((l) => <p key={l} role="status">{l}</p>)}
          {game.log.length > 0 && <><h4 className="mt-3 font-bold">Perhitungan terakhir</h4>{game.log.map((l, i) => <p key={i}>{l}</p>)}</>}
        </div>
        <div>
          <h3 className="text-lg">Eksperimen massa jenis</h3>
          {game.sample ? (
            <>
              <p>Massa {game.sample.m.toFixed(2)} kg, volume {game.sample.v} L. Berapa kg/m³?</p>
              <input className={`${field} w-28`} inputMode="decimal" aria-label="Jawaban kg/m³" value={answer} onChange={(e) => setAnswer(e.target.value)} />
              <button className={`${btn} ml-2`} onClick={() => act({ type: "answer", value: Number(answer.replace(",", ".")) })}>Periksa</button>
            </>
          ) : (["wood", "stone"] as const).map((i) => <button key={i} className={`${btn} mr-2`} onClick={() => act({ type: "sample", item: i })}>Uji {ITEMS[i].name}</button>)}
          <p role="status">{msg}</p>
          <h3 className="mt-4 text-lg">Teknologi</h3>
          {TECHS.map((t) => {
            const done = game.techs.includes(t.id), ready = t.needs.every((n) => game.techs.includes(n));
            return (
              <div key={t.id} className="mt-2">
                <p>{t.name}: {done ? "terbuka" : ready ? `biaya ${t.cost} poin` : `perlu ${TECHS.find((x) => x.id === t.needs[0])!.name}`}. {t.why}</p>
                {!done && <button className={btn} disabled={!ready || game.points < t.cost} onClick={() => act({ type: "research", tech: t.id })}>Teliti</button>}
              </div>
            );
          })}
          <h3 className="mt-4 text-lg">Crafting</h3>
          {RECIPES.map((r) => {
            const needs = Object.entries(r.needs) as [ItemId, number][];
            const can = game.techs.includes(r.tech) && !game.inv[r.item] && needs.every(([i, n]) => (game.inv[i] ?? 0) >= n);
            return (
              <div key={r.item} className="mt-2">
                <p>{ITEMS[r.item].name}: {needs.map(([i, n]) => `${n} ${ITEMS[i].name}`).join(", ")}. {r.effect}.</p>
                <button className={btn} disabled={!can} onClick={() => act({ type: "craft", item: r.item })}>Buat</button>
              </div>
            );
          })}
        </div>
      </div>
      <p className="mt-3">Tekan J untuk menutup.</p>
    </section>
  );
}
