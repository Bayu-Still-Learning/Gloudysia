"use client";
import { Client, type Room } from "colyseus.js";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { ROOM_NAME, SERVER_PORT } from "@glodysia/shared";
import Account from "../components/Account";
import { supabase } from "../lib/supabase";

const Game = dynamic(() => import("../components/Game"), { ssr: false });
const server = process.env.NEXT_PUBLIC_SERVER_URL ?? `http://localhost:${SERVER_PORT}`;
const btn = "rounded bg-[#e6b450] px-5 py-2 font-semibold text-black disabled:opacity-50";

export default function Home() {
  const [session, setSession] = useState<{ room: Room | null } | null>(null);
  const [code, setCode] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState("");

  const [token, setToken] = useState("");
  useEffect(() => supabase?.auth.onAuthStateChange((_, s) => setToken(s?.access_token ?? "")).data.subscription.unsubscribe, []);
  const locked = !!supabase && !token;

  const connect = async (join: boolean, worldId?: string) => {
    setBusy(true); setError("");
    try {
      const client = new Client(server);
      const fresh = (await supabase?.auth.getSession())?.data.session?.access_token;
      const options = { token: fresh, worldId };
      setSession({ room: join ? await client.joinById(code.trim(), options) : await client.create(ROOM_NAME, options) });
    } catch {
      setError(join ? "Gagal bergabung: periksa kode, server, atau dunia sudah penuh." : "Server tidak tersambung.");
    }
    setBusy(false);
  };

  if (session) return <main className="h-dvh"><Game room={session.room} /></main>;
  return (
    <main className="flex min-h-dvh flex-col justify-end bg-gradient-to-t from-[#0d1a14] to-[#3c6450] p-8 text-[#eef3e6]">
      <h1 className="font-serif text-6xl tracking-wide">GLODYSIA</h1>
      <p className="mt-2 text-lg">From nothing, we rebuild everything.</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button className={btn} onClick={() => setSession({ room: null })}>Main sendiri</button>
        <button className={btn} disabled={busy || locked} onClick={() => connect(false)}>Buat dunia</button>
        <input className="rounded bg-white px-3 py-2 text-black" aria-label="Kode dunia" placeholder="Kode dunia" value={code} onChange={(e) => setCode(e.target.value)} />
        <button className={btn} disabled={busy || locked || !code.trim()} onClick={() => connect(true)}>Gabung</button>
      </div>
      {supabase && <Account token={token} busy={busy} open={(id) => connect(false, id)} />}
      <p role="alert" className="mt-3 h-6">{error}</p>
    </main>
  );
}
