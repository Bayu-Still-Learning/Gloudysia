"use client";
import AuthBackground from "./AuthBackground";

type Props = {
  mode: "login" | "register" | "guest";
  onSwitch: (m: "login" | "register" | "guest") => void;
  children: React.ReactNode;
};

// Split-screen cinematic: kiri branding/form, kanan karakter/dunia.
export default function AuthLayout({ mode, onSwitch, children }: Props) {
  return (
    <div className="relative min-h-dvh w-full overflow-hidden bg-[#071C17] text-ivory">
      <AuthBackground />
      <div className="relative z-10 grid min-h-dvh grid-cols-1 lg:grid-cols-[46%_54%]">
        {/* KIRI: branding + form */}
        <section className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-16">
          <div className="mx-auto w-full max-w-md">
            <header className="mb-8">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-lg border border-gold/40 bg-gold/10 font-display text-xl text-gold">G</span>
                <span className="font-display text-2xl tracking-[0.18em] text-ivory">GLODYSIA</span>
              </div>
              <p className="mt-2 text-[11px] uppercase tracking-[0.32em] text-gold/80">World of Survival · Explore. Survive. Rebuild.</p>
              <h1 className="mt-6 font-display text-2xl leading-snug text-ivory sm:text-3xl">
                From Nothing,<br />We Rebuild Everything.
              </h1>
            </header>

            {children}

            <div className="mt-8 flex items-center justify-center gap-4 text-xs text-ivory/40">
              <button onClick={() => onSwitch("login")} className={mode === "login" ? "font-semibold text-ivory" : "hover:text-ivory/70"}>Login</button>
              <span className="h-px w-6 bg-white/15" />
              <button onClick={() => onSwitch("register")} className={mode === "register" ? "font-semibold text-ivory" : "hover:text-ivory/70"}>Register</button>
              <span className="h-px w-6 bg-white/15" />
              <button onClick={() => onSwitch("guest")} className="hover:text-gold/80">Guest</button>
            </div>
          </div>
        </section>

        {/* KANAN: visual karakter/dunia (decorative) */}
        <section className="relative hidden overflow-hidden lg:block">
          <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_70%_40%,rgba(213,172,85,0.18),transparent_70%)]" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#071C17] to-transparent" />
          <div className="absolute right-10 top-1/2 flex -translate-y-1/2 flex-col items-center gap-4 opacity-90">
            <span className="h-24 w-24 rounded-full border border-gold/30 bg-gold/10 backdrop-blur-sm" />
            <span className="h-40 w-40 rounded-full border border-gold/20 bg-gold/5" />
            <span className="text-[10px] uppercase tracking-[0.4em] text-gold/70">Survivor</span>
          </div>
        </section>
      </div>
    </div>
  );
}