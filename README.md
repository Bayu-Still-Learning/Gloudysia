# GLODYSIA
    npm install
    npm run dev:server   # port 2567
    npm run dev:web      # http://localhost:3000
Supabase: salin apps/web/.env.example ke .env.local, lalu isi URL dan anon key (jangan service role key).

## Penyimpanan permanen
1. Jalankan supabase/migrations/0001_init.sql di SQL Editor Supabase.
2. Isi apps/web/.env.local (URL, anon key) dan apps/server/.env (URL, service role key).
