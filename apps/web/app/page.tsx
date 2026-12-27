"use client";
import { Client, type Room } from "colyseus.js";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ROOM_NAME, SERVER_PORT } from "@glodysia/shared";
import { supabase } from "../lib/supabase";

const Game = dynamic(() => import("../components/Game"), { ssr: false });
const server = process.env.NEXT_PUBLIC_SERVER_URL ?? `http://localhost:${SERVER_PORT}`;
const btn = "rounded-xl border border-gold/40 bg-gold/10 px-5 py-2.5 font-semibold text-ivory transition-colors hover:border-gold/70 hover:bg-gold/20 disabled:opacity-50";

export default function Home() {
  const router = useRouter();
  const [session, setSession] = useState<{ room: Room | null } | null>(null);
  const [code, setCode] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState("");

  const [token, setToken] = useState("");
  useEffect(() => {
    const { data } = supabase?.auth.onAuthStateChange((_, s) => setToken(s?.access_token ?? "")) ?? {};
    return () => data?.subscription?.unsubscribe?.();
  }, []);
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
    <main className="relative flex min-h-dvh flex-col justify-end overflow-hidden bg-gradient-to-t from-[#071C17] via-[#102E23] to-[#1C3B2C] p-6 text-[#F1EAD9] sm:p-12">
      {/* Background sederhana (tanpa 3D) agar halaman utama tetap ringan; auth halaman punya 3D cinematic. */}
      <div className="pointer-events-none absolute inset-0 opacity-60">
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_75%_30%,rgba(213,172,85,0.12),transparent_70%)]" />
      </div>
      <div className="relative z-10 mx-auto w-full max-w-3xl pb-16">
        <header className="mb-8">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-xl border border-gold/40 bg-gold/10 font-display text-2xl text-gold">G</span>
            <div>
              <h1 className="font-display text-4xl sm:text-5xl tracking-wide">GLODYSIA</h1>
              <p className="mt-1 text-xs uppercase tracking-[0.32em] text-gold/80">World of Survival · Explore. Survive. Rebuild.</p>
            </div>
          </div>
          <p className="mt-4 max-w-xl text-base text-ivory/70">From nothing, we rebuild everything.</p>
        </header>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <button className={btn} onClick={() => setSession({ room: null })}>Main sendiri</button>
          <button className={btn} disabled={busy || locked} onClick={() => connect(false)}>Buat dunia</button>
          <div className="flex flex-1 items-center gap-2">
            <input className="flex-1 rounded-xl border border-white/15 bg-black/30 px-4 py-2.5 text-ivory placeholder:text-ivory/40 outline-none focus:border-gold/60" aria-label="Kode dunia" placeholder="Kode dunia" value={code} onChange={(e) => setCode(e.target.value)} />
            <button className={btn} disabled={busy || locked || !code.trim()} onClick={() => connect(true)}>Gabung</button>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button className="text-sm text-gold/90 hover:underline" onClick={() => router.push("/auth")}>Masuk / Daftar</button>
        </div>

        <p role="alert" className="mt-4 min-h-6 text-sm text-red-300">{error}</p>
      </div>
    </main>
  );
}
