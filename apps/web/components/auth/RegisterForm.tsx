"use client";
import { useState } from "react";
import PasswordInput from "./PasswordInput";

type Props = {
  onSubmit: (data: { username: string; email: string; password: string; confirm: string }) => Promise<void> | void;
  busy?: boolean;
  error?: string | null;
};

// Register form: username/email/password/confirm + password strength indicator.
export default function RegisterForm({ onSubmit, busy, error }: Props) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const strength = (p: string) => {
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  };
  const label = ["", "Lemah", "Sedang", "Kuat", "Sangat kuat"][strength(password)];
  const color = strength(password) <= 1 ? "bg-red-400" : strength(password) <= 2 ? "bg-amber-400" : strength(password) <= 3 ? "bg-lime-400" : "bg-emerald-400";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (!/^\S+@\S+\.\S+$/.test(email)) { setLocalError("Email tidak valid."); return; }
    if (password.length < 8) { setLocalError("Password minimal 8 karakter."); return; }
    if (password !== confirm) { setLocalError("Konfirmasi password tidak cocok."); return; }
    await onSubmit({ username: username.trim() || email.split("@")[0], email, password, confirm });
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div>
        <h1 className="font-display text-3xl sm:text-4xl text-ivory">BEGIN YOUR JOURNEY.</h1>
        <p className="mt-2 text-sm text-ivory/70">Create your account and start rebuilding your world.</p>
      </div>

      <div>
        <label htmlFor="reg-username" className="block text-sm font-medium text-ivory/90">Username</label>
        <div className={`mt-1.5 flex items-center rounded-lg border bg-black/40 transition-colors ${localError ? "border-red-500/70" : "border-white/10 focus-within:border-gold/60"}`}>
          <svg viewBox="0 0 24 24" className="ml-3 h-5 w-5 shrink-0 text-ivory/40" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" strokeLinecap="round" /></svg>
          <input id="reg-username" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" placeholder="pemainbaru"
            className="w-full bg-transparent px-3 py-3 text-ivory placeholder:text-ivory/30 outline-none" />
        </div>
      </div>

      <div>
        <label htmlFor="reg-email" className="block text-sm font-medium text-ivory/90">Email Address</label>
        <div className="mt-1.5 flex items-center rounded-lg border border-white/10 bg-black/40 transition-colors focus-within:border-gold/60">
          <svg viewBox="0 0 24 24" className="ml-3 h-5 w-5 shrink-0 text-ivory/40" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" strokeLinecap="round" /></svg>
          <input id="reg-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="survivor@email.com"
            className="w-full bg-transparent px-3 py-3 text-ivory placeholder:text-ivory/30 outline-none" />
        </div>
      </div>

      <PasswordInput id="reg-password" label="Password" value={password} onChange={setPassword} error={error || localError} autoComplete="new-password" hint="Minimal 8 karakter dengan huruf besar, angka, dan simbol." />

      {password ? (
        <div className="space-y-1">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10"><div className={`h-full rounded-full ${color}`} style={{ width: `${strength(password) * 25}%` }} /></div>
          <p className="text-xs text-ivory/60">Strength: {label}</p>
        </div>
      ) : null}

      <PasswordInput id="reg-confirm" label="Confirm Password" value={confirm} onChange={setConfirm} error={confirm && confirm !== password ? "Konfirmasi tidak cocok" : undefined} autoComplete="new-password" />

      <button type="submit" disabled={busy}
        className="w-full rounded-xl bg-[#D5AC55] px-5 py-3.5 font-bold tracking-wide text-[#071C17] transition-all duration-300 hover:bg-[#e4be6b] hover:shadow-[0_0_40px_-10px_rgba(213,172,85,0.8)] disabled:cursor-not-allowed disabled:opacity-60">
        {busy ? "Membuat akun…" : "CREATE ACCOUNT"}
      </button>

      <div className="flex items-center gap-3 text-xs text-ivory/50">
        <span className="h-px flex-1 bg-white/10" /> OR CONTINUE WITH <span className="h-px flex-1 bg-white/10" />
      </div>
    </form>
  );
}