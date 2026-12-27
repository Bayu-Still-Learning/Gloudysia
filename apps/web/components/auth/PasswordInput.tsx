"use client";
import { useState } from "react";

type Props = {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string | null;
  autoComplete?: string;
  hint?: string;
};

// Input password dengan toggle show/hide + state fokus/fokus error.
export default function PasswordInput({ id, label, value, onChange, error, autoComplete, hint }: Props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-ivory/90">{label}</label>
      <div className={`relative rounded-lg border bg-black/40 backdrop-blur-sm transition-colors duration-200 ${error ? "border-red-500/70" : "border-white/10 focus-within:border-gold/60"}`}>
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className="w-full rounded-lg bg-transparent px-10 py-3 pr-12 text-ivory placeholder:text-ivory/30 outline-none"
        />
        <button
          type="button"
          aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-ivory/60 hover:text-gold transition-colors"
        >
          {visible ? (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 3l18 18M10.6 5.6A9 9 0 0 1 12 5c5 0 8 7 8 7a18 18 0 0 1-3.4 4.1M6.2 6.2C3.4 8 2 10 2 10s3 7 10 7a9 9 0 0 0 3.8-.7" strokeLinecap="round" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" strokeLinecap="round" /><circle cx="12" cy="12" r="3" /></svg>
          )}
        </button>
      </div>
      {error ? <p id={`${id}-error`} role="alert" className="text-sm text-red-300">{error}</p> : hint ? <p className="text-xs text-ivory/50">{hint}</p> : null}
    </div>
  );
}