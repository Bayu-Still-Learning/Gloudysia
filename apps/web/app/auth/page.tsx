"use client";
import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import AuthLayout from "../../components/auth/AuthLayout";
import LoginForm from "../../components/auth/LoginForm";
import RegisterForm from "../../components/auth/RegisterForm";
import GoogleLoginButton from "../../components/auth/GoogleLoginButton";
import GuestLoginButton from "../../components/auth/GuestLoginButton";

type Mode = "login" | "register" | "guest";

// Halaman autentikasi cinematic. Backend sama: Supabase (email, Google OAuth).
export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const enterGame = useCallback(() => router.push("/"), [router]);

  const go = (m: Mode) => { setMode(m); setError(null); setNotice(null); };

  const handleGoogle = useCallback(async () => {
    if (!supabase) { setError("Supabase belum dikonfigurasi."); return; }
    setBusy(true); setError(null);
    const { error: e } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: typeof window !== "undefined" ? window.location.origin : undefined },
    });
    setBusy(false);
    if (e) setError(e.message);
  }, []);

  const handleGuest = useCallback(() => { setBusy(true); enterGame(); }, [enterGame]);

  const handleLogin = useCallback(async ({ email, password }: { email: string; password: string }) => {
    if (!supabase) { setError("Supabase belum dikonfigurasi."); return; }
    setBusy(true); setError(null);
    const { error: e } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (e) setError(e.message);
    else enterGame();
  }, [enterGame]);

  const handleRegister = useCallback(async ({ email, password }: { email: string; password: string }) => {
    if (!supabase) { setError("Supabase belum dikonfigurasi."); return; }
    setBusy(true); setError(null);
    const { data, error: e } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: typeof window !== "undefined" ? window.location.origin : undefined },
    });
    setBusy(false);
    if (e) { setError(e.message); return; }
    if (data.session) enterGame();
    else setNotice("Akun dibuat. Cek email Anda untuk verifikasi, lalu masukkan kembali.");
  }, [enterGame]);

  return (
    <AuthLayout mode={mode} onSwitch={go}>
      {mode === "login" && (
        <LoginForm onSubmit={handleLogin} busy={busy} error={error} onSwitchToRegister={() => go("register")} />
      )}
      {mode === "register" && (
        <RegisterForm onSubmit={handleRegister} busy={busy} error={error} />
      )}

      {mode === "guest" && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl text-ivory">EXPLORE WITHOUT AN ACCOUNT.</h1>
            <p className="mt-2 text-sm text-ivory/70">Explore Glodysia without creating an account.</p>
          </div>
          <GuestLoginButton busy={busy} onClick={handleGuest} />
        </div>
      )}

      {error && <p role="alert" className="mt-4 rounded-lg bg-red-500/15 px-4 py-3 text-sm text-red-200">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-lg bg-emerald-500/15 px-4 py-3 text-sm text-emerald-200">{notice}</p>}

      {mode !== "guest" && (
        <div className="mt-6">
          <GoogleLoginButton busy={busy} onClick={handleGoogle} />
        </div>
      )}
    </AuthLayout>
  );
}