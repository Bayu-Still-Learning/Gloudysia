"use client";
import { useState } from "react";
import PasswordInput from "./PasswordInput";

type Props = {
  onSubmit: (data: { email: string; password: string }) => Promise<void> | void;
  busy?: boolean;
  error?: string | null;
  onSwitchToRegister?: () => void;
};

// Login form: email/password, validation sederhana, remember me, forgot password.
export default function LoginForm({ onSubmit, busy, error, onSwitchToRegister }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [localError, setLocalError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (!/^\S+@\S+\.\S+$/.test(email)) { setLocalError("Email tidak valid."); return; }
    if (password.length < 6) { setLocalError("Password minimal 6 karakter."); return; }
    await onSubmit({ email, password });
  };

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div>
        <h1 className="font-display text-3xl sm:text-4xl text-ivory">WELCOME BACK, SURVIVOR.</h1>
        <p className="mt-2 text-sm text-ivory/70">Your journey is waiting. Return to the world of Glodysia.</p>
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-sm font-medium text-ivory/90">Email Address</label>
          <div className={`mt-1.5 flex items-center rounded-lg border bg-black/40 transition-colors ${error ? "border-red-500/70" : "border-white/10 focus-within:border-gold/60"}`}>
            <svg viewBox="0 0 24 24" className="ml-3 h-5 w-5 shrink-0 text-ivory/40" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" strokeLinecap="round" /></svg>
            <input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="survivor@email.com"
              className="w-full bg-transparent px-3 py-3 text-ivory placeholder:text-ivory/30 outline-none" />
          </div>
        </div>

        <PasswordInput id="login-password" label="Password" value={password} onChange={setPassword} error={error || localError} autoComplete="current-password" />

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-ivory/70">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-[#D5AC55]" />
            Remember Me
          </label>
          <a href="#" className="text-gold/90 hover:underline">Forgot Password?</a>
        </div>
      </div>

      <button type="submit" disabled={busy}
        className="relative w-full overflow-hidden rounded-xl bg-[#D5AC55] px-5 py-3.5 font-bold tracking-wide text-[#071C17] transition-all duration-300 hover:bg-[#e4be6b] hover:shadow-[0_0_40px_-10px_rgba(213,172,85,0.8)] disabled:cursor-not-allowed disabled:opacity-60">
        {busy ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" opacity="0.25" /><path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="4" fill="none" /></svg>
            Memeriksa…
          </span>
        ) : "SIGN IN"}
      </button>

      <div className="flex items-center gap-3 text-xs text-ivory/50">
        <span className="h-px flex-1 bg-white/10" /> OR CONTINUE WITH <span className="h-px flex-1 bg-white/10" />
      </div>

      {onSwitchToRegister ? (
        <p className="text-center text-sm text-ivory/60">
          New to Glodysia? <button type="button" onClick={onSwitchToRegister} className="font-semibold text-gold hover:underline">CREATE ACCOUNT</button>
        </p>
      ) : null}
    </form>
  );
}