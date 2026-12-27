"use client";
import { useTransition } from "react";

type Props = { busy?: boolean; onClick: () => void };

export default function GuestLoginButton({ busy, onClick }: Props) {
  const [pending, start] = useTransition();
  const isBusy = busy || pending;
  return (
    <button
      type="button"
      disabled={isBusy}
      onClick={() => start(() => onClick())}
      className="group relative flex w-full items-center justify-center gap-3 rounded-xl border border-gold/30 bg-transparent px-5 py-3.5 text-sm font-semibold text-gold transition-all duration-300 hover:border-gold/70 hover:bg-gold/10 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" strokeLinecap="round" />
      </svg>
      <span>{isBusy ? "Memasuki Glodysia…" : "Lanjutkan sebagai Tamu"}</span>
    </button>
  );
}