# Instalasi (Windows, PowerShell)
Butuh Node.js 22.9 atau lebih baru dalam seri 22.

    cd GLODYSIA
    npm install
    npm run dev        # server :2567 dan web http://localhost:3000

Tanpa Supabase, main sendiri dan multiplayer tetap jalan (tanpa akun, dunia multiplayer tidak disimpan).

## Supabase (opsional)
1. Jalankan supabase/migrations/0001_init.sql di SQL Editor.
2. Copy-Item apps/web/.env.example apps/web/.env.local
3. Copy-Item apps/server/.env.example apps/server/.env
4. Isi keduanya. Service role key hanya di apps/server/.env.

## Pemeriksaan
    npm run lint
    npm run typecheck
    npm test
    npm run build
    npm run test:multiplayer   # server harus sedang berjalan, tanpa Supabase
