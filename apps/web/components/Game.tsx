"use client";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { Physics } from "@react-three/rapier";
import { memo, useCallback, useEffect, useReducer, useRef, useState } from "react";
import { CAPACITY, freshStats, ITEMS, tick, weight, type Inventory, type ItemId } from "@glodysia/shared/survival";
import Player, { type Activity, type Drop } from "../game/player/Player";
import Science, { type Progress } from "./Science";
import { BUILDINGS, type Building, type BuildingId } from "@glodysia/shared/building";
import { BuildMenu, BuildingPanel } from "./Build";
import { Buildings, Ghost, spot } from "../game/building/Buildings";
import { Client, type Room } from "colyseus.js";
import Others from "../game/multiplayer/Others";
import { apply, type Action } from "@glodysia/shared/world";
import { WORLD_RADIUS } from "@glodysia/shared/map";
import { sounds, startSound } from "../lib/sound";
import World from "../game/world/World";

const Land = memo((props: { wetness: number }) => <World {...props} />);
const SAVE = "glodysia-save-v1";
const server = process.env.NEXT_PUBLIC_SERVER_URL ?? "http://localhost:2567";
const labels = { health: "Kesehatan", hunger: "Kenyang", thirst: "Hidrasi", stamina: "Stamina" } as const;

export default function Game({ room }: { room: Room | null }) {
  const [count, setCount] = useState(1), [lost, setLost] = useState(false);
  const [initial] = useState(() => {
    const fresh = { stats: freshStats(), inv: {} as Inventory, points: 0, found: [] as string[], techs: [] as string[], log: [] as string[], sample: null as Progress["sample"], stock: {} as Record<string, number>, drops: [] as Drop[], time: 0, nextId: 0, buildings: [] as Building[] };
    if (room) return fresh;
    try { return { ...fresh, ...JSON.parse(localStorage.getItem(SAVE) ?? "{}") } as typeof fresh; } catch { return fresh; }
  });
  const game = useRef(initial);
  const activity = useRef<Activity>({ running: false, wet: false, canRun: true, x: 0, y: 1, z: 0, face: 0 });
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const [near, setNear] = useState(""), [note, setNote] = useState(""), [open, setOpen] = useState(false), [journal, setJournal] = useState(false);
  const [menu, setMenu] = useState(false), [ghost, setGhost] = useState<BuildingId | null>(null);
  const [wetness, setWetness] = useState(0);
  // Kabarahan global dari cuaca (disimulasikan bergerak lembut; rata-rata base 0.15 saat siang, naik saat hujan).
  useEffect(() => {
    const t = setInterval(() => {
      // Hujan fluktuatif: 0.35..0.85, siang kering 0.05
      const base = game.current.time % 900 > 700 ? 0.8 : 0.1;
      const target = (game.current.time % 60) < 15 ? 0.85 : base;
      setWetness((w) => w + (target - w) * 0.05);
    }, 3000);
    return () => clearInterval(t);
  }, []);
  const [rot, setRot] = useState(0),
    [volume, setVolume] = useState(0.5), [high, setHigh] = useState(true), [selected, setSelected] = useState<number | null>(null);
  const night = game.current.time % 600 > 360; // siang 6 menit, malam 4 menit

  useEffect(() => {
    let last = performance.now();
    const timer = setInterval(() => {
      const g = game.current, a = activity.current, now = performance.now();
      const dt = Math.min(1, (now - last) / 1000);
      last = now;
      g.time += dt; // di multiplayer dikoreksi oleh server
      tick(g.stats, dt, a.running, a.wet, g.time % 600 > 360, Math.max(0, ...g.buildings.filter((h) => Math.hypot(h.x - a.x, h.z - a.z) < 4).map((h) => BUILDINGS[h.type].warm)));
      if (g.stats.health <= 0) { g.stats = freshStats(); setNote("Kamu pingsan dan pulih kembali."); }
      // perlu 20 stamina sebelum bisa lari lagi
      a.canRun = a.canRun ? g.stats.stamina > 0 : g.stats.stamina > 20;
      if (!room) try { localStorage.setItem(SAVE, JSON.stringify(g)); } catch {}
      redraw();
    }, 250);
    const tab = (e: KeyboardEvent) => { if (e.code === "Tab") { e.preventDefault(); setOpen((o) => !o); } };
    const keys = (e: KeyboardEvent) => {
      if (!(e.target as HTMLElement).matches("input, select") && (e.code === "KeyJ" || e.code === "KeyC")) setJournal((o) => !o);
    };
    addEventListener("keydown", keys);
    addEventListener("keydown", tab);
    return () => { clearInterval(timer); removeEventListener("keydown", tab); removeEventListener("keydown", keys); };
  }, [room]);

  const [live, setLive] = useState(room);
  useEffect(() => {
    if (!live) return;
    let active = true;
    const timer = setInterval(() => {
      const a = activity.current;
      if (live.connection.isOpen) live.send("pose", { x: a.x, y: a.y, z: a.z, face: a.face, state: a.state });
    }, 100);
    live.onLeave(async () => {
      if (!active) return;
      setLost(true);
      for (let i = 0; i < 5 && active; i++) {
        await new Promise((r) => setTimeout(r, 3000));
        try {
          const next = await new Client(server).reconnect(live.reconnectionToken);
          setLive(next); setLost(false); return;
        } catch { /* coba lagi */ }
      }
    });
    return () => { active = false; clearInterval(timer); };
  }, [live]);

  const liveRef = useRef(live);
  liveRef.current = live;
  const done = useCallback((r: { ok: boolean; msg: string; action: Action }) => {
    const s = game.current.stats, a = r.action;
    if (r.ok && a.type === "drink") s.thirst = Math.min(100, s.thirst + 25);
    if (r.ok && a.type === "eat") s.hunger = Math.min(100, s.hunger + ITEMS[a.item!].food);
    if (r.ok && a.type === "build") setGhost(null);
    if (r.ok && a.type === "remove") setSelected(null);
    if (r.ok) (a.kind === "pohon" ? sounds.pohon : a.kind === "batu" ? sounds.batu : sounds.other)();
    setNote(r.msg);
    redraw();
  }, []);
  const act = useCallback((a: Action) => {
    if (liveRef.current) liveRef.current.send("act", a);
    else done({ ...apply(game.current, game.current, activity.current, game.current.time, a), action: a });
  }, [done]);
  useEffect(() => {
    if (!live) return;
    const offs = [
      live.onMessage("me", (m) => { Object.assign(game.current, m); redraw(); }),
      live.onMessage("shared", (m) => { Object.assign(game.current, m); redraw(); }),
      live.onMessage("result", done),
    ];
    live.send("hello");
    return () => offs.forEach((off) => off());
  }, [live, done]);

  useEffect(() => {
    const start = () => startSound(volume);
    start();
    addEventListener("keydown", start); addEventListener("pointerdown", start);
    let x = 0, z = 0;
    const steps = setInterval(() => {
      const a = activity.current;
      if (Math.hypot(a.x - x, a.z - z) > 0.5) sounds.step();
      x = a.x; z = a.z;
    }, 320);
    return () => { clearInterval(steps); removeEventListener("keydown", start); removeEventListener("pointerdown", start); };
  }, [volume]);

  const onNear = useCallback((s: string) => { setNear(s); setNote(""); setSelected(null); }, []);
  const onUse = useCallback((key: string) => {
    const [kind, id] = key.split(":");
    if (kind === "bangunan") setSelected(Number(id));
    else act(kind === "sungai" ? { type: "drink" } : kind === "jatuh" ? { type: "pickup", id: Number(id) } : { type: "gather", kind, id: Number(id) });
  }, [act]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).matches("input, select") || e.repeat) return;
      if (e.code === "KeyB") { setMenu((m) => !m); setGhost(null); }
      if (e.code === "Escape") { setMenu(false); setGhost(null); setSelected(null); }
      if (e.code === "KeyR") setRot((r) => r + Math.PI / 4);
      if (e.code === "Enter" && ghost) {
        e.preventDefault();
        const s = spot(activity.current);
        act({ type: "build", building: ghost, x: s.x, z: s.z, rot });
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [ghost, rot, act]);

  const current = game.current.buildings.find((b) => b.id === selected);
  const { stats, inv, drops } = game.current;
  const sky = night ? "#1d2b45" : "#a9cfd0";

  return (
    <div className="relative h-full select-none text-white">
      <Canvas shadows dpr={high ? [1, 2] : 0.75} camera={{ fov: 60, near: 0.1, far: 1000 }} gl={{ toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}>
        <color attach="background" args={[sky]} />
        <fogExp2 args={[sky, 0.0028]} />
        <hemisphereLight args={["#fff3d6", "#33452a", night ? 0.5 : 1.6]} />
        <directionalLight castShadow={high} position={[60, 80, 40]} intensity={night ? 0.4 : 2} shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-WORLD_RADIUS} shadow-camera-right={WORLD_RADIUS} shadow-camera-top={WORLD_RADIUS} shadow-camera-bottom={-WORLD_RADIUS}
          shadow-bias={-0.0005} shadow-normalBias={0.02} />
        <Physics><Land wetness={wetness} /><Player onNear={onNear} onUse={onUse} activity={activity} drops={drops} buildings={game.current.buildings} /><Buildings list={game.current.buildings} />{ghost && <Ghost type={ghost} rot={rot} activity={activity} />}</Physics>
        {live && <Others room={live} onCount={setCount} />}
      </Canvas>
      <div className="absolute left-3 top-3 w-52 rounded bg-black/60 p-3 text-sm">
        {(Object.keys(labels) as (keyof typeof labels)[]).map((k) => (
          <label key={k} className="block">{labels[k]} {Math.round(stats[k])}<meter className="h-2 w-full" max={100} value={stats[k]} /></label>
        ))}
        <p>Suhu {stats.temp.toFixed(1)} °C, {night ? "malam" : "siang"}</p>
        <p className="mt-1 opacity-80">WASD, Shift, Space, E, Tab, J, B</p>
        <button className="mt-2 rounded bg-white/20 px-3 py-1" onClick={(e) => { e.currentTarget.blur(); setOpen((o) => !o); }}>Tas</button>
        <button className="ml-2 mt-2 rounded bg-white/20 px-3 py-1" onClick={(e) => { e.currentTarget.blur(); setJournal((o) => !o); }}>Jurnal</button>
        <label className="mt-2 block">Volume<input className="w-full" type="range" min={0} max={1} step={0.1} value={volume} onChange={(e) => setVolume(Number(e.target.value))} onPointerUp={(e) => e.currentTarget.blur()} /></label>
        <label className="block"><input type="checkbox" checked={high} onChange={(e) => { setHigh(e.target.checked); e.target.blur(); }} /> Grafis tinggi</label>
      </div>
      {open && (
        <section aria-label="Inventory" className="absolute right-3 top-3 w-72 rounded bg-black/75 p-3 text-sm">
          <h2 className="text-lg">Tas {weight(inv).toFixed(1)} / {CAPACITY} kg</h2>
          {!Object.keys(inv).length && <p>Masih kosong. Dekati pohon, batu, atau semak lalu tekan E.</p>}
          {(Object.keys(inv) as ItemId[]).map((id) => (
            <div key={id} className="mt-2 flex items-center gap-2">
              <span className="flex-1">{ITEMS[id].name} × {inv[id]}</span>
              {ITEMS[id].food > 0 && <button className="rounded bg-white/20 px-2" onClick={(e) => { e.currentTarget.blur(); act({ type: "eat", item: id }); }}>Makan</button>}
              <button className="rounded bg-white/20 px-2" onClick={(e) => { e.currentTarget.blur(); act({ type: "drop", item: id }); }}>Jatuhkan</button>
            </div>
          ))}
        </section>
      )}
      {live && <p className="absolute left-1/2 top-3 -translate-x-1/2 select-text rounded bg-black/70 px-4 py-2 text-sm">{lost ? "Koneksi terputus, mencoba menyambung lagi…" : `Kode dunia: ${live.roomId} · ${count}/4 pemain`}</p>}
      {menu && <BuildMenu pick={(t) => { setGhost(t); setMenu(false); setNote("Enter pasang, R putar, Esc batal."); }} />}
      {current && <BuildingPanel b={current} inv={game.current.inv} time={game.current.time} act={act} close={() => setSelected(null)} />}
      {journal && <Science game={game.current} redraw={redraw} act={act} msg={note} />}
      {(near || note) && <p role="status" className="absolute inset-x-0 bottom-8 mx-auto w-fit max-w-[90%] rounded bg-black/70 px-4 py-2">{note || `Tekan E: ${near.startsWith("bangunan") ? "buka bangunan" : near.startsWith("jatuh") ? "ambil barang" : near.startsWith("sungai") ? "minum" : "kumpulkan dari " + near.split(":")[0]}`}</p>}
    </div>
  );
}
