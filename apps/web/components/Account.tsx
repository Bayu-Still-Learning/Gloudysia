"use client";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const btn = "rounded bg-white/20 px-4 py-2 disabled:opacity-50";
const field = "rounded bg-white px-3 py-2 text-black";

export default function Account({ token, busy, open }: { token: string; busy: boolean; open: (id: string) => void }) {
  const [email, setEmail] = useState(""), [password, setPassword] = useState(""), [msg, setMsg] = useState("");
  const [worlds, setWorlds] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    if (!token) return setWorlds([]);
    supabase!.from("worlds").select("id,name").order("updated_at", { ascending: false }).then(({ data, error }) => {
      if (error) setMsg(error.message); else setWorlds(data);
    });
  }, [token]);

  const submit = async (signUp: boolean) => {
    const c = { email, password };
    const { data, error } = signUp ? await supabase!.auth.signUp(c) : await supabase!.auth.signInWithPassword(c);
    setMsg(error ? error.message : signUp && !data.session ? "Cek email untuk konfirmasi." : "");
  };

  if (!token) return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <span>Masuk untuk bermain bersama:</span>
      <input className={field} type="email" aria-label="Email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className={field} type="password" aria-label="Kata sandi" placeholder="Kata sandi" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button className={btn} onClick={() => submit(false)}>Masuk</button>
      <button className={btn} onClick={() => submit(true)}>Daftar</button>
      <p role="status">{msg}</p>
    </div>
  );
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      {worlds.map((w) => <button key={w.id} className={btn} disabled={busy} onClick={() => open(w.id)}>Lanjutkan {w.name}</button>)}
      <button className={btn} onClick={() => supabase!.auth.signOut()}>Keluar akun</button>
      <p role="status">{msg}</p>
    </div>
  );
}
