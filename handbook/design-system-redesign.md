# Design System E-Sniffer — Redesain

Spesifikasi tampilan baru web monitoring dan pencatatan dataset udang. Dokumen ini **melengkapi**, bukan menggantikan, [design-system.md](design-system.md): dokumen lama tetap menjadi catatan kondisi aplikasi saat ini (_as implemented_), sedangkan dokumen ini adalah target redesain.

| Metadata              | Keterangan                                                                                                  |
| --------------------- | ----------------------------------------------------------------------------------------------------------- |
| Versi dokumen         | 2.0 (redesain)                                                                                              |
| Tanggal               | 8 Desember 2026                                                                                             |
| Status                | Target desain; **belum** diterapkan di kode                                                                 |
| Sumber kebenaran      | Artboard “Design System” pada kanvas _E-Sniffer Dashboard — Redesain_ (ekspor: `E-Sniffer — Redesain.html`) |
| Token CSS             | [design-system-redesign.css](design-system-redesign.css) — nilai sama persis dengan kanvas                  |
| Tema                  | Terang (default) dan gelap, satu set token                                                                  |
| Standar aksesibilitas | WCAG 2.2 AA                                                                                                 |
| Bahasa antarmuka      | Indonesia dan English (kamus teks), Indonesia sebagai default                                               |
| Dokumen pendahulu     | [design-system.md](design-system.md) v1.0 (30 Oktober 2026)                                                 |

## Daftar isi

1. [Ringkasan perubahan dari v1](#1-ringkasan-perubahan-dari-v1)
2. [Prinsip](#2-prinsip)
3. [Brand dan logo](#3-brand-dan-logo)
4. [Arsitektur token](#4-arsitektur-token)
5. [Warna](#5-warna)
6. [Tipografi](#6-tipografi)
7. [Fondasi: spasi, radius, elevasi, gerak, fokus](#7-fondasi-spasi-radius-elevasi-gerak-fokus)
8. [Ikonografi](#8-ikonografi)
9. [Tombol](#9-tombol)
10. [Kontrol formulir](#10-kontrol-formulir)
11. [Umpan balik](#11-umpan-balik)
12. [Navigasi dan menu](#12-navigasi-dan-menu)
13. [Tampilan data](#13-tampilan-data)
14. [Formulir bertahap dan pencatatan batch](#14-formulir-bertahap-dan-pencatatan-batch)
15. [Pola halaman](#15-pola-halaman)
16. [Prinsip aksesibilitas dan UX](#16-prinsip-aksesibilitas-dan-ux)
17. [UX writing, angka, dan waktu](#17-ux-writing-angka-dan-waktu)
18. [Temuan audit dan keputusan terbuka](#18-temuan-audit-dan-keputusan-terbuka)
19. [Rencana migrasi](#19-rencana-migrasi)
20. [Pemeliharaan](#20-pemeliharaan)

## 1. Ringkasan perubahan dari v1

| Aspek         | v1 (saat ini)                                                  | Redesain                                                                                              |
| ------------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Tema          | Gelap saja; gradasi biru–indigo, panel kaca transparan + blur  | Terang default + gelap; permukaan **opak** slate, tanpa blur, tanpa orb dekoratif                     |
| Warna aksi    | Cyan (monitoring) dan emerald (pencatatan) bersaing            | Satu primary: **teal 700** `#0F766E` untuk semua aksi utama                                           |
| Peringatan    | Amber Tailwind                                                 | **Mustard** (keluarga aksen kustom), dasar 500 `#CA9A17`, teks 700 `#7A5C07`                          |
| Font          | Deklarasi Geist tidak termuat; render Arial                    | **IBM Plex Sans** (UI) + **JetBrains Mono** (jam, ID, kode), dua-duanya di-host sendiri               |
| Warna sensor  | MQ-4 violet di grafik tetapi emerald di tabel; tidak konsisten | Satu warna per sensor (palet **Okabe-Ito**, aman buta warna) untuk kartu, garis, dan legenda          |
| Teks kecil    | 9–11 px, alpha putih 30–50%                                    | Minimal **13 px**; tidak ada teks beralpha — semua warna teks opak dan teruji kontrasnya              |
| Komponen      | Konstanta lokal (`inputCls`, `btnPrimary`) per halaman         | Lima varian tombol × enam state × tiga ukuran; input, menu, chip, kartu dengan resep tunggal          |
| Target sentuh | Campuran 20–44 px                                              | Semua kontrol interaktif minimal **44 × 44 px**                                                       |
| Gerak         | Pulse/ping tanpa reduced motion (kecuali login)                | 150 ms ease, fungsional saja; dimatikan saat `prefers-reduced-motion: reduce`                         |
| Grafik        | Tiga gas dalam satu grafik, unit `raw`                         | **Satu grafik per sensor**, unit **ADC**, penanda min/maks/terakhir, garis rata-rata                  |
| Wizard batch  | 3 tahap (Pengadaan, Kondisi Udang, Pengelompokan)              | **5 tahap** (Keberangkatan → Pembelian → Kedatangan → Pengujian suhu ruang → Pengujian dalam chiller) |
| Bahasa        | Indonesia + istilah Inggris campur                             | Kamus Indonesia/English dengan pemilih bahasa di navbar                                               |

Yang **tetap** dari v1 karena merupakan aturan data, bukan gaya: nilai kosong tidak pernah ditampilkan sebagai nol, nilai ADC tidak dilabeli ppm, waktu pencatatan memakai WIB, status koneksi/kesegaran/kualitas tetap dimensi terpisah, dan format caption foto `kegiatan-udang<no>-tahap<no>-sr/sd`.

## 2. Prinsip

| Prinsip                     | Artinya dalam keputusan desain                                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Data dulu                   | Angka sensor adalah elemen terbesar di layar; dekorasi (gradasi, blur, orb) dihapus                                            |
| Satu arti per warna         | Teal = aksi/aktif, mustard = peringatan, merah = bahaya/offline, hijau = berhasil/online, warna sensor = identitas sensor saja |
| Status tidak hanya warna    | Setiap status = ikon/titik + teks + warna                                                                                      |
| Tema dari token             | Komponen hanya membaca token semantik; tema gelap hanya mengganti nilai, bukan resep                                           |
| Kontras teruji              | Setiap pasangan teks–latar di §5.6 dihitung, bukan diperkirakan                                                                |
| Satu aksi utama per area    | Satu tombol primary per kartu/panel/dialog                                                                                     |
| Fungsional, bukan dekoratif | Gerak hanya untuk umpan balik (hover, buka menu, loading)                                                                      |

## 3. Brand dan logo

- Logo hanya dipakai dalam **dua versi**: utama (latar terang) dan mode gelap (nilai warna dinaikkan agar kontras di atas `#111B2E`). Jangan memutar, meregangkan, mewarnai ulang, atau menambahkan efek.
- Tinggi minimum **32 px**; di navbar **44 px**. Ruang bebas di sekeliling logo = tinggi huruf “E” pada wordmark.
- Monogram teks `eS` dan label `IoT Telemetry` dari v1 tidak dipakai lagi; navbar memakai logo gambar.
- Aset yang tersedia di repo: `public/logo-primary.png`, `public/logo-secondary.png`, dan `public/logo-esniffer.png` (login). Ketiganya bernada gelap (teal tua), jadi **versi mode gelap belum ada sebagai aset** — lihat §18.
- Simpan logo sebagai SVG bila sumbernya tersedia; PNG 1448 px untuk logo 44 px membuang bandwidth.

## 4. Arsitektur token

Token disusun tiga lapis di [design-system-redesign.css](design-system-redesign.css):

| Lapisan   | Contoh                                                  | Aturan                                             |
| --------- | ------------------------------------------------------- | -------------------------------------------------- |
| Primitive | `--teal-700`, `--slate-600`, `--mustard-500`            | Bahan saja; komponen **tidak** memakainya langsung |
| Semantic  | `--color-bg-surface`, `--color-primary`, `--sensor-mq4` | Dipakai komponen; berganti nilai per tema          |
| Component | `--button-h-md`, `--sensor-card-min-h`, `--navbar-h`    | Ukuran dan resep komponen; tidak berganti per tema |

Tema terang adalah nilai `:root`. Tema gelap aktif dengan atribut `data-theme="dark"` pada `<html>`; tombol matahari/bulan di navbar mengganti atribut itu dan menyimpan pilihan pengguna. Untuk pengguna yang belum memilih, aplikasi boleh membaca `prefers-color-scheme` sekali saat memuat lalu mengisi `data-theme` — jangan menduplikasi seluruh blok token di media query.

Artboard kanvas memakai nama variabel pendek. Pemetaannya:

| Kanvas     | Token produk           | Kanvas          | Token produk                     |
| ---------- | ---------------------- | --------------- | -------------------------------- |
| `--bg`     | `--color-bg-page`      | `--navon`       | `--color-primary-tint`           |
| `--nav`    | `--color-bg-surface`   | `--navontx`     | `--color-primary-text`           |
| `--st`     | `--color-bg-surface-2` | `--danger`      | `--color-danger`                 |
| `--hov`    | `--color-bg-hover`     | `--dangerbg`    | `--color-danger-tint`            |
| `--menu`   | `--color-bg-menu`      | `--onbg/bd/tx`  | `--color-success-bg/border/text` |
| `--inp`    | `--color-bg-input`     | `--offbg/bd/tx` | `--color-danger-bg/border/text`  |
| `--bd`     | `--color-border`       | `--wbg/wtx`     | `--color-warning-bg/text`        |
| `--menubd` | `--color-border-menu`  | `--tipbg`       | `--color-bg-inverse`             |
| `--tx`     | `--color-text`         | `--lab`         | `--color-text-label`             |
| `--mu`     | `--color-text-muted`   | `--aro`         | `--chart-area-opacity`           |

## 5. Warna

### 5.1 Keluarga merek

**Primary · Teal** — aksi utama, tautan aktif, fokus. Dasar **700** `#0F766E` (teks putih 5,5:1).

| 50        | 100       | 200       | 300       | 400       | 500       | 600       | **700**   | 800       | 900       |
| --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- |
| `#F0FDFA` | `#CCFBF1` | `#99F6E4` | `#5EEAD4` | `#2DD4BF` | `#14B8A6` | `#0D9488` | `#0F766E` | `#115E59` | `#134E4A` |

Hover tombol primary memakai `#0B5F58` (di antara 700 dan 800); pressed memakai 900.

**Secondary · Slate** — teks, border, permukaan netral. Dasar **600** `#475569` untuk teks sekunder.

| 50        | 100       | 200       | 300       | 400       | 500       | **600**   | 700       | 800       | 900       |
| --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- |
| `#F8FAFC` | `#F1F5F9` | `#E2E8F0` | `#CBD5E1` | `#94A3B8` | `#64748B` | `#475569` | `#334155` | `#1E293B` | `#0F172A` |

**Accent · Mustard** — peringatan, termasuk status hasil “Dapat dikonsumsi”. Dasar **500** `#CA9A17`, teks **700** `#7A5C07`.

| 50        | 100       | 200       | 300       | 400       | **500**   | 600       | 700       | 800       | 900       |
| --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- |
| `#FBF6E6` | `#F3EAD0` | `#E7D3A0` | `#DABB6B` | `#D1A93E` | `#CA9A17` | `#A87D10` | `#7A5C07` | `#5A4305` | `#3B2C03` |

Mustard 500 hanya untuk garis dan isian, **tidak untuk teks** (2,3:1 di surface). Teks peringatan selalu memakai 700.

### 5.2 Identitas sensor

Palet Okabe-Ito yang aman untuk buta warna. Satu warna per sensor, dipakai sama di kartu, garis grafik, legenda, dan tabel.

| Sensor                | Nama warna   | Garis/ikon terang | Tint kartu | Teks unit | Garis/ikon gelap | Tint gelap | Teks unit gelap | Alasan                                   |
| --------------------- | ------------ | ----------------- | ---------- | --------- | ---------------- | ---------- | --------------- | ---------------------------------------- |
| MQ-136 · H₂S          | Orange       | `#B87500`         | `#F8EACB`  | `#7A4B00` | `#E69F00`        | `#2E2208`  | `#FFC24D`       | Nada hangat pertama; belerang kekuningan |
| MQ-4 · Metana (CH₄)   | Bluish green | `#00996F`         | `#D9F0E8`  | `#00644A` | `#009E73`        | `#0F2A24`  | `#4FD1A8`       | Terpisah dari nada hangat dan biru       |
| MQ-137 · Amonia (NH₃) | Pink         | `#D4579A`         | `#FBE3EF`  | `#8F1F5C` | `#D985B3`        | `#2D1A25`  | `#F0B0CE`       | Jauh dari nada hangat dan biru           |
| DHT22 · Kelembapan    | Blue         | `#0072B2`         | `#DCEBF5`  | `#00548A` | `#1F86C7`        | `#10243A`  | `#7CC0EE`       | Biru = air                               |
| DHT22 · Suhu          | Vermilion    | `#9A4300`         | `#F8E3D3`  | `#7A3500` | `#D55E00`        | `#2E1B10`  | `#FF9A5C`       | Merah-jingga = panas; nada hangat kedua  |

Ikon di atas kotak warna sensor berwarna putih (terang) atau `#0F172A` (gelap). Warna sensor **tidak** dipakai untuk status; sensor yang bermasalah tetap memakai warna status di §5.3.

### 5.3 Warna status

Status selalu disertai ikon atau teks, tidak hanya warna.

| Status  | Border    | Latar     | Teks      | Gelap (border · latar · teks)     | Contoh pemakaian                |
| ------- | --------- | --------- | --------- | --------------------------------- | ------------------------------- |
| Success | `#15803D` | `#D5ECDD` | `#14532D` | `#22C55E` · `#12301F` · `#86EFAC` | Online, tersimpan               |
| Warning | `#CA9A17` | `#F5E7C3` | `#7A5C07` | `#CA9A17` · `#2A2412` · `#E5B93C` | Di luar acuan, dapat dikonsumsi |
| Danger  | `#B91C1C` | `#F4DADA` | `#7F1D1D` | `#F87171` · `#3B1618` · `#FCA5A5` | Offline, hapus                  |
| Info    | `#0F766E` | `#CCFBF1` | `#0F766E` | `#5EEAD4` · `#0F3A38` · `#5EEAD4` | Informasi netral, siap dimulai  |

Titik status: hijau `#16A34A`, merah `#DC2626`. Badge jumlah notifikasi: latar `#DC2626`, teks putih.

### 5.4 Token semantik

| Peran        | Token                  | Terang    | Gelap     |
| ------------ | ---------------------- | --------- | --------- |
| Page         | `--color-bg-page`      | `#D5DEE8` | `#0B1220` |
| Surface      | `--color-bg-surface`   | `#EAF0F6` | `#111B2E` |
| Surface 2    | `--color-bg-surface-2` | `#DDE5EE` | `#16233A` |
| Hover        | `--color-bg-hover`     | `#D9E2EC` | `#1B2B46` |
| Menu/popup   | `--color-bg-menu`      | `#EEF2F7` | `#16233A` |
| Input        | `--color-bg-input`     | `#F4F7FB` | `#0B1424` |
| Border       | `--color-border`       | `#B9C6D6` | `#2A3A55` |
| Border menu  | `--color-border-menu`  | `#94A3B8` | `#3B4F70` |
| Text         | `--color-text`         | `#0F172A` | `#E8EEF6` |
| Text muted   | `--color-text-muted`   | `#475569` | `#A9B8CC` |
| Label        | `--color-text-label`   | `#334155` | `#CBD5E1` |
| Primary tint | `--color-primary-tint` | `#CCFBF1` | `#0F3A38` |
| Primary text | `--color-primary-text` | `#0F766E` | `#5EEAD4` |
| Danger       | `--color-danger`       | `#B91C1C` | `#FCA5A5` |
| Danger tint  | `--color-danger-tint`  | `#FBE4E4` | `#3B1618` |
| Tooltip      | `--color-bg-inverse`   | `#0F172A` | `#E8EEF6` |
| Belum dibaca | `--color-bg-unread`    | `#DCEEED` | `#14283A` |

Tombol primary (`#0F766E` + teks putih) dan tombol danger solid (`#B91C1C` + teks putih) **sama di kedua tema**.

### 5.5 Aturan pemakaian

- Teks primary (`--color-primary-text`) hanya di atas **surface**, **menu**, atau **primary tint** — bukan langsung di latar page (lihat §18, temuan A1).
- Border kartu (`--color-border`) bersifat dekoratif; batas kontrol interaktif (input, tombol secondary) memakai `--color-border-control` (`#475569`, 7,0:1 terhadap input) agar memenuhi WCAG 1.4.11.
- Jangan menambah warna baru untuk status yang sudah punya padanan; jangan memakai warna sensor sebagai warna status.

### 5.6 Kontras teruji (WCAG 2.2)

Teks biasa minimal 4,5:1, teks besar dan komponen grafis 3:1. Angka di bawah dihitung ulang dari nilai hex dan cocok dengan klaim kanvas.

| Pasangan                                    | Rasio       | Level                       |
| ------------------------------------------- | ----------- | --------------------------- |
| Teks di surface (terang)                    | 15,6:1      | AAA                         |
| Teks muted di surface (terang)              | 6,6:1       | AA                          |
| Teks muted di page (terang)                 | 5,6:1       | AA                          |
| Primary text di primary tint                | 4,9:1       | AA                          |
| Primary text di surface (terang)            | 4,8:1       | AA                          |
| Putih di primary 700                        | 5,5:1       | AA                          |
| Danger di surface (terang)                  | 5,6:1       | AA                          |
| Teks warning di tint                        | 5,1:1       | AA                          |
| Teks success / danger di tint masing-masing | 7,3 / 7,6:1 | AAA                         |
| Teks unit sensor di tint (5 sensor, terang) | 6,0–7,2:1   | AA                          |
| Teks di surface (gelap)                     | 14,7:1      | AAA                         |
| Muted di surface (gelap)                    | 8,5:1       | AAA                         |
| Primary text di tint (gelap)                | 8,4:1       | AAA                         |
| Danger di surface (gelap)                   | 9,1:1       | AAA                         |
| Garis sensor di surface (terang, grafis)    | 3,2–5,8:1   | ≥ 3:1                       |
| Garis sensor di surface (gelap, grafis)     | 4,3–6,5:1   | ≥ 3:1                       |
| Batas input (terang / gelap)                | 7,0 / 9,1:1 | ≥ 3:1                       |
| **Primary text langsung di page (terang)**  | **4,0:1**   | **Gagal untuk teks normal** |

## 6. Tipografi

### 6.1 Keluarga font

| Font           | Peran                                                                                         | Bobot              |
| -------------- | --------------------------------------------------------------------------------------------- | ------------------ |
| IBM Plex Sans  | Seluruh antarmuka, termasuk angka sensor besar                                                | 400, 500, 600, 700 |
| JetBrains Mono | Jam (`12:59:08 WIB`), ID batch (`BT-20261106-01`), ID perangkat (`esp32-001`), endpoint, kode | 500, 600, 700      |

- Keduanya berlisensi SIL OFL 1.1 dan **di-host sendiri** (`next/font/local`), mengikuti keputusan proyek yang sudah memindahkan IBM Plex Sans ke `src/app/(auth)/fonts/` agar build tidak mengambil Google Fonts. JetBrains Mono perlu ditambahkan dengan cara yang sama.
- Kanvas juga memuat Sora 600, tetapi tidak ada elemen yang memakainya. Jangan bawa Sora ke produk.
- Semua angka data memakai `font-variant-numeric: tabular-nums` agar kolom dan nilai yang berubah tidak bergeser.

### 6.2 Skala

Rasio antar tingkat ±1,2. Panjang baris ideal 60–75 karakter.

| Tingkat    | Ukuran / line-height | Bobot | Contoh                                                    |
| ---------- | -------------------- | ----- | --------------------------------------------------------- |
| Display    | 36 / 44 px           | 700   | Pantau udara secara langsung                              |
| Heading 1  | 28 / 36 px           | 700   | Dashboard Chamber 1                                       |
| Heading 2  | 22 / 30 px           | 700   | Grafik MQ-4 · Metana (CH₄)                                |
| Heading 3  | 18 / 26 px           | 700   | Sesi pengambilan                                          |
| Heading 4  | 16 / 24 px           | 700   | Ringkasan akun                                            |
| Body       | 15 / 24 px           | 500   | Perbarui foto, informasi pribadi, dan keamanan akun Anda. |
| Body kecil | 14 / 22 px           | 400   | Data tersimpan sampai 09/11/2026 08:04 WIB.               |
| Caption    | 13 / 20 px           | 400   | Nilai ADC mentah · diperbarui 15 detik lalu               |
| Overline   | 12 / 16 px           | 600   | KALIBRASI SENSOR (uppercase, tracking 0,06em)             |

Nilai khusus komponen:

| Elemen                      | Spesifikasi                                   |
| --------------------------- | --------------------------------------------- |
| Nilai kartu sensor          | 36 px, 700, line-height 1,1, tracking −0,02em |
| Unit kartu sensor           | 15 px, 600, warna teks unit sensor            |
| Nilai tile statistik        | 22 px, 700                                    |
| Judul halaman design system | 44 / 52 px, 700, tracking −0,02em             |

**Batas bawah teks adalah 13 px.** Pengecualian hanya untuk overline/header tabel (12 px, 600, uppercase) dan angka di dalam badge jumlah (11 px, 700, latar solid). Ukuran 9–11 px dari v1 tidak dipakai lagi.

## 7. Fondasi: spasi, radius, elevasi, gerak, fokus

### 7.1 Spasi

Kelipatan 4 px: **4, 8, 12, 16, 20, 24, 32, 40, 48**. Jarak antarbagian halaman 16 px; jarak antarkartu dalam grid 16–20 px; padding halaman `16px 32px 40px` (mobile ≤ 760 px: 16 px).

### 7.2 Radius

| Radius | Pemakaian                         |
| ------ | --------------------------------- |
| 6 px   | Chip kecil, penanda               |
| 10 px  | Tombol, input, item menu          |
| 12 px  | Chip, tile statistik, tombol ikon |
| 14 px  | Menu, popup                       |
| 16 px  | Kartu, panel, navbar              |
| 999 px | Pill, badge, avatar, switch       |

### 7.3 Elevasi

Hanya dua tingkat; bayangan hanya untuk lapisan yang melayang.

| Tingkat | Resep                                                                                     | Pemakaian                  |
| ------- | ----------------------------------------------------------------------------------------- | -------------------------- |
| Datar   | Border 1 px `--color-border`, tanpa bayangan                                              | Kartu, panel, navbar       |
| Popup   | Border 1 px `--color-border-menu` + `0 12px 28px` (terang 22% slate-900, gelap 55% hitam) | Menu, dropdown, notifikasi |

Tidak ada `backdrop-filter: blur` dan tidak ada permukaan transparan.

### 7.4 Gerak

- `150ms ease` untuk hover, warna, dan buka/tutup menu (rotasi chevron 180°).
- Spinner: lingkaran 16 px, border 2 px, berputar 0,7 s linear.
- `prefers-reduced-motion: reduce` mematikan transisi dan animasi spinner (spinner tetap tampil diam, label teks tetap menjelaskan proses).
- Animasi garis grafik dimatikan; data baru langsung digambar.

### 7.5 Fokus dan target

- Fokus: **outline 2 px** warna `--color-primary-text`, **offset 2 px** (input: offset 1 px dan border ikut berwarna primary). Hanya pada `:focus-visible`.
- Target sentuh minimal **44 × 44 px**, jarak antartarget minimal 8 px. Tombol small (36 px) tetap memperluas area sentuh ke 44 px.

## 8. Ikonografi

- Satu gaya: ikon garis, grid 24 px, stroke 2 px, ujung dan sambungan membulat, `fill="none"`, `stroke="currentColor"`.
- Ukuran: **16** (inline teks), **18** (di dalam tombol), **20–22** (navbar, kartu).
- Set dasar: bell, sun, moon, check, x, pencil, trash, globe, download, clock, warn, info, chevron, logout, camera, refresh, play.
- Ikon dekoratif diberi `aria-hidden="true"`. Tombol hanya-ikon wajib punya `aria-label` **dan** tooltip.
- Satukan semua ikon di satu modul (perluasan dari `src/components/ui/icons.tsx`) agar tidak ada lagi SVG yang didefinisikan ulang per komponen.

## 9. Tombol

Lima varian, enam state, tiga ukuran. **Satu tombol primary per area.**

### 9.1 Varian × state

| Varian         | Default                                           | Hover             | Pressed                     | Disabled                                          | Loading               |
| -------------- | ------------------------------------------------- | ----------------- | --------------------------- | ------------------------------------------------- | --------------------- |
| Primary        | `#0F766E`, teks putih                             | `#0B5F58`         | `#134E4A` + inset shadow    | Latar surface 2, teks muted, border, opacity 0,75 | Spinner + “Menyimpan” |
| Secondary      | Transparan, teks, border `--color-border-control` | Latar hover       | Latar border + inset shadow | Sama                                              | Spinner + “Memuat”    |
| Ghost          | Transparan, teks primary                          | Latar hover       | Latar border                | Sama                                              | Spinner + “Memuat”    |
| Danger outline | Transparan, teks & border danger                  | Latar danger tint | Danger tint + inset ring    | Sama                                              | Spinner + “Menghapus” |
| Danger solid   | `#B91C1C`, teks putih                             | `#991B1B`         | `#7F1D1D` + inset shadow    | Sama                                              | Spinner + “Menghapus” |

Focus untuk semua varian: outline primary 2 px offset 2 px. Loading menonaktifkan pointer, label berubah ke kata kerja proses, lebar tombol tidak boleh melompat.

Kapan memakai:

- **Primary** — aksi yang menyelesaikan tugas area itu (“Simpan perubahan”, “Simpan & lanjut”, “Ambil data sesi”).
- **Secondary** — alternatif aman (“Batal”, “Kembali”).
- **Ghost** — aksi ringan di dalam daftar/menu (“Lihat semua”, “Tandai semua dibaca”).
- **Danger outline** — penghapusan satu item yang bisa diulang (“Hapus tahap 9”).
- **Danger solid** — penghapusan besar di dalam dialog konfirmasi (“Hapus batch”).

### 9.2 Ukuran

| Ukuran | Tinggi | Padding horizontal | Teks       | Pemakaian                                                   |
| ------ | ------ | ------------------ | ---------- | ----------------------------------------------------------- |
| Small  | 36 px  | 14 px              | 13 px, 600 | Hanya area padat (baris tabel); area sentuh diperluas ke 44 |
| Medium | 44 px  | 18 px              | 14 px, 600 | **Standar**                                                 |
| Large  | 52 px  | 24 px              | 16 px, 600 | Aksi tunggal halaman (login)                                |

Radius 10 px, gap ikon–label 8 px, `white-space: nowrap`.

### 9.3 Tombol dengan ikon

- Ikon **kiri** untuk aksi (“Unduh CSV”, “Ganti foto”, “Periksa ulang”), ikon **kanan** untuk dropdown (“15 menit ▾”).
- Tombol hanya-ikon: 44 × 44 px, radius 12 px, `aria-label` + tooltip; state default/hover/pressed/focus/disabled sama dengan secondary. Varian “aktif/terpilih” memakai latar primary tint dan border primary text.

## 10. Kontrol formulir

### 10.1 Input teks

Anatomi: **label** (14 px, 600, selalu terlihat; tanda wajib `*` berwarna danger) → **input** → **teks bantuan** atau **pesan error** (13 px).

| State      | Spesifikasi                                                                                                        |
| ---------- | ------------------------------------------------------------------------------------------------------------------ |
| Default    | Tinggi min 44 px, padding 0 14 px, radius 10 px, latar input, border 1 px `--color-border-control`, teks 15 px 500 |
| Hover      | Border berubah ke `--color-text`                                                                                   |
| Focus      | Outline 2 px primary text, offset 1 px; border primary text                                                        |
| Terisi     | Sama dengan default, teks penuh                                                                                    |
| Error      | Border dan outline danger; pesan error dengan ikon di bawah, `aria-invalid="true"`, `aria-describedby` ke pesan    |
| Hanya baca | Latar surface 2, teks muted, kursor `not-allowed`; tetap terbaca pembaca layar                                     |
| Nonaktif   | Seperti hanya baca dan `disabled`; hindari bila informasi masih perlu dibaca                                       |

Aturan:

- Placeholder hanya contoh format (“contoh: +62 812 3456 7890”), **bukan** pengganti label.
- Validasi muncul saat **blur** atau saat kirim, bukan saat mengetik; pesan hilang begitu nilai valid.
- Field angka memakai `inputMode="decimal"` dan unit disebut di label (“Suhu (°C)”).
- Teks input 15 px (≥ 16 px di mobile tidak diwajibkan, tetapi login tetap 16 px agar Safari iOS tidak memperbesar halaman).

### 10.2 Dropdown

- Pemicu setinggi 44 px, minimal lebar 168 px, border `--color-border-control`, chevron di kanan berotasi 180° saat terbuka.
- Daftar: lebar 240 px, maks tinggi 440 px dengan scroll, latar menu, radius 12 px, bayangan popup.
- Bagian (mis. **MENIT**, **JAM**) memakai header overline yang bisa dilipat; item 44 px, 15 px 500.
- Item terpilih: latar primary `#0F766E`, teks putih 600. Escape menutup dan mengembalikan fokus ke pemicu; panah atas/bawah berpindah item.

### 10.3 Checkbox, radio, switch

- Checkbox dan radio 20 px dengan `accent-color: #0F766E`; area klik mencakup label (baris min 44 px).
- Switch 44 × 26 px, thumb 20 px putih; mati = latar muted, hidup = teal 700; disabled opacity 0,5.
- **Switch hanya untuk pengaturan yang langsung berlaku** (mis. audio notifikasi). Pilihan yang menunggu tombol simpan memakai checkbox.

## 11. Umpan balik

### 11.1 Chip status dan badge

Status = ikon/titik + teks + warna.

| Komponen          | Spesifikasi                                                                                                                                                                      |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chip status       | Min 44 px, padding 0 14 px, radius 12 px, border 1 px; varian success/danger/warning/info (§5.3). Contoh: “● Online · ESP32-001”, “● Offline”, “⚠ Di luar acuan”, “Siap dimulai” |
| Badge peran       | Pill 22 px, latar primary tint, teks primary 12 px 600 (“Admin”)                                                                                                                 |
| Badge “Di grafik” | Pill 24 px, border warna sensor, teks unit sensor, ikon centang                                                                                                                  |
| Badge jumlah      | Min 20 × 20 px, pill, latar `#DC2626`, teks putih 11 px 700; di atas 9 ditulis “9+”                                                                                              |
| Pill netral       | 12 px 600, latar surface 2, border, teks label (“Terkunci”)                                                                                                                      |

### 11.2 Banner

- Padding 12 × 16 px, radius 12 px, border 1 px, teks 14 px 500, ikon di kiri.
- Empat varian status (§5.3). `role="status"` untuk info/sukses/peringatan, `role="alert"` untuk error.
- Teks menjelaskan **apa yang terjadi** dan **langkah berikutnya**:
  - Sukses: “Perubahan profil berhasil disimpan.”
  - Info: “Kalibrasi tahap 1 dan 2 selesai. Tahap 10 siap dimulai.”
  - Peringatan: “Suhu rata-rata udang 8,88 °C di atas acuan 3–5 °C.”
  - Bahaya: “Perangkat offline. Menampilkan data tersimpan.”

### 11.3 Tooltip grafik

Lebar 212 px, radius 10 px, padding 8 × 14 px, latar `--color-bg-inverse`. Baris 1: waktu (13 px, teks inverse muted). Baris 2: nilai + unit (17 px, teks inverse). Contoh: “16 Sep 2026 06:28” / “2.324 ADC”. Muncul saat pointer di atas grafik **dan** saat fokus keyboard pada titik data.

## 12. Navigasi dan menu

### 12.1 Navbar

- Tinggi 72 px, padding 0 20 px, latar surface, border 1 px, radius 16 px, grid tiga kolom `1fr auto 1fr`: logo (kiri) · tautan utama (tengah) · utilitas (kanan).
- Tautan utama: min 44 px, padding 0 18 px, 15 px 600, teks label. Hover: latar hover. **Aktif: latar primary tint + teks primary + garis bawah 3 px**, `aria-current="page"`.
- Utilitas kanan (gap 10 px): pemilih bahasa (bendera 28 × 20 px + nama bahasa), tombol tema matahari/bulan, lonceng notifikasi dengan badge jumlah, pemicu akun (avatar 30 px + email).
- Navbar ini menggantikan header v1 (brand teks + daftar chamber horizontal); daftar chamber dipindah ke halaman “Daftar chamber”.

### 12.2 Tab

Tinggi 44 px, 14 px 600, teks muted; terpilih = teks primary + **garis bawah 3 px**; hover = teks utama. Hitungan di tab memakai pill 20 px. Pola ARIA tabs lengkap: `role="tablist"`/`tab`/`tabpanel`, panah kiri/kanan berpindah tab.

### 12.3 Menu

| Menu       | Lebar  | Isi                                                                                                   |
| ---------- | ------ | ----------------------------------------------------------------------------------------------------- |
| Akun       | 288 px | Kepala (avatar 44 px, email, badge peran) · divider · Edit profil · divider · **Keluar**              |
| Bahasa     | 320 px | Judul · opsi 52 px (bendera 34 × 24 px + nama), opsi terpilih berlatar tint dengan centang            |
| Notifikasi | 400 px | Judul + “Tandai semua dibaca” · tab Semua/Belum dibaca · daftar (maks 400 px, scroll) · “Lihat semua” |

- Semua menu: latar menu, border menu, radius 14 px, padding 6 px, bayangan popup, item 44 px, 15 px 500, radius 10 px.
- **Aksi destruktif** (Keluar) berwarna danger, hover danger tint, dan dipisah divider.
- Item notifikasi: ikon 36 px berlatar warna status, judul 14 px (700 bila belum dibaca), deskripsi 13 px muted, waktu 12 px; belum dibaca = latar `--color-bg-unread` + titik 10 px primary + teks tersembunyi “belum dibaca”.
- Keyboard: fokus ke item pertama saat dibuka, panah atas/bawah, Home/End, Escape menutup dan mengembalikan fokus, klik di luar menutup.

### 12.4 Avatar

Inisial putih 700 pada lingkaran teal 700; foto (`object-fit: cover`) menggantikan inisial. Ukuran **30** (navbar), **44** (kepala menu), **56** (kartu), **96** (edit profil).

## 13. Tampilan data

### 13.1 Kartu sensor

**Satu kartu = satu sensor.** Lima kartu dalam grid 5 kolom (≤ 1280 px: 3 kolom; ≤ 760 px: 2 kolom), gap 16 px.

| Bagian           | Spesifikasi                                                                                                                   |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Wadah            | `<button>`, padding 16 px, min tinggi 168 px, radius 16 px, latar tint sensor, border 1 px, **border atas 4 px warna sensor** |
| Baris atas       | Ikon 40 × 40 px radius 12 px berlatar warna sensor · badge “Lihat grafik” / “✓ Di grafik”                                     |
| Nama             | 17 px 700 (“MQ-136”)                                                                                                          |
| Gas / keterangan | 13 px muted (“Hidrogen sulfida (H₂S)”)                                                                                        |
| Nilai            | 36 px 700 + unit 15 px 600 warna teks unit sensor (“971 ADC”, “52,4 % RH”, “30,6 °C”)                                         |
| Meta             | 13 px muted (“Nilai ADC mentah”, “Sensor DHT22”)                                                                              |
| Hover            | Border berubah ke warna sensor                                                                                                |
| Terpilih         | Border warna sensor + **cincin 2 px** warna sensor + badge “✓ Di grafik”, `aria-pressed="true"`                               |
| Kosong           | Nilai `--` (bukan 0), meta menjelaskan sebab                                                                                  |

Unit gas adalah **ADC** (nilai mentah), bukan ppm. Kelembapan **% RH**, suhu **°C**.

### 13.2 Tile statistik

Latar surface 2, border 1 px, radius 12 px, padding 12 × 16 px. Label 13 px 600 muted · nilai 22 px 700 · keterangan 13 px muted. Contoh: Terakhir “2.324 ADC — Pukul 13:07:40 WIB”; Terendah “2.298 ADC — 13:03:12”; Perubahan “+0,4% — Dibanding awal rentang”. Grid 5 kolom (≤ 1280 px: 3; ≤ 760 px: 2).

### 13.3 Pola grafik

| Aturan        | Spesifikasi                                                                                          |
| ------------- | ---------------------------------------------------------------------------------------------------- |
| Jumlah seri   | **Satu grafik per sensor**; pilih sensor lewat kartu sensor                                          |
| Rasio         | 4 : 1, lebar penuh panel                                                                             |
| Garis         | 2,5 px, warna sensor, sambungan membulat; tipe linear                                                |
| Area          | Warna sensor dengan opasitas 14% (gelap 22%)                                                         |
| Penanda       | Titik min, maks, dan nilai terakhir (lingkaran isi surface, garis 2,5 px warna sensor) + label nilai |
| Rata-rata     | Garis putus-putus 6/5, warna label                                                                   |
| Grid          | Horizontal, 1 px warna border; vertikal putus-putus 2/5 opasitas 55%                                 |
| Sumbu Y       | Nilai + unit, **5 tick bernilai bulat**, judul sumbu berputar −90°                                   |
| Sumbu X       | Jam WIB; tanggal di baris kedua saat berganti hari                                                   |
| Hover         | Garis bidik + tooltip (§11.3) + chip nilai di sumbu Y dan chip waktu di sumbu X                      |
| Data kosong   | Garis terputus (tidak menyambung melewati null)                                                      |
| Fase baseline | Area arsiran untuk 120 detik awal pengujian (halaman hasil)                                          |
| Alternatif    | Tombol “Grafik / Tabel” menampilkan data yang sama sebagai tabel (aksesibilitas)                     |

Mode **Live** (jendela berjalan) dan **Riwayat** (jendela tersemat) tetap dibedakan seperti v1; Live tidak berarti perangkat online.

### 13.4 Tabel

Header overline 12 px uppercase muted, border bawah 1 px; sel padding 9 × 8 px; angka rata kanan dan tabular; baris terakhir tanpa border. Kode/ID dalam JetBrains Mono 12 px muted. Tabel lebar menggulir di dalam wadahnya sendiri, tidak melebarkan halaman.

## 14. Formulir bertahap dan pencatatan batch

### 14.1 Stepper tahap

Wizard batch baru memiliki **lima tahap**: Keberangkatan → Pembelian → Kedatangan → Pengujian suhu ruang → Pengujian dalam chiller.

- Daftar 5 kolom, gap 12 px; tiap item tombol min tinggi 68 px, padding 12 × 14 px, radius 14 px, latar surface, border 1 px.
- Penanda **selalu berupa nomor tahap** (lingkaran 34 px), tanpa ikon centang. Status dibedakan warna **dan** teks:

| Status           | Warna            | Teks di bawah nama |
| ---------------- | ---------------- | ------------------ |
| Belum diisi      | Abu (surface 2)  | “Belum diisi”      |
| Belum disimpan   | Biru muda (tint) | “Belum disimpan”   |
| Terisi           | Hijau (success)  | “Terisi”           |
| Perlu dilengkapi | Merah (danger)   | “Perlu dilengkapi” |
| Aktif            | Cincin teal 2 px | ditambah “· aktif” |

- Tahap aktif diberi `aria-current="step"`.
- Aksi hanya **“Simpan & lanjut”** (primary) dan **“Kembali”** (secondary). Tidak ada simpan sementara atau tombol selesaikan di samping.
- Petunjuk di bawah tombol: “Lengkapi N tahap lagi untuk melengkapi batch.”

### 14.2 Input suhu per ekor

- Tabel empat kolom: Udang · Suhu (°C) · Foto dokumentasi · Caption foto.
- Suhu diisi satu per satu untuk tiap udang; tiap baris punya tombol “Unggah” foto dan caption otomatis (`suhu-udang1-tahap1-sr`).
- Baris **Rata-rata** dihitung otomatis dan hanya-baca (“Otomatis dari 4 pengukuran.”).
- Baris **Berat total** satu input + foto (`berat-udang1-tahap1-sr`).

### 14.3 Foto dan caption

- Satu area unggah untuk banyak foto. Tiap foto punya pratinjau, kolom caption, dan tombol hapus berlabel.
- Tombol “Tambah foto” (secondary). Di ponsel tetap tersedia dua sumber: galeri dan kamera (pola `capture` dari v1 dipertahankan).
- Format caption: `kegiatan-udang<no>-tahap<no>-sr/sd` (sr = suhu ruang, sd = suhu dingin) — panduan, bukan validasi.
- Kanvas menulis “JPG, PNG, atau WebP, maksimal 2 MB”; ini **berbeda** dari aturan aplikasi saat ini — lihat §18, temuan A4.

### 14.4 Alur kalibrasi dan pengambilan data

Dari artboard detail batch dan ambil data:

1. **Persiapan sesi** — pilih chamber (perangkat jadi pilihan awal sesi baru).
2. **Kalibrasi tahap 1 · Chamber tertutup** — status “Siap dimulai”; tutup chamber dan diamkan sensor sampai hitungan habis.
3. **Kalibrasi tahap 2 · Chamber dibuka** — “Terkunci” sampai tahap 1 selesai; ukur suhu dan timbang udang.
4. **Ambil data tahap 10** — terbuka setelah kedua kalibrasi selesai; mode **Rekam langsung** atau **Rentang waktu tertentu**; durasi default 15 menit (1–120).
5. **Hasil per tahap** — jadwal timepoint H0, H6, …, H48; tabel per tahap dengan aksi **Hasil · Edit · Hapus**; halaman hasil menampilkan durasi, berat, suhu udang, total pembacaan, grafik per sensor dengan arsiran baseline, dan ringkasan min/maks/rata-rata.

Acuan suhu: suhu ruang 25 ± 2 °C (23–27 °C); suhu dingin/cool box sesuai aturan dataset. Nilai acuan bersumber dari `src/shared/dataset/dataset.ts` dan `src/features/batches/model/batch-wizard.ts`; desain hanya menampilkannya.

## 15. Pola halaman

Artboard pada kanvas (semua memakai navbar §12.1, padding halaman §7.1, dan token tema yang sama):

| Kelompok                         | Artboard                                                                                  | Lebar desain |
| -------------------------------- | ----------------------------------------------------------------------------------------- | ------------ |
| 1 · Dashboard & akun             | Dashboard (grafik per sensor), Edit profil, Masuk (login)                                 | 1920         |
| 2 · Chamber                      | Daftar chamber, Tambah chamber                                                            | 1440         |
| 3 · Batch                        | Batch — daftar, Batch baru (5 tahap) + kondisi tiap tahap 1–5                             | 1440         |
| 4 · Detail batch                 | Ringkasan data, Foto dokumentasi (galeri), Suhu ruang, Suhu dingin, Hasil pengujian SR/SD | 1440         |
| 5 · Kalibrasi & pengambilan data | Suhu ruang (kalibrasi selesai), Ambil data tahap 10 — rekam langsung / rentang waktu      | 1440         |
| 6 · Edit tahap                   | Edit tahap — suhu ruang / suhu dingin                                                     | 1440         |
| 7 · Design system                | Design System, Aset visual panel masuk                                                    | 1920         |

Pola umum:

- Lebar konten maksimum 1280 px untuk halaman formulir, 1440 px untuk dashboard/design system, `margin: 0 auto`.
- Halaman formulir: grid `minmax(0,1fr) 340px` (form + panel tips); di ≤ 1100 px menjadi satu kolom.
- Tautan kembali (“← Semua batch”, “← Kembali ke Suhu ruang”) di atas judul, min 44 px.
- Kepala halaman detail: ID batch (mono) + chip status + tanggal + aksi kanan (“Kunci batch”, “Unduh CSV”).

## 16. Prinsip aksesibilitas dan UX

| Prinsip                  | Aturan                                                                                                  |
| ------------------------ | ------------------------------------------------------------------------------------------------------- |
| Kontras & keterbacaan    | Teks minimal 13 px, kontras ≥ 4,5:1. Angka data memakai `tabular-nums`                                  |
| Target sentuh            | Semua kontrol interaktif minimal 44 × 44 px, jarak antartarget ≥ 8 px                                   |
| Status bukan hanya warna | Selalu pasangkan warna dengan ikon, teks, atau pola                                                     |
| Fokus terlihat           | Outline 2 px primary dengan offset 2 px pada setiap elemen interaktif                                   |
| Aksi destruktif          | Berwarna danger, dipisah divider, dan meminta **konfirmasi bernama** (sebut objeknya: “Hapus tahap 9?”) |
| Dwibahasa & tema         | Semua teks lewat kamus Indonesia/English; mode terang dan gelap memakai token yang sama                 |

Tambahan dari audit (berlaku untuk implementasi):

- Elemen interaktif memakai elemen asli: `<button>`, `<a href>`, `<input>` + `<label>`. Kartu sensor yang bisa dipilih adalah `<button aria-pressed>`.
- Dialog: `role="dialog"`/`alertdialog`, `aria-modal`, judul dan deskripsi terhubung, **focus trap**, fokus kembali ke pemicu, scroll halaman dikunci, Escape menutup. Satu primitive dialog untuk semua modal.
- Notifikasi otomatis memakai live region `polite`; error kritis `assertive`.
- `html lang` mengikuti bahasa terpilih (`id` / `en`).
- Grafik selalu punya tabel alternatif dan ringkasan teks (min/maks/rata-rata).

## 17. UX writing, angka, dan waktu

| Topik          | Aturan redesain                                                                                             |
| -------------- | ----------------------------------------------------------------------------------------------------------- |
| Kalimat        | Sentence case di semua tombol, judul, dan label; uppercase hanya untuk overline/header tabel                |
| Tombol         | Kata kerja + objek: “Simpan perubahan”, “Unduh CSV”, “Hapus tahap 9”, “Ambil data sesi”                     |
| Proses         | Kata kerja proses tanpa elipsis ganda: “Menyimpan”, “Memuat”, “Menghapus”                                   |
| Angka tampilan | Format `id-ID`: pemisah ribuan titik, desimal koma (“2.324 ADC”, “52,4 % RH”, “+0,4%”)                      |
| Pembulatan     | Suhu/kelembapan 1 desimal; ADC kartu tanpa desimal; ringkasan hasil 2 desimal                               |
| Unit           | ADC, % RH, °C, g, cm, ekor — satu istilah per besaran (bukan campuran %, %RH, “Kel”)                        |
| Kosong         | `--` untuk nilai sensor yang tidak ada; `—` untuk field pencatatan yang belum diisi                         |
| Waktu          | Semua waktu ditampilkan dalam **WIB** dengan `timeZone: 'Asia/Jakarta'` eksplisit; jam dalam JetBrains Mono |
| Tanggal pendek | “Jum, 6 Nov 26”; panjang “6 November 2026”                                                                  |
| Istilah teknis | Ganti istilah Inggris v1 (Fresh, Stale, Poller OK, Degraded) dengan kamus dua bahasa                        |

## 18. Temuan audit dan keputusan terbuka

Hasil pemeriksaan kanvas terhadap best practice dan kode saat ini. Butir bertanda **Keputusan** perlu disepakati sebelum implementasi.

| ID  | Temuan                                                                                                                                                               | Dampak                                                      | Usulan                                                                                                                         |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| A1  | Tautan kembali (“← Kembali …”) berwarna primary 700 langsung di latar page: **4,0:1**                                                                                | Gagal WCAG 1.4.3 untuk teks 14 px                           | Pakai teal 800 `#115E59` untuk teks primary di page (≈ 5,6:1), atau letakkan tautan di surface                                 |
| A2  | Border chip/banner warning mustard 500 hanya 2,3:1 terhadap surface                                                                                                  | Batas chip sulit terlihat (dekoratif, bukan wajib)          | Boleh dipertahankan karena status juga ditandai latar + ikon + teks; jangan pakai mustard 500 untuk teks                       |
| A3  | Logo mode gelap belum ada sebagai aset di `public/`                                                                                                                  | Navbar gelap akan memakai logo gelap di latar gelap         | Ekspor versi gelap dari sumber logo, sebaiknya SVG                                                                             |
| A4  | **Keputusan:** kanvas menulis foto maks 2 MB (JPG/PNG/WebP); aplikasi menerima JPG/JPEG/PNG tanpa batas keras, peringatan di atas 5 MB, server menolak di atas 50 MB | Teks UI bisa bertentangan dengan perilaku server            | Teks UI harus mengikuti aturan yang benar-benar diterapkan; ubah aturan lewat kode dan dokumen v1 dulu, bukan lewat salinan UI |
| A5  | **Keputusan:** kanvas meminta “Gunakan titik untuk desimal, mis. 478.5” di input, sementara tampilan memakai koma                                                    | Dua konvensi desimal dalam satu layar                       | Terima koma dan titik di input (normalisasi saat parse), tampilkan koma; hapus instruksi “gunakan titik”                       |
| A6  | Kanvas memuat font Sora tetapi tidak memakainya                                                                                                                      | Unduhan font sia-sia                                        | Jangan sertakan Sora                                                                                                           |
| A7  | Kanvas memuat font dari Google Fonts                                                                                                                                 | Bertentangan dengan keputusan proyek (font di-host sendiri) | Self-host IBM Plex Sans (sudah ada) dan JetBrains Mono                                                                         |
| A8  | Badge jumlah 11 px dan overline 12 px di bawah batas 13 px                                                                                                           | Pengecualian kecil                                          | Dibatasi hanya untuk dua pola itu (sudah tertulis di §6.2)                                                                     |
| A9  | **Keputusan:** wizard 5 tahap dan alur kalibrasi/tahap 10 mengubah model data batch v1 (3 tahap)                                                                     | Bukan perubahan gaya saja                                   | Perlu ADR baru di `handbook/adr/` sebelum UI wizard dibangun                                                                   |
| A10 | Tombol tema hanya mengganti atribut; pilihan belum ditentukan tempat simpannya                                                                                       | Tema bisa berkedip saat muat                                | Simpan di cookie, set `data-theme` di server render agar tidak ada kedipan                                                     |

## 19. Rencana migrasi

Urutan yang menjaga aplikasi tetap bisa dipakai di setiap langkah:

1. **Token** — salin isi [design-system-redesign.css](design-system-redesign.css) ke `src/app/globals.css` dan petakan ke `@theme inline` Tailwind 4 (mis. `--color-surface: var(--color-bg-surface)`), hapus alias Geist dan `font-family: Arial`.
2. **Font** — muat IBM Plex Sans di layout global (bukan hanya `/login`) dan tambahkan JetBrains Mono, keduanya lewat `next/font/local`.
3. **Primitive komponen** — Button, IconButton, Input, Select, Checkbox, Switch, Chip, Badge, Banner, Menu, Dialog, Tabs, Avatar di `src/components/ui/`, masing-masing dengan varian dan state di §9–§12.
4. **Shell** — navbar baru, pemilih bahasa, tombol tema; hapus gradasi latar dan orb di `src/app/layout.tsx`.
5. **Monitoring** — SensorCard dan MetricCard v1 diganti satu kartu sensor (§13.1); ChartPanel menjadi grafik per sensor (§13.3) dengan tabel alternatif.
6. **Pencatatan** — stepper 5 tahap dan alur kalibrasi setelah ADR A9 disepakati.
7. **Verifikasi** — cek computed style font, kontras tiap tema, target sentuh, keyboard, dan reduced motion di setiap halaman; perbarui dokumen ini bila ada nilai yang berubah.

Selama migrasi, halaman yang belum dimigrasi tetap mengikuti [design-system.md](design-system.md).

## 20. Pemeliharaan

- Kanvas desain adalah sumber nilai visual; [design-system-redesign.css](design-system-redesign.css) dan dokumen ini wajib diperbarui pada perubahan yang sama ketika nilai kanvas berubah.
- Setiap pasangan warna baru dihitung kontrasnya dan ditambahkan ke §5.6.
- Setelah redesain diterapkan, isi [design-system.md](design-system.md) diganti dengan kondisi baru dan dokumen ini diarsipkan atau digabung — jangan biarkan dua dokumen menyatakan hal yang berbeda sebagai kondisi saat ini.

### Riwayat dokumen

| Versi | Tanggal         | Perubahan                                                                                                                                                                                                        |
| ----- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2.0   | 8 Desember 2026 | Spesifikasi redesain dari artboard “Design System” kanvas redesain: token dua tema, palet sensor Okabe-Ito, tipografi IBM Plex Sans + JetBrains Mono, komponen, pola halaman, audit kontras, dan rencana migrasi |
