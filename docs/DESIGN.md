# KerjaHub — catatan desain

## Ide utama

Lowongan kerja di Indonesia identik dengan **papan pengumuman**: kertas lowongan yang ditempel dengan pin di kampus, kantor kelurahan, atau dinding kafe. KerjaHub mengambil bentuk itu ke layar. Hero di beranda adalah **papan lowongan** berisi lowongan sungguhan dari database, ditempel miring dengan pin kuning. Ini satu-satunya elemen "berani" di seluruh situs; sisanya tenang dan rapi.

Elemen kedua: status lamaran digambarkan sebagai **jalur stasiun** (Terkirim → Ditinjau → Interview → Penawaran → Diterima), karena prosesnya memang berurutan, seperti perjalanan KRL dari satu stasiun ke stasiun berikutnya.

## Token

| Nama | Hex | Dipakai untuk |
| --- | --- | --- |
| Ink | `#13213C` | teks utama, permukaan gelap (hero, CTA) |
| Signal | `#FFC23D` | tombol utama, pin, sorotan. Selalu sebagai isi, tidak pernah sebagai warna teks di atas putih |
| Royal | `#2D4FD7` | link, fokus keyboard, elemen aktif |
| Mist | `#F2F4F8` | latar section sekunder |
| Moss | `#1E9E64` | status berhasil |
| Paper | `#FFFFFF` | latar utama |

**Huruf:** Plus Jakarta Sans — huruf yang awalnya dibuat untuk identitas kota Jakarta (+Jakarta). Satu keluarga saja; judul memakai berat 800 dengan tracking rapat, isi memakai 400/500.

**Skala:** 13 · 15 · 17 · 20 · 24 · 32 · 48 · 64 px.

**Radius sesuai hierarki:** section besar 24px, kartu 16px, input 10px, chip penuh. Bayangan hanya untuk elemen yang "mengambang" (kertas di papan, panel sticky).

## Prinsip

1. Satu elemen berani (papan lowongan); sisanya disiplin.
2. Informasi meta ditulis dengan ikon + teks, bukan dirangkai titik tengah.
3. Data asli dari database (jumlah lowongan, logo perusahaan) lebih dipercaya daripada angka dekoratif.
4. Pemisah section memakai perubahan latar (Paper → Mist → Ink), bukan tumpukan kartu.
5. Animasi hanya satu: kertas lowongan "ditempel" saat halaman dimuat. Dimatikan jika `prefers-reduced-motion`.

## Aset

- `public/logos/*.svg` — 12 logo perusahaan fiktif, dibuat khusus (bebas hak cipta).
- `src/components/icons.tsx` — set ikon garis 24×24 buatan sendiri.
- `src/components/illustrations.tsx` — ilustrasi kecil untuk state kosong.

Semua perusahaan, orang, dan lowongan di data contoh adalah **fiktif**.
