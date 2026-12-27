"use client";
import { useTransition } from "react";

type Props = {
  busy?: boolean;
  label?: string;
  onClick: () => void;
};

// Google OAuth button menggunakan backend Supabase (bukan dekoratif).
export default function GoogleLoginButton({ busy, label = "Lanjutkan dengan Google", onClick }: Props) {
  const [pending, start] = useTransition();
  const isBusy = busy || pending;

  return (
    <button
      type="button"
      disabled={isBusy}
      onClick={() => start(() => onClick())}
      className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-xl border border-white/15 bg-white/5 px-5 py-3.5 text-sm font-semibold text-ivory backdrop-blur-md transition-all duration-300 hover:border-gold/40 hover:bg-white/10 hover:shadow-[0_0_40px_-12px_rgba(213,172,85,0.5)] disabled:cursor-not-allowed disabled:opacity-60"
    >
      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      <GoogleMark className="h-5 w-5 shrink-0" />
      <span className="relative">{isBusy ? "Menghubungkan…" : label}</span>
    </button>
  );
}

export function GoogleMark(props: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={props.className}>
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.86c2.26-2.09 3.56-5.17 3.56-8.87z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.97-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.28a7.2 7.2 0 0 1 0-4.56V6.63H1.29a12 12 0 0 0 0 10.74l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.24 2.69 1.29 6.63l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z" />
    </svg>
  );
}