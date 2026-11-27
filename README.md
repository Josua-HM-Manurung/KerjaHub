# KerjaHub — Job Board Fullstack

Papan lowongan kerja yang menghubungkan **pencari kerja** dengan **perusahaan**. Proyek portofolio untuk posisi Software Engineer / Fullstack Developer, dibangun dengan **Next.js 16 (App Router), React 19, TypeScript, PostgreSQL, Prisma 7, dan Tailwind CSS v4**.

![Beranda KerjaHub](docs/screenshots/beranda.png)

> Semua perusahaan, orang, dan lowongan di data contoh adalah **fiktif**. Logo dan ilustrasi dibuat khusus untuk proyek ini.

## Tampilan

| Cari lowongan | Detail lowongan |
| --- | --- |
| ![Cari lowongan](docs/screenshots/cari-lowongan.png) | ![Detail lowongan](docs/screenshots/detail-lowongan.png) |
| **Profil perusahaan** | **Daftar akun** |
| ![Profil perusahaan](docs/screenshots/profil-perusahaan.png) | ![Daftar](docs/screenshots/daftar.png) |
| **Dashboard kandidat** | **Dashboard perusahaan** |
| ![Dashboard kandidat](docs/screenshots/dashboard-kandidat.png) | ![Dashboard perusahaan](docs/screenshots/dashboard-perusahaan.png) |

Catatan desain (konsep "papan lowongan", palet, tipografi): [`docs/DESIGN.md`](docs/DESIGN.md).

## Fitur

**Pencari kerja**
- Daftar & login (session JWT di cookie `httpOnly`)
- Cari lowongan dengan kata kunci, kota, **kategori bidang**, sistem kerja, tipe, level, gaji minimum, dan urutan. Semua filter tersimpan di URL (bisa dibagikan, jalan tanpa JavaScript), lengkap dengan chip filter yang bisa dihapus satu per satu
- Detail lowongan: gaji, pengalaman, benefit perusahaan, skill, dan lowongan serupa
- Lamar dengan link CV + pesan untuk perekrut, simpan lowongan, tarik lamaran
- Status lamaran digambarkan sebagai **jalur stasiun**: Terkirim → Ditinjau → Interview → Penawaran → Diterima
- Dashboard: statistik, lamaran aktif, kelengkapan profil, dan **rekomendasi lowongan berdasarkan skill**

**Perusahaan**
- Profil perusahaan dengan logo, **warna brand**, tahun berdiri, dan daftar benefit; tampil di halaman publik `/companies/[slug]`
- CRUD lowongan per kategori: draf → tayang → ditutup, gaji bisa disembunyikan
- Kelola pelamar per tahap dengan catatan internal tim
- Dashboard: pipeline pelamar, pelamar terbaru, dan lowongan paling diminati

**Lainnya**
- Beranda dengan papan lowongan (data asli), kategori, logo perusahaan yang sedang merekrut, dan FAQ
- REST API publik `GET /api/jobs` dan health check `GET /api/health`
- Responsif sampai layar 360px, fokus keyboard terlihat, `prefers-reduced-motion` dihormati
- Unit test (Vitest) dan CI GitHub Actions (lint → test → migrate → seed → build)

## Arsitektur

```
src/
├── app/                    # Routes (App Router)
│   ├── (auth)/             # /login, /register
│   ├── jobs/               # /jobs, /jobs/[id]
│   ├── companies/          # /companies, /companies/[slug]
│   ├── dashboard/          # area privat (kandidat & perusahaan)
│   └── api/                # Route Handlers: /api/jobs, /api/health
├── components/             # UI (server & client components)
│   ├── ui/                 # primitives: Button, Field, Badge, Card…
│   ├── forms/              # form client dengan useActionState
│   ├── icons.tsx           # set ikon SVG buatan sendiri
│   └── illustrations.tsx   # ilustrasi state kosong
├── lib/
│   ├── auth/               # jwt.ts, session.ts, password.ts, dal.ts
│   ├── validations/        # schema Zod (dipakai server, dites di unit test)
│   ├── db.ts               # Prisma client singleton (driver adapter pg)
│   └── …                   # format, search params, rich text, warna brand
├── server/
│   ├── queries/            # baca data (server-only)
│   └── actions/            # Server Actions (mutasi)
└── proxy.ts                # proteksi rute /dashboard (Next.js 16, dulu middleware)
public/logos/               # 12 logo perusahaan contoh (SVG)
prisma/                     # schema, migrasi, seed + data contoh
```

Keputusan teknis yang bisa kamu jelaskan saat interview:

| Topik | Pendekatan |
| --- | --- |
| **Rendering** | Server Components secara default; client component hanya untuk form interaktif (`useActionState`) dan navigasi aktif. |
| **Mutasi** | Server Actions + validasi Zod di server, lalu `revalidatePath`. Form tetap jalan tanpa JS (progressive enhancement). |
| **Auth** | JWT HS256 (`jose`) di cookie `httpOnly`, `sameSite=lax`, `secure` di production. Password di-hash dengan bcrypt (cost 12); login memakai perbandingan *timing-safe* agar tidak membocorkan email yang terdaftar. |
| **Otorisasi** | `proxy.ts` hanya cek cookie (optimistic). Pemeriksaan sebenarnya ada di **Data Access Layer** (`lib/auth/dal.ts`) dan di setiap query/mutasi lewat filter kepemilikan, mis. `where: { id, companyId }`. |
| **Keamanan** | Validasi input di server, URL hanya `http(s)` (mencegah `javascript:`), deskripsi dirender sebagai teks (tanpa HTML), proteksi open redirect pada `?next=`, security headers. |
| **Database** | Relasi dengan `onDelete: Cascade`, unique constraint `(jobId, candidateId)` mencegah lamaran ganda (race-safe), index untuk listing dan filter kategori. |
| **Pencarian** | Filter di URL → di-parse & divalidasi (`lib/search-params.ts`) → `Prisma.JobWhereInput`. Pagination offset dengan `count` + `findMany` dalam satu transaksi. |
| **Desain** | Token warna & tipografi di `globals.css` (`@theme` Tailwind v4), ikon & ilustrasi SVG sendiri tanpa dependensi tambahan. |

### Skema database

```
User 1──1 Company 1──* Job 1──* Application *──1 User (kandidat)
User *──* Job  (lewat SavedJob)
Job.category: ENGINEERING | DATA | DESIGN | PRODUCT | MARKETING | SALES | FINANCE | OPERATIONS | PEOPLE | OTHER
```

## Menjalankan secara lokal

Prasyarat: **Node.js 20.19+** (disarankan 22) dan **PostgreSQL** (Docker, PostgreSQL terinstal di komputer, atau cloud seperti Neon).

> **Windows PowerShell:** jalankan perintah satu per satu. PowerShell bawaan (5.1) tidak mendukung `&&`.

```bash
# 1. Install dependency (otomatis menjalankan `prisma generate`)
npm install

# 2. Siapkan environment, lalu isi DATABASE_URL dan SESSION_SECRET di .env
cp .env.example .env

# 3. Jalankan PostgreSQL (lewati jika sudah punya database sendiri)
npm run db:up

# 4. Buat tabel & isi data contoh
npm run db:deploy
npm run db:seed

# 5. Jalankan aplikasi
npm run dev
```

Buka http://localhost:3000.

**PostgreSQL terinstal langsung di Windows?** Buat user & database-nya sekali saja (ganti `18` dengan versi PostgreSQL-mu):

```powershell
$psql = "C:\Program Files\PostgreSQL\18\bin\psql.exe"
& $psql -U postgres -c "CREATE USER kerjahub WITH PASSWORD 'kerjahub' CREATEDB;"
& $psql -U postgres -c "CREATE DATABASE kerjahub OWNER kerjahub;"
```

**Memperbarui dari versi sebelumnya** (setelah menarik perubahan skema):

```bash
npx prisma generate
npm run db:deploy
npm run db:seed      # mengisi ulang data contoh (data lama dihapus)
```

### Akun demo

Password semua akun: `password123`

| Peran | Email | Catatan |
| --- | --- | --- |
| Pencari kerja | `kandidat@demo.id` | Lamaran di berbagai tahap + lowongan tersimpan |
| Pencari kerja | `sari@demo.id`, `dewi@demo.id`, `bima@demo.id`, `rizky@demo.id` | Profil berbeda-beda |
| Perusahaan | `hr@nusantarapay.id` | Pelamar di semua tahap, ada lowongan draf |
| Perusahaan | `talent@kopidigital.id`, `careers@arunikahealth.id`, `people@bentangedukasi.id` | Perusahaan lain |

## Script

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Build & jalankan production |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types + `tsc --noEmit` |
| `npm test` | Unit test (Vitest) |
| `npm run db:migrate` | Buat migrasi baru setelah mengubah `schema.prisma` |
| `npm run db:deploy` | Terapkan migrasi yang ada |
| `npm run db:seed` | Isi ulang data contoh (menghapus data lama!) |
| `npm run db:studio` | Prisma Studio (GUI database) |

## REST API

```http
GET /api/jobs?q=react&category=ENGINEERING&mode=REMOTE&level=MID&minSalary=10000000&sort=salary&page=1
```

Mengembalikan `{ data: [...], meta: { total, page, pageSize, totalPages, filters } }`. Gaji hanya disertakan bila perusahaan memilih untuk menampilkannya.

## Deploy

Rekomendasi gratis: **Vercel** (aplikasi) + **Neon** atau **Supabase** (PostgreSQL).

1. Push repo ke GitHub, import di Vercel.
2. Isi environment variables: `DATABASE_URL`, `SESSION_SECRET`, `NEXT_PUBLIC_APP_URL`.
3. Jalankan migrasi ke database production: `npx prisma migrate deploy` dengan `DATABASE_URL` production (opsional: `npm run db:seed`).

## Ide pengembangan lanjutan

- Upload CV dan logo ke object storage (S3 / Cloudflare R2) dengan presigned URL
- Notifikasi email saat status lamaran berubah (Resend + background job)
- Full-text search PostgreSQL (`tsvector` + index GIN) atau `pg_trgm`
- Rate limiting login dan verifikasi email
- E2E test dengan Playwright untuk alur daftar → lamar → ubah status
- Role admin untuk moderasi lowongan

## Lisensi

MIT — bebas dipakai dan dimodifikasi untuk portofolio.
