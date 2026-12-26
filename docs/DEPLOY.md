# Deploy
1. Dorong repository ke GitHub (pastikan file .env tidak ikut).
2. Render: New > Blueprint, pilih repository. Isi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY.
3. Vercel: impor repository, Root Directory `apps/web`. Isi NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY,
   dan NEXT_PUBLIC_SERVER_URL (alamat https server Render).
4. Di Render isi WEB_ORIGIN dengan alamat Vercel. Di Supabase > Authentication > URL Configuration isi Site URL yang sama.
5. Uji: buka /health di server, daftar akun, buat dunia, gabung dari perangkat lain.
