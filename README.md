<div align="center">

<!-- Header Animasi Gelombang (Capsule Render) -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f172a,45:0e7490,100:10b981&height=230&section=header&text=GLODYSIA&fontSize=78&fontColor=ffffff&fontAlignY=38&desc=Game%203D%20Open-World%20Edukasi%20Sains%20%26%20Survival%20Berbasis%20Web&descAlignY=62&descSize=19&animation=twinkling" width="100%" alt="Banner Glodysia" />

<!-- Animasi Teks Mengetik (Typing SVG) -->
<a href="https://github.com/Bayu-Still-Learning/Gloudysia">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=21&duration=3000&pause=1000&color=10B981&center=true&vCenter=true&width=760&lines=Eksplorasi+Open-World+3D+Langsung+di+Browser;Terinspirasi+dari+Sains+Nyata+%26+Anime+Dr.+Stone;Crafting+Reaksi+Kimia+%7C+Sistem+Gua+Mineral+%7C+Multiplayer;Cloud+Save+Otomatis+dengan+Supabase+%26+Google+Auth" alt="Typing SVG" />
</a>

<br/><br/>

<!-- Badge Status & Tech Stack -->
![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

<br/>

[![GitHub Repo Stars](https://img.shields.io/github/stars/Bayu-Still-Learning/Gloudysia?style=social)](https://github.com/Bayu-Still-Learning/Gloudysia/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/Bayu-Still-Learning/Gloudysia?style=social)](https://github.com/Bayu-Still-Learning/Gloudysia/network/members)
[![GitHub Issues](https://img.shields.io/github/issues/Bayu-Still-Learning/Gloudysia?style=flat-square&color=f59e0b)](https://github.com/Bayu-Still-Learning/Gloudysia/issues)
[![Last Commit](https://img.shields.io/github/last-commit/Bayu-Still-Learning/Gloudysia?style=flat-square&color=10b981)](https://github.com/Bayu-Still-Learning/Gloudysia/commits/main)

</div>

<!-- Divider Animasi -->
<img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%" alt="Divider" />

## 🌍 Tentang **GLODYSIA**

**GLODYSIA** adalah game **3D open-world berbasis web** yang menggabungkan eksplorasi alam liar, survival, *multiplayer real-time*, dan **edukasi sains nyata** ala *Dr. Stone*. Pemain diajak untuk memulai peradaban dari nol—memindai material di alam, menambang mineral langka di dalam gua bawah tanah, melakukan reaksi kimia, hingga membangun alat dan teknologi peradaban modern langsung dari browser tanpa perlu mengunduh aplikasi tambahan.

Proyek ini dibangun dengan arsitektur **monorepo** modern sehingga frontend (`apps/web`) dapat di-deploy dengan mudah ke **Vercel**, terhubung ke server game *real-time* (`apps/server`), serta menggunakan **Supabase** untuk autentikasi, *cloud save*, dan database permanen.

---

## ✨ Fitur Utama

| Fitur | Deskripsi |
| :--- | :--- |
| 🌐 **3D Open-World & Sistem Gua** | Dunia 3D luas berbukit dengan bioma hutan, pesisir, air ber-shader, serta gua bawah tanah yang menyimpan mineral langka. |
| 🧪 **Sistem Sains & Crafting** | Pindai material (`Science`), pelajari rumus kimia & reaksi nyata, lalu olah bahan mentah menjadi alat dan penemuan baru (`Build`). |
| 🏃 **Survival & Eksplorasi** | Pantau statistik **Kesehatan**, **Kenyang**, **Hidrasi**, **Stamina**, dan **Suhu Tubuh** saat menjelajah siang, malam, maupun cuaca ekstrem. |
| 👥 **Multiplayer Real-Time** | Bermain bersama teman secara *real-time* melalui server game khusus di port `2567`. |
| 🔐 **Login & Cloud Save** | Penyimpanan progres permanen di cloud menggunakan **Supabase** (`Account`), sehingga data pemain aman dan tersinkronisasi. |
| 🎥 **Kamera Third-Person & Zoom** | Kontrol kamera fleksibel yang mengikuti karakter dengan fitur zoom dan rotasi sudut pandang yang halus. |
| 🎨 **Grafis & Audio Dinamis** | Pencahayaan, bayangan halus, efek atmosferik, dan antarmuka modern yang tetap ringan dijalankan di browser. |

---

## 🔬 Pohon Teknologi & Sains (*Tech Tree*)

Salah satu daya tarik utama **Glodysia** adalah progres sains berantai yang terinspirasi dari ilmu kimia dan fisika di dunia nyata:

```mermaid
flowchart LR
    A[🏕️ Era Dasar<br/>Api Unggun & Arang] --> B[🧼 Sabun & Higienitas<br/>CaCO₃ → CaO + Lemak]
    B --> C[🔍 Kaca & Optik<br/>Pasir Silika SiO₂ + Panas]
    C --> D[⚡ Listrik Dasar<br/>Tembaga Cu + Belerang S]
    D --> E[🛠️ Metalurgi & Komunikasi<br/>Bijih Besi Fe₂O₃ → Baja & Alat]
    
    style A fill:#0f172a,stroke:#10b981,color:#fff
    style B fill:#0f172a,stroke:#06b6d4,color:#fff
    style C fill:#0f172a,stroke:#3b82f6,color:#fff
    style D fill:#0f172a,stroke:#f59e0b,color:#fff
    style E fill:#0f172a,stroke:#ef4444,color:#fff
```

---

## 🏗️ Arsitektur & Struktur Proyek

Proyek ini menggunakan struktur **monorepo** agar kode frontend, server multiplayer, paket bersama, dan skema database tetap terorganisasi dengan rapi:

```text
Gloudysia/
├── apps/
│   ├── web/                    # Frontend Next.js + Three.js / R3F (http://localhost:3000)
│   │   ├── app/                # Routing & halaman Next.js (App Router)
│   │   ├── components/         # Komponen UI & 3D (Game, Science, Build, Account)
│   │   ├── game/               # Logika dunia 3D, terrain, tekstur, shader, & audio
│   │   ├── lib/                # Utilitas & klien Supabase
│   │   └── .env.example        # Template variabel environment frontend
│   └── server/                 # Server game multiplayer real-time (port 2567)
│       └── .env.example        # Template variabel environment server (rahasia)
├── packages/                   # Tipe data & modul bersama antar aplikasi
├── supabase/
│   └── migrations/
│       └── 0001_init.sql       # Skema database SQL & tabel permanen Supabase
├── docs/                       # Dokumentasi tambahan proyek
├── .env.example                # Panduan umum konfigurasi environment
└── package.json                # Skrip monorepo utama
```

---

## 🚀 Panduan Instalasi & Menjalankan Lokal

Pastikan kamu sudah memasang **Node.js (v18+)**, **npm**, dan memiliki akun **Supabase** gratis.

### 1. Clone Repositori & Install Dependencies
```bash
git clone [https://github.com/Bayu-Still-Learning/Gloudysia.git](https://github.com/Bayu-Still-Learning/Gloudysia.git)
cd Gloudysia
npm install
```

### 2. Konfigurasi Database Supabase (Penyimpanan Permanen)
1. Buat proyek baru di [Supabase Dashboard](https://supabase.com/dashboard).
2. Buka menu **SQL Editor → New query**.
3. Salin seluruh isi file **`supabase/migrations/0001_init.sql`**, tempelkan ke SQL Editor, lalu klik **Run**.

### 3. Konfigurasi File Environment (`.env`)
Jangan mengisi kredensial langsung di dalam file `.env.example`. Buat dua file berikut secara terpisah:

#### A. Frontend — `apps/web/.env.local`
Salin dari `apps/web/.env.example`, lalu isi dengan **Project URL** dan **Publishable / Anon Key** dari Supabase (**jangan pernah menaruh Secret / Service Role Key di sini!**):
```env
NEXT_PUBLIC_SUPABASE_URL=[https://xxxxxxxxxxxx.supabase.co](https://xxxxxxxxxxxx.supabase.co)
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_atau_anon_key_kamu
NEXT_PUBLIC_SERVER_URL=http://localhost:2567
```

#### B. Backend / Server — `apps/server/.env`
File ini bersifat **rahasia**. Isi dengan **Project URL** dan **Secret / Service Role Key** dari dashboard Supabase:
```env
PORT=2567
WEB_ORIGIN=http://localhost:3000
SUPABASE_URL=[https://xxxxxxxxxxxx.supabase.co](https://xxxxxxxxxxxx.supabase.co)
SUPABASE_SERVICE_ROLE_KEY=sb_secret_atau_service_role_key_kamu
```

> **Catatan Keamanan:** Pastikan `.env`, `.env.local`, dan `apps/server/.env` sudah masuk ke dalam `.gitignore` agar kunci rahasia tidak pernah terunggah ke GitHub.

### 4. Jalankan Server & Frontend
Buka **dua terminal** terpisah di root folder proyek:

* **Terminal 1 — Jalankan Server Game (Port `2567`):**
  ```bash
  npm run dev:server
  ```

* **Terminal 2 — Jalankan Aplikasi Web (Port `3000`):**
  ```bash
  npm run dev:web
  ```

Setelah keduanya berjalan, buka browser dan akses **`http://localhost:3000`** untuk mulai bermain! 🎮

---

## 🎮 Kontrol Dasar

| Tombol | Fungsi |
| :---: | :--- |
| **`W` `A` `S` `D`** | Menggerakkan karakter |
| **`Shift`** | Berlari lebih cepat (menggunakan Stamina) |
| **`Space`** | Melompat |
| **`E`** | Memindai / berinteraksi dengan objek sains |
| **`Tab` / `I`** | Membuka Tas / Inventori |
| **`J`** | Membuka Jurnal Sains & Tech Tree |
| **`B`** | Membuka menu Membangun (`Build`) |
| **`Scroll Mouse`** | Zoom in / Zoom out jarak pandang kamera |

---

## 🗺️ Roadmap Pengembangan

- [x] Setup monorepo (`apps/web`, `apps/server`, `packages`, `supabase`)
- [x] Integrasi autentikasi & skema database permanen Supabase
- [x] Kontrol kamera third-person & zoom
- [ ] Overhaul grafis realistis (PBR prosedural, sky & pencahayaan dinamis, post-processing)
- [ ] Perluasan peta open-world & sistem gua mineral bawah tanah
- [ ] Sistem cuaca dinamis & efek audio prosedural (Web Audio API)
- [ ] Penambahan lebih banyak resep eksperimen kimia & mekanik mabar

---

## 👨‍💻 Kontributor & Pengembang

<div align="center">

Dikembangkan sebagai proyek portofolio oleh **[Bayu-Still-Learning](https://github.com/Bayu-Still-Learning)**.

Jika proyek ini bermanfaat atau menarik menurutmu, jangan lupa berikan **⭐ Star** pada repositori ini!

<br/>

<!-- Footer Animasi Gelombang -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:10b981,55:0e7490,100:0f172a&height=120&section=footer&animation=twinkling" width="100%" alt="Footer Glodysia" />

</div>
