"use client";
import { useState, useEffect } from "react";
import { useSession } from "@supabase/supabase-js";

export default function Account() {
  const { data: session, loading, error } = useSession();
  const [username, setUsername] = useState(session?.user?.email || "Pemain");
  const [isGuest, setIsGuest] = useState(!session?.user?.email);

  // Auto-restore session from localStorage if no session yet
  useEffect(() => {
    if (loading && !session) {
      const saved = localStorage.getItem("glodysia-session");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setUsername(parsed?.email || "Pemain");
          setIsGuest(false);
        } catch {
          // ignore invalid stored data
        }
      }
    }
  }, [loading, session]);

  const signInWithGoogle = async () => {
    if (error) return;
    const { error: oauthError } = await (await import("@supabase/supabase-js")).default.auth.signInWithOAuth({
      provider: "google",
    });
    if (oauthError) throw oauthError;
    setIsGuest(false);
  };

  const signOut = async () => {
    await (await import("@supabase/supabase-js")).default.auth.signOut();
    localStorage.removeItem("glodysia-session");
    setUsername("Pemain");
    setIsGuest(true);
  };

  return (
    <section
      aria-label="Account"
      className="fixed right-3 top-3 z-50 w-80 rounded-2xl bg-black/70 backdrop-blur-xl p-6 text-white transition-all duration-500 transform hover:scale-[1.02]"
    >
      <h2 className="text-xl font-semibold mb-4 tracking-wide">
        {isGuest ? "Selamat Datang" : `Halo, ${username}`}
      </h2>

      {/* Modern Login Button with Google Icon */}
      <button
        onClick={signInWithGoogle}
        className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-500 text-white font-medium shadow-lg shadow-indigo-500/25 hover:opacity-90 transition-opacity"
        disabled={loading}
        aria-disabled={loading}
      >
        {loading ? (
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          </svg>
        ) : (
          <>
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M22.54 12.25c-.77-1.07-2.06-1.07-2.83 0L12 21.2l-6.21-4.86c-.77-.86-.36-2.31 1.23-2.31h7.26c1.66 0 2.42 1.36 1.77 2.24l-2.89 4.45c-.52.68-1.37.6-2.06.1L12 5.69l3.95 5.16c.52.69.03 1.87-1.09 1.52zM12 3.73c-2.47 0-4.39 1.89-4.39 4.27 0 2.58 2.3 4.72 4.65 4.88L12 20.82l-1.98-5.36c.81-.67 2.35-.96 3.68-.66.67.12 1.31.07 1.66.02l3.98-1.66c.57-.23 1.05-.66 1.38-1.18.13-.21.08-.45-.01-.62z" />
            </svg>
            Login dengan Google
          </>
        )}
      </button>

      {/* Guest/Fallback Option */}
      {isGuest && (
        <div className="mt-4 pt-4 border-t border-white/20 text-sm">
          <p className="mb-2">Masuk sebagai tamu</p>
          <button
            onClick={() => setIsGuest(false)}
            className="text-blue-400 hover:underline"
          >
            Hubungi admin untuk akun
          </button>
        </div>
      )}

      {/* Auth Buttons */}
      {isGuest ? (
        <>
          <button
            onClick={() => setIsGuest(false)}
            className="mt-3 w-full px-4 py-2 rounded-xl bg-black/70 hover:bg-black/80 text-white font-medium transition-colors"
          >
            Masuk/Signup
          </button>
          <p className="mt-2 text-sm opacity-80">
            Atau <a href="#" className="underline text-blue-400">Daftar dengan email</a>
          </p>
        </>
      ) : (
        <>
          <button
            onClick={signOut}
            className="mt-3 w-full px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-medium transition-colors"
          >
            Logout
          </button>
          <p className="mt-2 text-sm opacity-80">
            Session: {session?.user?.email?.split("@")[0] || "Tamu"}
          </p>
        </>
      )}
    </section>
  );
}
