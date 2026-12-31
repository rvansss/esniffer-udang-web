# Design System E-Sniffer

Dokumentasi antarmuka yang diimplementasikan pada web monitoring dan pencatatan dataset udang.

| Metadata               | Keterangan                                                                      |
| ---------------------- | ------------------------------------------------------------------------------- |
| Versi dokumen          | 1.2 (dashboard chamber v2 mobile-first: §4.3–§4.4, §5.5, §8.5, §11.3–§11.4.6, §11.8, §13.4, §19.4) |
| Tanggal analisis       | 30 Oktober 2026; dashboard v2 diperbarui 14 Desember 2026                       |
| Basis kode             | Checkout lokal, commit `66ed478`                                                |
| Status                 | Dokumentasi kondisi saat ini (_as implemented_)                                 |
| Bahasa antarmuka utama | Bahasa Indonesia; beberapa istilah teknis berbahasa Inggris                     |
| Teknologi antarmuka    | Next.js 16.3.8 App Router, React 19.2.8, TypeScript, Tailwind CSS 4, Recharts 3 |
| Lokasi dokumen         | `handbook/`; arsip penelitian dan eksperimen tetap lokal                        |

## Daftar isi

1. [Tujuan, ruang lingkup, dan metode](#1-tujuan-ruang-lingkup-dan-metode)
2. [Identitas dan prinsip desain](#2-identitas-dan-prinsip-desain)
3. [Struktur folder dan arsitektur antarmuka](#3-struktur-folder-dan-arsitektur-antarmuka)
4. [Fondasi dan arsitektur token](#4-fondasi-dan-arsitektur-token)
5. [Color palette](#5-color-palette)
6. [Font dan typography](#6-font-dan-typography)
7. [Spacing dan ukuran](#7-spacing-dan-ukuran)
8. [Layout, grid, dan responsive behavior](#8-layout-grid-dan-responsive-behavior)
9. [Surface, border, radius, dan elevation](#9-surface-border-radius-dan-elevation)
10. [Ikon, identitas visual, dan gambar](#10-ikon-identitas-visual-dan-gambar)
11. [Katalog komponen](#11-katalog-komponen)
12. [Form dan validasi](#12-form-dan-validasi)
13. [Visualisasi data dan aturan penyajian angka](#13-visualisasi-data-dan-aturan-penyajian-angka)
14. [Status, feedback, dan notifikasi](#14-status-feedback-dan-notifikasi)
15. [Pola halaman dan alur interaksi](#15-pola-halaman-dan-alur-interaksi)
16. [Motion dan microinteraction](#16-motion-dan-microinteraction)
17. [Accessibility](#17-accessibility)
18. [UX writing dan lokalisasi](#18-ux-writing-dan-lokalisasi)
19. [Panduan penggunaan dan pengembangan](#19-panduan-penggunaan-dan-pengembangan)
20. [Temuan dan rekomendasi standardisasi](#20-temuan-dan-rekomendasi-standardisasi)
21. [Pemeliharaan dan referensi sumber](#21-pemeliharaan-dan-referensi-sumber)

## 1. Tujuan, ruang lingkup, dan metode

Dokumen ini menjadi acuan untuk memahami dan melanjutkan tampilan E-Sniffer tanpa kehilangan pola visual yang sudah digunakan. Cakupannya meliputi fondasi visual, komponen, status interaksi, layout, penyajian data sensor, pencatatan batch, dan batasan implementasi.

Analisis dilakukan melalui:

- Penelusuran struktur proyek, layout global, CSS, halaman, komponen, aset, dan formatter data.
- Pembacaan dokumentasi Next.js yang tersedia di `node_modules/next/dist/docs/` sesuai instruksi proyek.
- Pemeriksaan render browser lokal, termasuk computed style untuk memastikan font, ukuran, warna, dan radius yang benar-benar diterapkan.
- Pemeriksaan tampilan desktop pada viewport 1440 × 1000 dan pemeriksaan terbatas pada viewport mobile 390 × 844.

Halaman yang menjadi cakupan adalah `/`, `/login`, `/chamber/[chamberId]`, `/batches`, `/batches/new`, dan `/batches/[batchId]`. Dashboard lokal memiliki data historis dan perangkat offline saat pemeriksaan. Kondisi ini memengaruhi isi status dan grafik, bukan definisi gaya komponen.

| Cakupan pemeriksaan browser                                              | Hasil/batas pemeriksaan                                                                                                                         |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Desktop: login, dashboard chamber, daftar batch, langkah awal wizard     | Konten berhasil dirender dan ditinjau secara visual                                                                                             |
| Computed style login                                                     | Font, ukuran, line-height, bobot, warna, radius, dan gradasi diperiksa                                                                          |
| Mobile 390px                                                             | Login dan keadaan loading detail diperiksa; belum menjadi verifikasi penuh seluruh halaman mobile                                               |
| Detail batch berisi data, modal riwayat, dan grafik historis berisi seri | Spesifikasi ditelusuri dari kode; percobaan navigasi otomatis lanjutan tidak selesai, sehingga hasil visual lengkap tidak diklaim terverifikasi |
| State mutasi, notifikasi otomatis, error tertentu                        | Ditelusuri dari kode tanpa menjalankan seluruh aksi bisnis                                                                                      |

**Cara membaca spesifikasi:**

| Jenis informasi      | Makna                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------- |
| Implementasi         | Nilai atau perilaku yang ditemukan dalam source code                                              |
| Hasil render         | Perilaku yang juga diperiksa pada browser lokal                                                   |
| Pemetaan dokumentasi | Nama/peran yang dipakai dalam dokumen untuk menjelaskan pola; belum tentu merupakan token di kode |
| Rekomendasi          | Usulan perapian; belum menjadi bagian implementasi saat ini                                       |

Dokumen ini tidak mengubah komponen, CSS, konfigurasi, ataupun data bisnis. Pemeriksaan visual bukan audit menyeluruh untuk seluruh perangkat, browser, atau kombinasi status aplikasi. Source code checkout lokal menjadi acuan; kesetaraan dengan deployment produksi tidak diasumsikan.

## 2. Identitas dan prinsip desain

### 2.1 Identitas produk

E-Sniffer adalah antarmuka monitoring telemetri sensor gas dan kondisi lingkungan chamber, serta pencatatan batch sampel udang. Header menggunakan nama **E-Sniffer**, monogram **eS**, dan label **IoT Telemetry**. Judul metadata aplikasi adalah **E-Sniffer Dashboard**.

Karakter visual yang terlihat:

- Latar gelap dengan gradasi biru dan indigo.
- Panel transparan dengan blur, border putih tipis, dan bayangan.
- Aksen cyan untuk monitoring, navigasi chamber, dan aksi terkait perangkat.
- Aksen emerald untuk pencatatan, penyelesaian alur, dan keberhasilan.
- Angka sensor berukuran besar, label ringkas, serta badge teknis berhuruf kapital.

### 2.2 Prinsip yang disimpulkan dari antarmuka

Prinsip berikut merupakan interpretasi pola implementasi, bukan pedoman merek formal yang sudah terpisah di repository.

| Prinsip                                | Penerapan yang terlihat                                                                       |
| -------------------------------------- | --------------------------------------------------------------------------------------------- |
| Data menjadi pusat perhatian           | Nilai suhu dan kelembaban besar; grafik menempati dua kolom dashboard desktop                 |
| Status dibuat eksplisit                | Koneksi perangkat, kesegaran data, dan kondisi pengambilan data memiliki indikator tersendiri |
| Transparansi informasi                 | Nilai kosong ditulis `--` atau `—`; grafik memutus garis pada data kosong                     |
| Konsistensi permukaan                  | Header, kartu, form, dan panel memakai border putih transparan serta sudut membulat           |
| Hierarki aksi berdasarkan konteks      | Cyan dominan pada monitoring; emerald dominan pada pencatatan                                 |
| Proses panjang dipecah menjadi langkah | Wizard batch memiliki tiga tahap, progress bar, validasi, dan pemulihan draf                  |

## 3. Struktur folder dan arsitektur antarmuka

### 3.1 Peta direktori

```text
esniffer-udang-web/
├── app/
│   ├── layout.tsx                  # Shell global, header, footer, latar
│   ├── globals.css                 # Import Tailwind, warna dasar, alias font
│   ├── page.tsx                    # Pengarah awal dan state pemuatan/kosong/gagal
│   ├── login/page.tsx              # Autentikasi
│   ├── chamber/[chamberId]/page.tsx # Dashboard telemetri
│   ├── batches/
│   │   ├── page.tsx                # Daftar batch menurut sumber/pasar
│   │   ├── new/page.tsx            # Wizard tiga tahap
│   │   └── [batchId]/page.tsx      # Data batch, foto, grup, dan sesi
│   ├── api/                       # Endpoint; bukan komponen visual
│   └── uploads/[...path]/route.ts  # Penyajian berkas unggahan
├── components/
│   ├── auth/AuthProvider.tsx       # State autentikasi dan akses API
│   ├── layout/
│   │   ├── Header.tsx
│   │   └── NotificationBell.tsx
│   ├── (dashboard v2 → src/features/chambers/components/dashboard/, §11.3)
│   ├── chambers/CreateChamberModal.tsx
│   └── ui/
│       ├── ConfirmModal.tsx
│       ├── SuccessNotice.tsx
│       └── icons.tsx
├── hooks/                         # Pengambilan latest dan stream chamber
├── lib/                           # Auth, API, validasi wizard, draf, database
├── src/shared/                        # Unit sensor, tipe, aturan dataset, waktu/status
├── public/                        # Foto perangkat, SVG, audio, unggahan
├── prisma/                        # Model data, migrasi, seed
├── src/worker/                        # Ingestion MQTT dan pemrosesan telemetri
├── test/                          # Unit, API, database, dan end-to-end
├── deploy/ dan docker/            # Infrastruktur deployment
├── docs/ dan diki/                # Dokumentasi lokal, diabaikan Git saat ini
└── DESIGN_SYSTEM.md               # Dokumen ini
```

Folder firmware seperti `E_Sniffer_ESP32/` dan `esniffer_esp32_nextion/` mendukung perangkat, tetapi tidak mendefinisikan gaya web. Direktori `exports/`, `graphify-out/`, dan `visual references/` bukan sumber styling runtime aplikasi.

### 3.2 Lapisan tanggung jawab

| Lapisan          | Sumber                                      | Tanggung jawab desain                                       |
| ---------------- | ------------------------------------------- | ----------------------------------------------------------- |
| Global           | `src/app/layout.tsx`, `src/app/globals.css` | Latar, lebar halaman, padding, font dasar, header/footer    |
| Halaman          | `app/**/page.tsx`                           | Susunan section, grid, form, alur batch/chamber             |
| Komponen bersama | `components/`                               | Pengulangan kartu, dialog, notifikasi, grafik, ekspor       |
| Data presentasi  | `src/shared/`, sebagian `lib/`              | Label satuan, format waktu, format angka, validasi          |
| Data runtime     | `hooks/`, `components/auth/`                | Kondisi loading, error, cached, autentikasi, pembaruan data |

Styling terutama berupa kelas Tailwind langsung di TSX. Wizard dan detail batch juga memakai konstanta lokal seperti `inputCls`, `cardCls`, `btnPrimary`, dan `btnGhost`. Komponen Button, Input, Badge, Card, dan Dialog generik dengan varian terpusat belum tersedia. Tidak ada dependency shadcn/Radix pada `package.json` yang dianalisis.

## 4. Fondasi dan arsitektur token

### 4.1 Token yang sudah ada

`src/app/globals.css` mendefinisikan:

```css
:root {
  --background: #ffffff;
  --foreground: #171717;
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}

@media (prefers-color-scheme: dark) {
  :root {
    --background: #0a0a0a;
    --foreground: #ededed;
  }
}
```

Nilai tersebut adalah deklarasi yang sudah ada. Namun, tampilan aplikasi terutama ditentukan wrapper gradasi pada `src/app/layout.tsx` dan kelas warna komponen. Aplikasi belum memiliki dua tema visual lengkap yang berpindah antara light dan dark. Media query di atas hanya mengganti token dasar; panel dan latar utama tetap bernuansa gelap.

### 4.2 Hubungan primitive, semantic, dan component

| Tingkat   | Kondisi saat ini                                               | Contoh                                                                |
| --------- | -------------------------------------------------------------- | --------------------------------------------------------------------- |
| Primitive | Menggunakan token bawaan Tailwind dan beberapa nilai literal   | `cyan-500`, `white`, `#1e3a8a`, spacing `4`, radius `xl`              |
| Semantic  | Sebagian kecil tersedia; mayoritas masih berupa pola pemakaian | `--color-background`; cyan untuk monitoring; emerald untuk pencatatan |
| Component | Belum menjadi token CSS terpusat                               | Kelas `cardCls` di masing-masing halaman; warna modal halaman lama       |

Nama seperti _surface utama_, _teks sekunder_, dan _aksi pencatatan_ di bagian berikut adalah pemetaan dokumentasi. Jangan menganggap ada variabel seperti `--color-primary` atau `--button-bg` di implementasi sekarang.

### 4.3 Token dashboard v2

Dashboard chamber (`/chamber/[chamberId]`), daftar Kelompok (`/batches`), Kelompok baru (`/batches/new`), Detail kelompok (`/batches/[batchId]`, isi tab masih komponen lama di atas latar gelap sementara), dan Edit kelompok (`/batches/[batchId]/edit`) memakai route group `src/app/(dashboard)/` dengan navbar, font (IBM Plex Sans, JetBrains Mono untuk jam/angka), dan token warna sendiri di `src/app/(dashboard)/theme.css`. Token hanya berlaku di dalam `.v2`, jadi `/` dan `/login` tidak berubah. Komponen dashboard memakai token lewat `var(--…)`; tidak ada HEX di komponen.

| Kelompok | Token | Pemakaian |
| --- | --- | --- |
| Surface | `--bg`, `--nav`, `--st`, `--hov`, `--menu`, `--inp` | Latar halaman, kartu/panel, tile statistik, hover, menu, input |
| Teks dan garis | `--tx`, `--mu`, `--lab`, `--axis`, `--bd`, `--ctl`, `--menubd` | Teks utama, teks redup, label, sumbu grafik, border surface, border kontrol (tombol garis, select), border menu |
| Navigasi aktif | `--navon`, `--navontx` | Pilihan aktif, outline fokus |
| Koneksi | `--onbg/--onbd/--ontx`, `--offbg/--offbd/--offtx` | Chip Terhubung/Terputus, titik Terkini aktif (hijau `--onbd`) |
| Info | `--infobg/--infobd/--infotx` (terang `#ccfbf1`/`#0f766e`, gelap `#12302c`/`#2c7d72`/`#5fd9c6`) | Banner mode riwayat; aksi utamanya `BUTTON_ACTION` agar tidak menyatu dengan latar teal |
| Peringatan dan bahaya | `--wbg/--wtx/--wbd`, `--danger/--dangerbg` | Banner server/ingest/DHT, galat, badge Sensor error; banner alat offline tetap `--off*` (merah) |
| Status kelompok | `--actbg/--actbd/--acttx` (biru, "Aktif"); "Selesai" memakai `--on*` | Pil status daftar Kelompok (§11.5.1) |
| Status kesegaran | (tidak ada token di dashboard) | Kartu sensor tanpa badge dan bar zona; token `--fresh/edible/spoiled/zone-*` dihapus (§13.4) |
| Sensor | `--c`, `--t`, `--tx2`, `--ic` per kelas `.c-mq137`, `.c-mq136`, `.c-mq4`, `.c-temp`, `.c-hum` | Garis grafik, latar kartu, teks satuan, ikon di atas warna sensor (§5.5) |

**Tema.** Terang adalah bawaan; gelap aktif lewat atribut `<html data-v2-theme="dark">`. Skrip pra-paint tetap (`src/components/shell/dashboard/theme-boot.ts`, dipasang di `<head>` layout root) membaca `localStorage` kunci `esniffer.theme` sebelum lukisan pertama, sehingga pengguna tema gelap tidak melihat kilatan terang. `setTheme` menulis atribut yang sama. Bahasa (`id`/`en`) disimpan di kunci `esniffer.locale`; semua teks dashboard lewat `t()` dari `src/client/i18n/{id,en}.json`.

**Tema gelap "grafit".** Tema gelap dirancang untuk dipantau lama, bukan sebagai kebalikan tema terang:

- **Netral, bukan navy.** Latar dan surface abu-abu sangat gelap dengan sedikit rona dingin. Warna jenuh hanya dipakai untuk data (sensor) dan status, sehingga mata tidak lelah oleh latar biru jenuh.
- **Kedalaman dari tangga kecerahan.** `--bg` `#0c0e12` < `--nav` (kartu, panel, navbar) `#14171c` < `--st` (tile, menu) `#1a1e24` < `--hov` `#222730`. Bayangan hanya untuk lapisan melayang (menu, tooltip, laci).
- **Garis tenang.** `--bd` `#262b33` untuk batas surface; `--ctl` `#4a525e` untuk tombol garis dan select. Dulu tombol memakai `--mu` sebagai border sehingga terlalu terang di tema gelap; `--ctl` terang sama dengan `--mu` (`#475569`), jadi tema terang tidak berubah.
- **Teks tidak putih murni.** `--tx` `#e6e9ee` (14,8:1 di atas `--nav`), `--mu` `#9aa3b0` (7,1:1), `--axis` `#828b97` (5,2:1). Semua teks ≥ 4,5:1.
- **Kartu sensor hampir netral.** `--t` gelap = `color-mix(in srgb, var(--c) 8%, var(--nav))`: rona tipis warna sensor di atas surface, bukan blok warna penuh. Identitas sensor dibawa garis atas kartu, satuan, tombol, dan garis grafik.
- **Tooltip terangkat, tidak terbalik.** `--tipbg` gelap `#232830` (bukan terang) agar tidak menyilaukan di layar gelap.

### 4.4 Skala ukuran dashboard v2 (grid 8 pt)

Seluruh dashboard v2 memakai kelipatan 8 px; 4 px hanya untuk jarak mikro (ikon–teks di dalam badge, jarak baris nilai). Jangan menulis ukuran ganjil atau arbitrary seperti `text-[13px]`, `min-h-11`, `rounded-[10px]`, `px-3.5`, atau `py-2.5` di komponen v2 baru.

| Peran | Nilai | Kelas Tailwind |
| --- | --- | --- |
| Tinggi kontrol (tombol, select, chip, segmen) | 40 px | `h-10` (dari `controls.ts`, §11.4.4) |
| Target sentuh di laci menu mobile | 48 px | `min-h-12` |
| Radius kontrol / tile / kartu & panel | 8 / 12 / 16 px | `rounded-lg` / `rounded-xl` / `rounded-2xl` |
| Ikon di kontrol / ikon mandiri | 16 / 20 px | `CONTROL_ICON` / `size={20}` |
| Jarak dalam kelompok / antarkelompok | 8 / 24 px | `gap-2` / `gap-x-6` (hukum kedekatan) |
| Jarak antarkartu dan antarseksi | 16 px | `gap-4` |
| Padding kartu, tile, panel | 16 / 16×12 / 24×16 px (16 di ponsel) | `p-4` / `px-4 py-3` / `px-6 py-4 max-[760px]:px-4` |
| Teks: keterangan / isi & kontrol / judul kartu / judul panel / judul halaman | 12/16, 14/20, 16/24, 20/28, 24/32 px | `text-xs leading-4`, `text-sm leading-5`, `text-base leading-6`, `text-xl leading-7`, `text-2xl leading-8` |
| Angka kartu / angka tile | 28/32, 20/28 px | `text-[28px] leading-8`, `text-xl leading-7` |

Selalu pasangkan ukuran teks dengan `leading-*` kelipatan 4 px agar tinggi baris jatuh pada grid. Batas bawah teks adalah 12 px.

## 5. Color palette

### 5.1 Catatan representasi warna

Tailwind CSS 4 pada proyek ini menyimpan palette dalam **OKLCH**. Angka HEX palette Tailwind di bawah merupakan pendekatan sRGB 8-bit dari konversi browser lokal. Gunakan nama token Tailwind atau nilai OKLCH sebagai acuan implementasi, karena HEX pendekatan dapat berbeda dari palette Tailwind versi lain dan dari gamut layar yang lebih luas.

Warna yang ditulis literal sebagai HEX di source code diberi penanda **literal** dan nilainya dapat digunakan langsung. Warna dengan suffix `/20`, `/30`, dan seterusnya adalah warna dengan alpha, bukan warna solid baru.

### 5.2 Latar dan surface

| Elemen                   | Nilai/kelas implementasi                                        | Penggunaan                                                       |
| ------------------------ | --------------------------------------------------------------- | ---------------------------------------------------------------- |
| Awal gradasi halaman     | `from-slate-900`; `oklch(20.8% 0.042 265.755)`; ≈ `#0F172B`     | Sudut kiri atas latar                                            |
| Tengah gradasi halaman   | `via-[#1e3a8a]`; **literal** `#1E3A8A`                          | Area biru utama                                                  |
| Akhir gradasi halaman    | `to-indigo-950`; `oklch(25.7% 0.09 281.288)`; ≈ `#1E1A4D`       | Sudut kanan bawah latar                                          |
| Surface panel utama      | `bg-white/10`                                                   | Header, kartu utama, panel grafik, form                          |
| Surface panel sekunder   | `bg-white/5`                                                    | Kartu metrik sekunder, empty state, tombol ghost                 |
| Hover surface            | `bg-white/15` atau `bg-white/10`                                | Kartu batch, sensor, tombol netral                               |
| Surface input            | `bg-black/25`                                                   | Wizard batch; login memakai `bg-slate-100` (tema terang)         |
| Surface input perangkat  | `bg-black/40`                                                   | Form tambah chamber dan filter riwayat                           |
| Menu dan dialog tertentu | **Literal** `linear-gradient(180deg, #24407f 0%, #16295c 100%)` | Menu akun, dropdown notifikasi, konfirmasi, dialog foto/sesi     |
| Modal perangkat/riwayat  | `bg-slate-900`                                                  | Tambah chamber dan tabel riwayat                                 |
| Header tabel telemetri   | **Literal** `#0F172A`                                           | Header tabel sticky; berbeda sedikit dari `slate-900` Tailwind 4 |
| Tooltip grafik           | **Literal** `rgba(15, 23, 42, 0.95)`                            | Latar tooltip                                                    |
| Overlay                  | `bg-black/60`, `/70`, atau `/75`                                | Menggelapkan halaman di belakang modal                           |

Latar halaman menggunakan arah `bg-gradient-to-br`. Orb biru dan cyan di belakang konten menambah cahaya lembut; efek ini menjadi bagian identitas visual saat ini.

### 5.3 Palette interaktif dan semantik

| Token Tailwind | Nilai OKLCH                  | HEX sRGB ≈ | Peran yang ditemukan                      |
| -------------- | ---------------------------- | ---------- | ----------------------------------------- |
| `cyan-200`     | `oklch(91.7% 0.08 205.041)`  | `#A2F4FD`  | Teks navigasi chamber aktif               |
| `cyan-300`     | `oklch(86.5% 0.127 207.078)` | `#53EAFD`  | Label, satuan, informasi monitoring       |
| `cyan-400`     | `oklch(78.9% 0.154 211.53)`  | `#00D3F2`  | Focus ring, border aktif, orb             |
| `cyan-500`     | `oklch(71.5% 0.143 215.221)` | `#00B8DB`  | Tombol, pilihan aktif, indikator Live     |
| `blue-500`     | `oklch(62.3% 0.214 259.815)` | `#2B7FFF`  | Orb dan hover gradasi                     |
| `blue-600`     | `oklch(54.6% 0.245 262.881)` | `#155DFC`  | Ujung gradasi monogram                    |
| `emerald-200`  | `oklch(90.5% 0.093 164.15)`  | `#A4F4CF`  | Teks tombol pencatatan                    |
| `emerald-300`  | `oklch(84.5% 0.143 164.978)` | `#5EE9B5`  | Teks sukses, Online, complete             |
| `emerald-400`  | `oklch(76.5% 0.177 163.223)` | `#00D492`  | Progress bar, focus ring form, dot Online |
| `emerald-500`  | `oklch(69.6% 0.17 162.48)`   | `#00BC7D`  | Surface aksi pencatatan dan sukses        |
| `amber-300`    | `oklch(87.9% 0.169 91.605)`  | `#FFD230`  | Teks warning, stale, kualitas sensor      |
| `amber-400`    | `oklch(82.8% 0.189 84.429)`  | `#FFB900`  | Dot status peringatan dan mode Riwayat    |
| `amber-500`    | `oklch(76.9% 0.188 70.08)`   | `#FE9A00`  | Surface dan border warning                |
| `rose-200`     | `oklch(89.2% 0.058 10.001)`  | `#FFCCD3`  | Teks alert dan tombol hapus               |
| `rose-300`     | `oklch(81% 0.117 11.638)`    | `#FFA1AD`  | Error, Offline, validasi                  |
| `rose-400`     | `oklch(71.2% 0.194 13.428)`  | `#FF637E`  | Border invalid dan penanda wajib          |
| `rose-500`     | `oklch(64.5% 0.246 16.439)`  | `#FF2056`  | Surface destructive dan badge notifikasi  |

Warna tambahan meliputi `teal-*` untuk gradasi ekspor, `purple-300` untuk label MQ-136, dan `indigo-300` untuk badge peran VIEWER. Nilai `#6EE7B7` dan `#6B7280` pada aksi “Tandai semua dibaca” adalah literal lokal, bukan alias palette emerald/gray Tailwind yang terpusat.

### 5.4 Teks dan border netral

| Peran                   | Kelas yang umum                      | Makna alpha                              |
| ----------------------- | ------------------------------------ | ---------------------------------------- |
| Teks utama              | `text-white`, `text-white/90`        | 100% atau 90% putih                      |
| Label dan teks penjelas | `text-white/80`, `/85`, `/70`, `/75` | Hierarki menengah                        |
| Teks sekunder           | `text-white/60`, `/55`, `/50`        | Metadata, waktu, subtitle                |
| Teks sangat redup       | `text-white/40`, `/35`, `/30`        | Placeholder, nilai kosong, catatan kecil |
| Border panel utama      | `border-white/20`                    | Garis putih alpha 20%                    |
| Border menu/modal       | `border-white/15`                    | Garis putih alpha 15%                    |
| Border sekunder/pemisah | `border-white/10`, `/5`              | Pemisah ringan                           |

Warna akhir surface transparan bergantung pada latar, orb, dan blur di belakangnya. `bg-white/10` tidak dapat direpresentasikan sebagai satu HEX opaque yang selalu sama.

### 5.5 Warna seri sensor

Satu warna per sensor, dipakai sama di garis grafik, latar dan garis atas kartu, legenda, satuan, kolom tabel terpilih, dan tombol "Di grafik". Sumber tunggal: kelas `.c-*` di `src/app/(dashboard)/theme.css`; `SENSOR_CARDS[sensor].colorClass` (`src/features/chambers/client/sensor-cards.ts`) memilih kelasnya. Komponen tidak menulis HEX.

**Urutan tampil** (kiri → kanan) dipegang `CARD_ORDER` di `sensor-cards.ts`: MQ-137, MQ-136, MQ-4, Suhu, Kelembapan. Kartu, kolom tabel (`SENSOR_COLUMNS` diturunkan dari `CARD_ORDER`), dan CSV mengikuti urutan ini. Ubah urutan hanya di `CARD_ORDER`.

| Sensor | Kelas | `--c` terang / gelap | `--t` (latar kartu) terang / gelap | `--tx2` (teks) terang / gelap | `--ic` (teks di atas `--c`) terang / gelap |
| --- | --- | --- | --- | --- | --- |
| MQ-137 / amonia (NH₃) | `.c-mq137` | `#00996f` / `#1fb488` | `#d9f0e8` / rona 8% | `#00644a` / `#6fd9b6` | `#ffffff` / `#0c0e12` |
| MQ-136 / hidrogen sulfida (H₂S) | `.c-mq136` | `#ad4c98` / `#d084b8` (magenta-ungu) | `#f6e1f0` / rona 8% | `#7d2f6c` / `#eab0dc` | `#ffffff` / `#0c0e12` |
| MQ-4 / metana (CH₄) | `.c-mq4` | `#c26f00` / `#e3a03a` (oranye) | `#f8eacb` / rona 8% | `#7a4b00` / `#f5c46e` | `#ffffff` / `#0c0e12` |
| DHT22 / suhu | `.c-temp` | `#634ce0` / `#9483fa` (indigo-violet) | `#ebe7fc` / rona 8% | `#432ea8` / `#c2b8ff` | `#ffffff` / `#0c0e12` |
| DHT22 / kelembapan | `.c-hum` | `#0072b2` / `#3c9be0` | `#dcebf5` / rona 8% | `#00548a` / `#8cc8f2` | `#ffffff` / `#0c0e12` |

"Rona 8%" = `color-mix(in srgb, var(--c) 8%, var(--nav))`, satu aturan untuk kelima sensor di tema gelap (§4.3). Kontras gelap: `--tx2` di atas `--t` ≥ 8,9:1, `--ic` di atas `--c` ≥ 6,3:1.

`--c` adalah warna komponen grafis (garis, border, isi tombol terpilih); teks kecil memakai `--tx2` agar kontras teks ≥ 4,5:1 (terendah 6,0:1 pada palet ini). `--ic` terang dibuat putih untuk semua sensor atas permintaan pemilik produk, sehingga teks "Di grafik" pada MQ-137 (≈ 3,6:1) dan MQ-136 hanya memenuhi kontras teks tebal/besar; jangan memakai `--ic` di atas `--c` untuk teks reguler 12 px. Warna sensor tidak dipakai untuk status; status memakai token status dan selalu disertai teks (§13.4, §14).

## 6. Font dan typography

### 6.1 Font yang dideklarasikan dan yang tampil

| Aspek                              | Kondisi saat ini                                                                                                                    |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Deklarasi `body`                   | `font-family: Arial, Helvetica, sans-serif` di `globals.css`                                                                        |
| Kelas pada body                    | `font-sans antialiased`                                                                                                             |
| Kelas yang banyak dipakai komponen | `font-mono` untuk judul, label, angka, tombol, dan metadata                                                                         |
| Alias Tailwind                     | `--font-sans → --font-geist-sans`; `--font-mono → --font-geist-mono`                                                                |
| Pemuatan Geist                     | Tidak ditemukan import/penerapan `next/font` atau definisi variabel Geist pada layout yang dianalisis                               |
| Hasil computed style browser       | Body, brand, dan dashboard menggunakan `Arial, Helvetica, sans-serif`; shell `/login` memuat IBM Plex Sans 400/600/700 lewat `next/font/local` (`src/app/(auth)/fonts/`) |
| Pengecualian eksplisit             | Tooltip dan legend Recharts menggunakan `fontFamily: 'monospace'`; elemen seperti `code` juga dapat memiliki font bawaan tersendiri |

Dengan demikian, **Geist dan Geist Mono belum dapat disebut sebagai font aktif aplikasi**. Banyak kelas `font-mono` menyatakan maksud styling, tetapi aliasnya belum terselesaikan sehingga pada elemen yang diperiksa font mengikuti Arial. Pemeriksaan ulang computed style diperlukan jika font diubah kemudian.

### 6.2 Skala ukuran teks

Konversi berikut menggunakan root font 16px pada lingkungan pemeriksaan.

| Utility       | Ukuran          | Line-height bawaan                       | Penggunaan saat ini                             |
| ------------- | --------------- | ---------------------------------------- | ----------------------------------------------- |
| `text-[9px]`  | 9px             | Mengikuti konteks jika tidak diatur lagi | Badge kualitas, peran pengguna, metadata teknis |
| `text-[10px]` | 10px            | Mengikuti konteks jika tidak diatur lagi | Status, heading tabel, IoT Telemetry            |
| `text-[11px]` | 11px            | Mengikuti konteks jika tidak diatur lagi | Label metrik, error field, metadata             |
| `text-xs`     | 12px / 0.75rem  | 16px                                     | Subtitle, tombol ringkas, helper text           |
| `text-[13px]` | 13px            | Mengikuti konteks jika tidak diatur lagi | Label wizard dan item menu akun                 |
| `text-sm`     | 14px / 0.875rem | 20px                                     | Input, judul section kecil, nilai detail        |
| `text-base`   | 16px / 1rem     | 24px                                     | Judul dialog, nilai kartu sensor                |
| `text-lg`     | 18px / 1.125rem | 28px                                     | Heading grafik, satuan metrik mobile            |
| `text-xl`     | 20px / 1.25rem  | 28px                                     | Heading halaman mobile, panel ekspor            |
| `text-2xl`    | 24px / 1.5rem   | 32px                                     | Brand dan heading halaman desktop               |
| `text-[28px]` | 28px / 1.75rem  | 36px                                     | Judul login “Masuk” (bold 700)                  |
| `text-4xl`    | 36px / 2.25rem  | 40px                                     | Angka metrik mobile                             |
| `text-5xl`    | 48px / 3rem     | 48px                                     | Angka metrik mulai breakpoint `md`              |

Ukuran arbitrary 9–13px tidak memiliki satu line-height komponen yang seragam. Periksa computed style dan kelas `leading-*` pada konteksnya; jangan menganggap line-height sama dengan ukuran font.

### 6.3 Bobot, tracking, dan line-height

| Properti          | Nilai yang digunakan            | Contoh                                 |
| ----------------- | ------------------------------- | -------------------------------------- |
| Bobot normal      | `font-normal` = 400 / inherited | Body dan sebagian deskripsi            |
| Medium / semibold | 500 / 600                       | Email akun, label, navigasi            |
| Bold              | 700                             | Tombol, label, metadata penting        |
| Extrabold / black | 800 / 900                       | Brand dan angka metrik                 |
| Tracking tight    | `-0.025em`                      | Nilai metrik besar                     |
| Tracking wide     | `0.025em`                       | Label metrik, judul wizard             |
| Tracking wider    | `0.05em`                        | Tombol, badge, heading grafik          |
| Tracking widest   | `0.1em`                         | Brand, heading batch, footer           |
| Leading tight     | `1.25`                          | Label metrik                           |
| Leading snug      | `1.375`                         | Pasangan label–nilai pada detail batch |
| Leading relaxed   | `1.625`                         | Penjelasan dialog dan panel ekspor     |

Label status dan heading panel kerap memakai `uppercase`. Paragraf penjelas dan instruksi form memakai sentence case. `tabular-nums` sudah digunakan pada tabel telemetri untuk merapikan kolom angka.

### 6.4 Hierarki teks yang menjadi acuan

1. Brand dan judul halaman: 20–24px, bobot 900.
2. Judul panel: 14–20px sesuai konteks, bobot 700–900.
3. Nilai sensor utama: 36–48px, bobot 900; unit 18–20px.
4. Input dan data detail: 14px; label wizard 13px.
5. Deskripsi, metadata, status: 9–12px dengan alpha yang bervariasi.

Ini adalah pola aktual, bukan skala tipografi yang seluruhnya sudah ditokenisasi. Teks 9–11px dan alpha rendah perlu diuji keterbacaannya sebelum dijadikan standar untuk fitur baru.

## 7. Spacing dan ukuran

### 7.1 Skala spacing

Tailwind menetapkan `--spacing: 0.25rem`, setara 4px pada root 16px. Nilai yang umum digunakan:

| Utility multiplier | Ukuran | Contoh penerapan                              |
| ------------------ | ------ | --------------------------------------------- |
| `0.5`              | 2px    | Padding vertikal badge                        |
| `1`                | 4px    | Padding container segmented control           |
| `1.5`              | 6px    | Gap label, ikon, field                        |
| `2`                | 8px    | Gap tombol dan padding kecil                  |
| `2.5`              | 10px   | Padding vertikal input/tombol tertentu        |
| `3`                | 12px   | Padding alert dan gap form                    |
| `4`                | 16px   | Gutter mobile, padding kartu sensor           |
| `5`                | 20px   | Padding kartu batch/detail dan form mobile    |
| `6`                | 24px   | Gap section/dashboard dan padding panel utama |
| `8`                | 32px   | Gutter desktop dan padding kartu login (`sm`) |
| `12`               | 48px   | Padding vertikal besar                        |
| `16`               | 64px   | Ruang loading tertentu                        |

Tidak semua nilai berbasis kelipatan 4px: kode juga memiliki ukuran arbitrary serta utility pecahan seperti `py-0.2`. Dokumen ini tidak menyatakan seluruh aplikasi sudah mengikuti satu skala spacing secara ketat.

### 7.2 Dimensi komponen penting

| Elemen                              | Dimensi                                                 |
| ----------------------------------- | ------------------------------------------------------- |
| Monogram brand / avatar header      | 32 × 32px                                               |
| Frame gambar sensor                 | 80 × 80px                                               |
| Tombol ikon detail sesi             | 42 × 42px                                               |
| Trigger profil dan notifikasi       | Minimum tinggi 44px; notifikasi juga minimum lebar 44px |
| Tab wizard dan banyak aksi utama    | Minimum tinggi 44px                                     |
| Ikon umum                           | 14, 16, 18, 20, atau 24px menurut konteks               |
| Dot status koneksi                  | 6px                                                     |
| Dot kartu sensor / indikator grafik | 10px                                                    |
| Orb latar                           | 384 × 384px, blur 120px                                 |

Ukuran target interaksi belum seragam. Contohnya, tombol dismiss pada `SuccessNotice` berukuran 20px, sedangkan tombol ikon sesi berukuran 42px.

## 8. Layout, grid, dan responsive behavior

### 8.1 Shell global

`src/app/layout.tsx` mendefinisikan wrapper `min-h-screen`, konten vertikal, lebar maksimum **1440px**, `mx-auto`, serta padding **16px** pada mobile dan **32px** mulai `md`. Lebar maksimum mencakup area padding container.

Susunan global:

```text
Latar gradasi + orb dekoratif
└── Container global, maksimum 1440px
    ├── Header
    ├── Main #konten-utama
    │   └── Konten sesuai route
    └── Footer
```

Gap antarbagian utama adalah 24px (`gap-6`). Header berada dalam alur halaman normal; belum menggunakan posisi sticky. Footer memakai teks kecil, tracking lebar, dan alpha putih 50%.

### 8.2 Breakpoint

| Breakpoint bawaan | Lebar minimum  | Penerapan yang ditemukan                                                 |
| ----------------- | -------------- | ------------------------------------------------------------------------ |
| Base              | Di bawah 640px | Dashboard satu kolom; grid sensor dua kolom                              |
| `sm`              | 640px          | Label IoT dan detail profil muncul; beberapa form menjadi dua/tiga kolom |
| `md`              | 768px          | Padding global 32px; dashboard empat kolom; sensor empat kolom           |
| `lg`              | 1024px         | Informasi last seen tampil; login menjadi bingkai dengan video latar (landscape) |
| `xl`              | 1280px         | Tersedia dari Tailwind; bukan perpindahan layout utama aplikasi          |
| `2xl`             | 1536px         | Tersedia dari Tailwind; container tetap dibatasi 1440px                  |

### 8.3 Grid dan lebar konten

| Area              | Mobile                            | Mulai breakpoint terkait                               |
| ----------------- | --------------------------------- | ------------------------------------------------------ |
| Dashboard utama   | Satu kolom                        | `md:grid-cols-4`; metrik 1 kolom, grafik 2, ekspor 1   |
| Kartu sensor      | 2 kolom                           | 4 kolom pada `md`                                      |
| Daftar batch      | 1 kolom                           | 2 kolom pada `md`                                      |
| Wizard batch      | Maksimum 768px (`max-w-3xl`)      | Field umumnya 2 kolom pada `sm`; beberapa grup 3 kolom |
| Detail batch      | Maksimum 896px (`max-w-4xl`)      | Data pasangan label–nilai sampai 3 kolom pada `md`     |
| Login             | Kartu maksimum 440px              | Satu kolom mobile-first; video adegan full-bleed di belakang kartu hanya `lg` landscape |
| Foto wizard       | 3 kolom                           | 4 kolom pada `sm`                                      |
| Foto detail batch | 3 kolom                           | 5 kolom pada `sm`                                      |

Dashboard memiliki `min-h-[550px]`. Area grafik memiliki `min-h-[320px]`, berubah menjadi `sm:min-h-[220px]`; tinggi panel akhirnya juga dipengaruhi grid dan konten di dalamnya.

### 8.4 Overflow dan konten panjang

- Header memakai `flex-wrap` agar kelompok brand, navigasi, dan akun dapat berpindah baris.
- Navigasi chamber memakai `overflow-x-auto` dan label `whitespace-nowrap`.
- Email akun menggunakan `truncate` dan batas lebar 140/180px.
- Tabel telemetri memiliki minimum lebar 760px dan scroll di container modal.
- Tabel tahap detail kelompok memiliki lebar minimum 960px dan bergulir di region-nya sendiri (§11.5.2).
- Modal besar menggunakan batas tinggi viewport dan scroll internal.

Pemeriksaan mobile 390px hanya menjadi sampel. Keberadaan `overflow-hidden` pada shell tidak boleh dianggap bukti bahwa semua konten sudah bebas terpotong; uji isi panjang, banyak chamber, modal, dan zoom secara terpisah.

### 8.5 Dashboard v2: mobile-first dan breakpoint

Dashboard v2 ditulis **mobile-first**: kelas tanpa awalan adalah tampilan ponsel (375 px), lalu ditambah ke atas dengan `md:` (768 px) dan `xl:` (1280 px). Tiga lebar ini adalah token *narrow / medium / wide*; jangan menambah breakpoint baru untuk satu layar. Hindari `max-[…]:` untuk tata letak baru (beberapa sisa lama masih ada di `SensorPanel`/`SensorChart`); `max-sm:` hanya dipakai untuk mengubah satu perilaku di ponsel (lembar bawah pemilih tanggal, tombol CSV selebar penuh).

| Area | < 768 px | 768–1279 px | ≥ 1280 px |
| --- | --- | --- | --- |
| Navbar | Satu baris 64 px: logo, lonceng, akun, hamburger; menu lain di laci (§11.4.2) | Satu baris; bahasa hanya bendera (< 1024) | Grid `1fr auto 1fr`, nama bahasa tampil |
| Kepala halaman | Judul, subjudul, tombol "Semua ruang deteksi" bertumpuk | Satu baris bila muat | Satu baris |
| Kartu sensor & tile statistik | 2 kolom; item terakhir selebar penuh | 3 kolom | 5 kolom |
| Kepala panel | Container query (§11.4) | Container query | Container query |
| Bar riwayat | Grid 2 kolom: pemilih tanggal & "Kembali ke terkini" selebar penuh | Berderet | Berderet |
| Pemilih tanggal | Lembar bawah selebar layar; preset jadi chip geser | Popover 600 px | Popover 600 px |
| Tabel | Scroll horizontal di dalam region; kolom Waktu menempel kiri | Sama | Biasanya muat tanpa scroll |

**Container query vs media query.** Tata letak yang bergantung pada lebar *komponen* (kepala panel, kartu sensor) memakai `@container` Tailwind v4 (`@container` pada pembungkus, lalu `@min-[640px]:…`), bukan panjang teks atau lebar layar. Contoh: kepala panel satu baris hanya bila panel ≥ 1360 px, sehingga judul MQ-136 (terpanjang) dan MQ-4 (terpendek) tersusun sama; kartu < 240 px menyembunyikan foto dekoratif agar nama gas tidak terpotong.

**Aturan wajib (hasil audit 375 px):**

- Halaman tidak boleh bergulir horizontal di 375 dan 1280 px (`document.documentElement.scrollWidth <= clientWidth`). Tabel boleh bergulir di dalam satu region miliknya.
- Kontrol yang berisi teks panjang (rentang tanggal) boleh dua baris di ponsel; jangan memaksa `whitespace-nowrap` tanpa rencana lebar.
- Grup kontrol di ponsel memakai grid 2 kolom selebar penuh (`grid grid-cols-2 gap-2`), dibuka menjadi `flex` di breakpoint lebih lebar.
- Popover/menu yang pemicunya tidak di tepi layar menjadi lembar selebar layar di ponsel (`panelSheet` di `styles.ts`, atau `max-sm:fixed max-sm:inset-x-…`).
- Ingat urutan CSS Tailwind: kelas dasar bentrok tidak "menang" karena urutan di string. Untuk menimpa kelas bersama (mis. `whitespace-nowrap` dari `BUTTON`) pakai varian (`max-sm:whitespace-normal`), bukan kelas dasar kedua.

## 9. Surface, border, radius, dan elevation

### 9.1 Resep surface utama

Panel kaca utama berulang dengan pola:

```text
bg-white/10
backdrop-blur-lg
border border-white/20
rounded-2xl
shadow-[0_8px_32px_0_rgba(0,0,0,0.3)]
```

Tidak semua kartu memakai seluruh resep tersebut. Kartu detail batch dan wizard misalnya memakai surface/border/blur yang serupa, tetapi tidak selalu memiliki bayangan eksplisit.

| Surface            | Resep utama                                   | Pemakaian                                |
| ------------------ | --------------------------------------------- | ---------------------------------------- |
| Kaca utama         | Putih 10%, blur 16px, border putih 20%        | Header, metrik utama, grafik, sensor     |
| Kaca sekunder      | Putih 5%, border putih 10%                    | Metrik sekunder, status bar, empty state |
| Input gelap        | Hitam 25–40%, border putih 10–20%             | Form dan filter                          |
| Panel overlay biru | Gradasi `#24407F → #16295C`, border putih 15% | Menu, konfirmasi, foto, dialog sesi      |
| Modal solid        | `slate-900`, border putih 15%                 | Riwayat dan tambah chamber               |

### 9.2 Radius

| Utility        | Radius                  | Pemakaian                            |
| -------------- | ----------------------- | ------------------------------------ |
| `rounded`      | 4px                     | Badge kecil                          |
| `rounded-md`   | 6px                     | Badge tertentu                       |
| `rounded-lg`   | 8px                     | Monogram, thumbnail, tombol kecil    |
| `rounded-xl`   | 12px                    | Input, tombol, kelompok navigasi     |
| `rounded-2xl`  | 16px                    | Kartu, header, dropdown, dialog      |
| `rounded-3xl`  | 24px                    | Modal riwayat, tambah chamber        |
| `rounded-full` | Bentuk kapsul/lingkaran | Dot, spinner, badge tertentu         |

### 9.3 Bayangan dan blur

| Efek               | Nilai/kelas                                         | Konteks                                |
| ------------------ | --------------------------------------------------- | -------------------------------------- |
| Bayangan panel     | `0 8px 32px 0 rgba(0,0,0,0.3)`                      | Header, metrik, grafik, sensor, ekspor |
| Bayangan login     | `shadow-xl shadow-slate-900/10`                      | Kartu login                            |
| Bayangan dropdown  | `0 20px 60px -10px rgba(0,0,0,0.7)`                 | Menu akun dan notifikasi               |
| Elevation tambahan | `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-2xl` | Tombol, pilihan aktif, modal           |
| Blur panel         | `backdrop-blur-md/lg/xl` = 12/16/24px               | Status/panel                           |
| Blur overlay       | `backdrop-blur-sm` = 8px                            | Riwayat dan tambah chamber             |
| Blur orb           | `blur-[120px]`                                      | Latar dekoratif                        |

### 9.4 Layering dan ukuran overlay

| Lapisan                            | Nilai yang ditemukan | Catatan                                      |
| ---------------------------------- | -------------------- | -------------------------------------------- |
| Orb latar                          | `z-0`                | `pointer-events-none`                        |
| Konten, header, sticky action      | `z-10`               | Nilai bergantung stacking context induk      |
| Dropdown                           | `z-20`               | Menu akun/notifikasi                         |
| Modal, toast, skip link saat fokus | `z-50`               | Belum memiliki pemisahan layer yang terpusat |

| Overlay               | Lebar maksimum       | Tinggi maksimum                                     |
| --------------------- | -------------------- | --------------------------------------------------- |
| Konfirmasi            | 384px (`max-w-sm`)   | Tidak diatur eksplisit pada komponen                |
| Notifikasi / pra-sesi | 448px (`max-w-md`)   | Pra-sesi 90vh                                       |
| Tambah chamber        | 576px (`max-w-xl`)   | 90vh                                                |
| Penampil foto         | 672px (`max-w-2xl`)  | 90vh                                                |
| Tabel riwayat         | 1024px (`max-w-5xl`) | 88vh                                                |
| Menu akun             | 256px                | Dibatasi lebar viewport dengan `calc(100vw - 2rem)` |
| Dropdown notifikasi   | 320px                | Daftar internal maksimum tinggi 320px               |

`CreateChamberModal` dipasang melalui React portal ke `document.body`. Modal lain masih berada dalam tree komponen masing-masing; nilai `z-50` yang sama tidak menjamin perilaku overlay identik dalam seluruh stacking context.

## 10. Ikon, identitas visual, dan gambar

### 10.1 Brand

- Identitas utama header adalah monogram teks `eS`, bukan berkas logo gambar.
- Frame monogram berukuran 32px, radius 8px, gradasi `from-cyan-500 to-blue-600` ke arah kanan atas.
- Wordmark `E-Sniffer` berukuran 20px dan menjadi 24px pada `md`, bobot 900, tracking 0.1em.
- Label `IoT Telemetry` berukuran 10px, uppercase, tersembunyi di bawah `sm`.
- Halaman login memakai logo gambar `public/logo-esniffer.png` (lebar tampil 137px, `alt="E-Sniffer"`).
- Ikon aplikasi memakai konvensi berkas Next.js dari logo submark udang: `src/app/favicon.ico` (16/32/48px), `src/app/icon.png` (192px), dan `src/app/apple-icon.png` (180px, latar putih). Sumbernya `public/logo-esniffer-submark.png`. `LOGO_PROMPT.md` bukan sumber logo yang dirender header.

Belum ada pedoman resmi clear space, ukuran minimum logo lintas media, atau varian logo terang/gelap yang terpisah.

### 10.2 Ikon

Ikon UI menggunakan SVG inline dengan pola `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, stroke umumnya 2, serta ujung/sambungan membulat. Sebagian ikon menggunakan stroke 2.5.

`src/components/ui/icons.tsx` menyediakan `EyeIcon` dan `EyeOffIcon` untuk login. Ikon lain seperti lonceng, unduh, tutup, tambah, dan spinner masih didefinisikan pada komponen pemakainya.

Aturan penggunaan yang mengikuti implementasi: ikon mengikuti warna teks konteks; ikon dekoratif diberi `aria-hidden`; tombol ikon memiliki nama aksi melalui teks atau `aria-label`.

### 10.3 Aset gambar dan audio

| Aset                                          | Penggunaan aktual                                            |
| --------------------------------------------- | ------------------------------------------------------------ |
| `public/mq137.png`                            | Foto modul MQ-137                                            |
| `public/mq136.png`                            | Foto modul MQ-136                                            |
| `public/mq4.png`                              | Foto modul MQ-4                                              |
| `public/dht22.png`                            | Foto perangkat DHT-22                                        |
| Foto unggahan batch/sesi                      | Dokumentasi pengadaan, kelompok sampel, dan tahap pengukuran |
| `public/assets/Better Call Saul Ringtone.mp3` | Audio notifikasi kesiapan sesi                               |
| `public/media/login-scene.v3-720*` / `v3-1080*` | Video adegan login, dua resolusi × tiga codec (AV1 `-av1.mp4`, VP9 `.webm`, H.264 `.mp4`), tanpa audio, 24fps, 9,4 detik dengan crossfade 0,6 detik agar loop mulus. 720p ±0,43–0,54 MB, 1080p ±1,0–1,3 MB; hanya dimuat di desktop landscape |
| `public/media/login-scene.v3-{720,1080}-poster.webp` | Poster diam video login (frame pertama; 64 KB / 111 KB, dipilih lewat `srcset`) |
| `public/logo-esniffer.png`                    | Logo kartu login                                             |

Foto sensor memakai frame 80px, `object-cover`, dan radius pada frame/gambar. Jika gagal dimuat, elemen gambar disembunyikan; tidak ada ilustrasi pengganti khusus. Pratinjau foto wizard memiliki tinggi 64px dan crop `object-cover`. Input unggah wizard menerima JPEG dan PNG.

Aset SVG bawaan template Next.js (`next.svg`, `vercel.svg`, `globe.svg`, `file.svg`, `window.svg`) sudah dihapus karena tidak pernah dirender aplikasi; `public/` kini hanya berisi aset yang dipakai (foto modul sensor, audio notifikasi, aset login, dan `.gitkeep` folder upload). Aset login adalah versi web dari berkas sumber yang lebih besar dan tidak di-commit.

## 11. Katalog komponen

### 11.1 Header dan navigasi

**Sumber:** `src/components/shell/AppHeader.tsx`.

Header berisi brand, navigasi chamber, tombol tambah chamber untuk ADMIN, lonceng notifikasi, serta menu akun. Navigasi disembunyikan pada `/login`. Menu akun berisi Edit profil (`/profile`, halaman kosong sampai tahap berikutnya) dan Keluar; Pencatatan dan tambah chamber ada di navbar; aplikasi belum menggunakan sidebar.

| State               | Perlakuan visual/interaksi                                                                    |
| ------------------- | --------------------------------------------------------------------------------------------- |
| Chamber aktif       | `bg-cyan-500/25`, `text-cyan-200`, border cyan 40%; `aria-current="page"` pada daftar dinamis |
| Chamber tidak aktif | Teks putih 60%; hover menjadi putih dengan surface putih 5%                                   |
| Profil hover/fokus  | Surface putih 15%; ring emerald transparan                                                    |
| Menu terbuka        | Panel gradasi biru; chevron diputar 180°                                                      |
| ADMIN / VIEWER      | Badge emerald / indigo                                                                        |
| Logout berjalan     | Tombol disabled dan label “Keluar…”                                                           |

Menu profil mendukung fokus item pertama, Arrow Up/Down, Home/End, Escape, penutupan ketika Tab, dan klik luar. Escape mengembalikan fokus ke trigger.

### 11.2 Button dan link aksi

Untuk dashboard v2 gunakan konstanta `controls.ts` (§11.4.4); aksi hapus memakai `BUTTON_DANGER` + ikon `trash`. Tabel di bawah hanya menggambarkan halaman lama yang belum pindah ke v2.

Belum ada satu komponen `Button` bersama. Varian berikut merangkum pola yang telah digunakan.

| Varian/konteks        | Default                                                    | Hover                   | Focus / disabled                                       |
| --------------------- | ---------------------------------------------------------- | ----------------------- | ------------------------------------------------------ |
| Utama login           | `bg-teal-700`, hover `teal-800`; teks putih               | —                       | Outline fokus teal-700; saat mengirim opacity 70%      |
| Utama perangkat       | Gradasi cyan-500 → blue-600; teks putih                    | Cyan-400 → blue-500     | Ring cyan; disabled opacity 50%                        |
| Utama pencatatan      | Emerald-500/20, border emerald-500/40, teks emerald-200    | Emerald-500/30          | Wizard ring emerald; disabled opacity 50%              |
| Ekspor                | Gradasi emerald/teal transparan, border emerald            | Alpha gradasi meningkat | Label proses dan spinner; disabled opacity 50%         |
| Netral/ghost          | Putih 5–10%, border putih 10–20%, teks putih 60–90%        | Putih 10–15%            | Ring putih/cyan sesuai pemakai                         |
| Destructive           | Rose-500/15 hingga /25, border rose, teks rose-100/200/300 | Alpha rose meningkat    | Disabled opacity 50% pada banyak aksi                  |
| Ikon sesi             | 42px, putih 5%, border putih 15%                           | Putih 10%               | Ring cyan; tooltip/title dan label aksi                |

Padding umum tombol adalah `px-4 py-2`, radius 12px, ukuran teks 12–14px. Wizard memakai tombol utama penuh dengan `py-3`. Label uppercase digunakan pada ekspor, tetapi bukan seluruh tombol; login memakai sentence case.

State `pressed/active` saat tombol ditekan belum mempunyai resep global. State _selected_ pada tab/navigation memiliki warna tersendiri dan tidak sama dengan state tekan tombol.

### 11.3 Kartu sensor dashboard v2

**Sumber:** `src/features/chambers/components/dashboard/{SensorCards,SensorCard}.tsx`, model murni `src/features/chambers/client/{sensor-cards,card-view}.ts`, data `src/features/chambers/hooks/useSensorCards.ts`.

| Aspek | Spesifikasi |
| --- | --- |
| Susunan | Lima kartu menurut `CARD_ORDER` (MQ-137, MQ-136, MQ-4, Suhu, Kelembapan); grid mobile-first 2 → 3 (`md`) → 5 (`xl`) kolom, item terakhir selebar penuh pada 2 kolom; jarak 16 px |
| Anatomi (atas → bawah) | Foto 40 px (disembunyikan bila kartu < 240 px) + nama (`text-base`) + gas/subjudul (`text-xs`, boleh dua baris pada kartu sempit), tanpa tombol info; nilai `text-[28px]` + satuan + badge; "Terakhir valid …" bila memakai nilai cadangan; perubahan `↑/↓/— {nilai} / {rentang}`; bar tiga zona (MQ-137 saja); tombol "Lihat grafik"/"Di grafik" 32 px di dasar kartu |
| Angka | Dari ringkasan rentang yang sama dengan tile panel; pemisah desimal mengikuti bahasa; tanpa data `—`, bukan `0` |
| Nilai cadangan | Jendela live tanpa nilai valid memakai nilai valid terakhir dari `/latest` (≤ 24 jam): angka redup + "Terakhir valid: … WIB" |
| Badge | Hanya keadaan data: Sensor error, Tidak ada data, Memuat, Tidak tersedia. Data normal tanpa badge; kartu tidak menilai kesegaran dan tidak punya bar rentang hijau-kuning-merah (§13.4) |
| Pilih | Seluruh kartu dapat diklik (`::after` tombol pilih menutupi kartu); `aria-pressed` menandai sensor di grafik; kartu terpilih border + cincin 2 px `--c`, tombol isi `--c` dengan teks `--ic` |
| State | Memuat, tidak tersedia, galat + "Coba lagi" (`BUTTON`), sensor error |

### 11.4 Panel grafik dashboard v2

**Sumber:** `src/features/chambers/components/dashboard/{SensorPanel,PanelHeader,HistoryBar,PanelBanners,StatTiles,SensorChart,SensorTooltip,RangeSelect}.tsx`, data `useSensorChart`, state URL `useDashboardState`.

- **Kepala (`PanelHeader`)**: judul `{sensor} · {gas}` (`text-xl font-bold`); di bawahnya, khusus mode Terkini, baris rentang data (`liveSpan` di `panel-view.ts`) sebagai metadata judul: ikon kalender 16 px + `text-sm font-normal` warna `--mu`, jarak 4 px dari judul, mis. "Selasa, 8 Des 2026 · 12:41–13:41 WIB" (melewati tengah malam: hari + jam di tiap ujung). Riwayat tidak menampilkannya karena rentang sudah tertulis di pemilih tanggal. Lalu dua kelompok kontrol — status (chip jam server `HH:mm:ss WIB` + tanggal, chip koneksi) dan tampilan (segmen Terkini/Riwayat, segmen Grafik/Tabel, pemilih rentang). Tata letak memakai container query pada lebar panel:
  - < 640 px: judul boleh dua baris; chip status berderet; Terkini/Riwayat | Grafik/Tabel dalam grid 2 kolom selebar panel; pemilih rentang selebar penuh. Ikon segmen disembunyikan < 400 px (titik Terkini tetap).
  - 640–1359 px: judul di atas, status dan kontrol berderet di bawahnya.
  - ≥ 1360 px: satu baris; judul dipotong "…" (teks penuh di `title`).
- **Chip koneksi** selalu titik + teks: `Terhubung` (hijau), `Terputus · {tanggal jam} WIB` (merah), `Status perangkat tidak diketahui`/`Belum ada perangkat terpasang` (netral); ONLINE tetapi data > 15 dtk ditulis netral `Terhubung · tanpa data baru`. Banner "Perangkat terputus sejak …" sudah dihapus karena mengulang chip.
- **Banner** (`panel-banners.ts`): hanya server bermasalah (degraded), pesan ingest ditolak, dan kegagalan DHT.
- **Riwayat** (`HistoryBar`): banner Info teal (`--info*`, bukan kuning Warning agar tidak mirip kartu MQ-4); pemilih rentang tanggal + jam (§11.4.3), Sebelumnya/Berikutnya menggeser satu rentang, "Kembali ke terkini". State URL: `range`, `sensor`, `view`, `mode`, `start`, `end` (rentang khusus; `end` hanya sah bila > `start`; mengganti `range` atau kembali ke terkini menghapus `end`).
- **Tile** (`StatTiles`): Terakhir, Terendah, Tertinggi (keterangan waktu "Rabu, 7 Okt 2026 13:14:30 WIB"), Rata-rata ("Dari N titik data"), Perubahan (%, "Dibanding awal rentang"); keterangan boleh dua baris, tidak dipotong.
- **Grafik**: legenda satu baris di atas kanvas, ditutup ikon info (`ChartGapsInfo`, toggletip: tombol ikon 40 px tanpa teks dengan `aria-label`/`title`, klik membuka catatan "—"/garis terputus/titik tunggal, Esc atau klik di luar menutup); tinggi kanvas `clamp(240px, round(down, 100dvh − 680px, 8px), 416px)` agar grafik + sumbu waktu muat satu layar 1920 × 1080, 300 px di ponsel.
- Teks yang bergantung pada jam baru ditulis setelah hidrasi (`useHydrated`).

### 11.4.1 Navbar dashboard v2

**Sumber:** `src/components/shell/dashboard/{DashboardHeader,ChamberMenu,LanguageMenu,ThemeToggle,NotificationPanel,AccountMenu,MobileNav,styles}.tsx`. Tinggi 64 px, radius 16. ≥ 768 px: logo, Ruang Deteksi (menu chamber) + Batch di tengah, lalu bahasa, tema, lonceng, akun; semua kontrol 40 px. < 768 px: logo, lonceng, akun, dan tombol menu (hamburger) — Ruang Deteksi, Batch, bahasa, dan tema pindah ke laci (§11.4.2). Panel notifikasi dan menu akun di ponsel memakai `panelSheet` (lembar selebar layar di bawah navbar) supaya tidak terpotong.

### 11.4.2 Menu mobile (MobileNav)

**Sumber:** `src/components/shell/dashboard/MobileNav.tsx`.

- `<dialog>` modal bawaan (`showModal()`): fokus terkunci, Esc menutup, fokus kembali ke pemicu, latar `backdrop:bg-black/40`; klik latar menutup. Halaman tidak bergulir saat dialog terbuka (`:root:has(.v2 dialog[open]) { overflow: hidden }` di `theme.css`).
- Laci dari kanan, lebar `min(360px, 100vw − 48px)`, animasi `v2-drawer` 200 ms (mati pada `prefers-reduced-motion`). Tertutup otomatis bila jendela melebar ≥ 768 px.
- Isi: kelompok **Ruang Deteksi** (tautan chamber + perangkat, `aria-current="page"` + centang untuk yang dibuka, "Tambah ruang deteksi" untuk ADMIN), **Batch**, lalu **Bahasa** dan **Tema** sebagai dua tombol pilihan `aria-pressed`. Baris dan pilihan minimum 48 px.

### 11.4.3 Pemilih rentang tanggal (DateRangePicker)

**Sumber:** `src/components/ui/DateRangePicker.tsx`, logika murni `src/client/date-range.ts` (diuji `test/unit/client/date-range.test.ts`).

- Mode `dateOnly` (filter daftar Kelompok): hanya tanggal, tanpa pilihan jam, preset dihitung sebagai hari penuh ("7 hari terakhir" = 7 hari termasuk hari ini), tanpa batas 366 hari; dua kolom "Tanggal mulai" dan "Tanggal selesai" (`DayRangeFields`) di atas kalender, pemicu menampilkan "Tanggal mulai – Tanggal selesai" bila kosong, panel dirata-kanankan mulai 768 px, dan "Hapus filter" ada di kaki panel.
- Pemicu: ikon kalender + `{awal} – {akhir}` + "WIB". Panel dialog: preset (Hari ini, Kemarin, Minggu ini, 7 hari terakhir, 28 hari terakhir, Bulan ini, Bulan lalu, Tahun ini), kalender 6 × 7 (minggu mulai Senin untuk `id`, Minggu untuk `en`), di kanan kalender saklar Mulai/Selesai dengan kolom gulir jam + menit (`TimeColumns`), Batal/Simpan. Rentang baru diterapkan hanya saat Simpan.
- Semua perhitungan dalam WIB (UTC+7 tetap). Jam 24 jam ("08", "13") untuk bahasa Indonesia; AM/PM hanya untuk bahasa Inggris.
- Validasi (`checkRange`): belum lengkap, awal di masa depan, akhir ≤ awal, > 366 hari; akhir di masa depan dipotong ke sekarang. Galat `role="alert"`.
- Ponsel: pemicu selebar penuh dan boleh dua baris; di bawah 768 px kedua pemilih menjadi lembar bawah (paling tinggi 85% layar, latar gelap, judul + tombol tutup) dengan saklar Tanggal/Jam, preset menjadi chip yang digeser, tombol hari 40 px, Batal/Simpan grid 2 kolom.

### 11.4.4 Kontrol bersama (controls.ts)

**Sumber:** `src/components/ui/controls.ts`. Semua tombol, select, chip, dan segmen dashboard v2 memakai konstanta ini; komponen tidak menulis tinggi, radius, atau ukuran teks kontrol sendiri.

| Konstanta | Pemakaian |
| --- | --- |
| `BUTTON` | Tombol sekunder bergaris (border `--ctl`): Refresh, "Semua ruang deteksi", "Lihat detail", Batal, Coba lagi, tombol halaman |
| `BUTTON_PRIMARY` | Aksi utama berwarna "aktif" (`--navon`): Simpan pada pemilih, Kembali ke terkini |
| `BUTTON_ACTION` | Aksi isi penuh (`--navontx`), mis. Unduh CSV — sengaja berbeda dari warna segmen terpilih agar aksi tidak terbaca sebagai pilihan aktif |
| `BUTTON_ON_TONE` | Tombol di atas banner berwarna (mewarisi warna teks banner) |
| `BUTTON_ICON` | Tombol ikon 40 × 40 |
| `BUTTON_CURRENT` | Halaman aktif di paginasi |
| `BUTTON_DANGER` | Hapus: garis, latar, dan teks warna bahaya, dengan ikon `trash` |
| `LINK_BACK` | Tautan kembali di atas judul halaman |
| `SELECT`, `CHIP`, `SEGMENT_GROUP`, `SEGMENT_BUTTON`, `CONTROL_LABEL`, `CONTROL_ICON` | `SELECT` hanya untuk halaman lama (pilihan baru memakai `SelectField`, §11.4.7), chip status, wadah + tombol segmen (`aria-pressed`), label kontrol, ukuran ikon 16 |

Variasi per tempat ditambahkan di belakang konstanta (`${BUTTON} w-full sm:w-auto`), bukan dengan menyalin kelasnya. Kontrol navbar memakai `iconButton`/`panel`/`panelSheet` di `src/components/shell/dashboard/styles.ts` dengan ukuran yang sama (40 px, `rounded-lg`).

### 11.4.5 Kepala halaman dan strip konteks batch

**Kepala halaman (semua halaman v2).** Sumber: `src/components/shell/dashboard/PageHeader.tsx`, dipakai `DashboardHead.tsx` (`/chamber/[chamberId]`) dan `BatchesPage.tsx` (`/batches`).

- Konten memakai lebar penuh shell, sejajar dengan tepi navbar: tanpa `max-w-*` atau `mx-auto` pada halaman. Pembungkus halaman `flex flex-col gap-3`.
- Judul `text-2xl` tepat di bawah logo; subjudul selalu di **baris bawahnya** (`gap-1`), tidak sebaris dengan judul.
- Satu aksi di kanan, sejajar tengah dengan blok judul; di layar sempit turun ke baris berikutnya dan tidak dilebarkan penuh.
- Halaman v2 baru memakai `PageHeader`, tidak menulis kepala sendiri.
- Chip status di samping judul diberikan lewat prop `badge` (dipakai detail kelompok dan Hasil pengujian).
- Tautan kembali diberikan lewat prop `back` (kelas `LINK_BACK`, ikon `arrowLeft`) dan tampil di atas judul, bukan sebagai tombol di slot aksi. Tombol hapus memakai `BUTTON_DANGER` dengan ikon `trash`.

**Sumber dashboard:** `DashboardHead.tsx`, `BatchContextStrip.tsx`, model `client/batch-context.ts`, nama tampil `src/client/i18n/chamber-name.ts`.

- Kepala: "Dashboard" + subjudul `{Ruang Deteksi N}. Pilih kartu sensor …` + tombol "Semua ruang deteksi". Tombol hapus chamber tidak ada di dashboard.
- Nama chamber dari database (`Chamber 1`) ditampilkan lewat `chamberDisplayName()`: "Ruang Deteksi 1" (id) / "Chamber 1" (en). Istilah: *chamber* (en) = *ruang deteksi* (id).
- Strip hanya menampilkan data nyata: tanpa batch **atau** tanpa sesi berjalan → "Tidak ada pengujian yang sedang berjalan di ruang deteksi ini." (riwayat: "… pada waktu ini."). Bila ada: Batch (tautan), Lokasi (`—` bila kosong), lalu kotak SR (suhu ruang) dan SD (suhu dingin) dengan Tahap + timepoint; grup yang sedang diukur diberi pil "Sedang diuji". Tidak ada data contoh/dummy.
- Waktu konteks strip (`contextAtMs`): selalu sekarang, kecuali mode Riwayat. Jendela Terkini yang berhenti di data terakhir (alat terputus) tidak memundurkan strip, supaya sesi yang sudah selesai tidak tampil sebagai pengujian aktif.

### 11.4.6 Teks sensor

Subjudul kartu dan judul grafik DHT22: "DHT22 · Suhu udara" / "DHT22 · Kelembapan" dan "Suhu udara · DHT22" / "Kelembapan · DHT22" (tanpa kata "relatif"); judul sumbu Y kelembapan "Kelembapan (% RH)". Satuan tetap `% RH`.

### 11.4.7 Kontrol form kustom (v2)

Pengganti kontrol bawaan browser. Semuanya di `src/components/ui/`.

- Kolom tanggal+jam memakai `components/ui/DateTimePicker.tsx` (bukan `datetime-local`): kalender `calendarMonth.tsx` yang sama dengan pemilih rentang, jam dan menit sebagai kolom gulir (`TimeColumns`, bukan dropdown) di samping kalender mulai `md`, nilai `YYYY-MM-DDTHH:mm` WIB, hari sesudah hari ini tidak bisa dipilih; di ponsel tampil sebagai lembar bawah.
- Pilihan tunggal di form wizard memakai `components/ui/SelectField.tsx` (bukan `<select>` bawaan): daftar `role="listbox"` berposisi `fixed` agar tidak terpotong tabel, pilihan aktif bertanda centang.
- Pratinjau foto wizard: miniatur 80/96 px yang membuka `PhotoViewer` (zoom 100–400%, geser saat diperbesar), tombol perbesar dan `trash` netral di baris label. Menghapus foto dan draf selalu lewat `ConfirmModal` (`components/ui/ConfirmModal.tsx`), dialog konfirmasi bersama untuk aksi merusak (§11.6): ikon `alert` dalam lingkaran bahaya, judul "Apakah Anda yakin?", pesan akibat, tombol `BUTTON_DANGER` berikon (bawaan `trash`) sebaris dengan tombol Batal (§11.6).
- Kalender ada di `calendarMonth.tsx` (bersama lembar bawah ponsel: latar, judul, saklar Tanggal/Jam); kolom jam dan menit di `TimeColumns.tsx`.

**Checkbox dan radio.** Radio memakai `ui-radio`: ukuran dan cincin fokus sama, bulat, titik `--navontx` saat dipilih. Checkbox selalu `<input type="checkbox" className="ui-checkbox">` (`src/app/globals.css`): 20 px, radius 4 px (pengecualian dari radius 8/12/16 agar tidak menyerupai radio), terisi `--navontx` dengan centang saat dipilih, cincin fokus 2 px. Elemennya tetap input asli; jangan membuat tiruan dari `div`.

**Kartu dan penampil foto.** Berlaku di semua kolom unggah berpratinjau (wizard tahap 1–5, detail kelompok, form pengamatan).

- Miniatur selalu bisa diperbesar: `PhotoThumb`, atau `PhotoViewer` bila kartu punya tombol perbesar sendiri.
- Penampil **tidak menutup seluruh layar**, termasuk di ponsel: lebar `100vw − 32px`, tinggi mengikuti foto (foto maks. 60% tinggi layar, dialog maks. 80%), latar tetap terlihat, tutup lewat ×, Esc, atau ketuk latar. Jangan memakai `h-[100dvh]` atau `h-[calc(100dvh-…)]` untuk dialog.
- Kartu foto di bawah 768 px: miniatur dan aksi sebaris, caption selebar kartu; jangan menaruh miniatur sendirian pada satu baris.

**Label dan contoh isian.** Setiap kolom punya label yang terlihat di semua lebar. Baris berbentuk tabel (mis. foto udang tahap 4–5) menyembunyikan judul kolom di bawah 768 px, jadi tiap kolom membawa label sendiri (`md:hidden`) — `aria-label` saja tidak cukup karena tidak terlihat. Pola placeholder harus seragam di dalam satu form (jangan mencampur contoh dan perintah) dengan kontras terbaca (`placeholder:text-[var(--mu)]` pada `INPUT` v2): form input data memakai contoh isian lewat `t("wizard.measure.example")` (titik desimal untuk angka), sedangkan form autentikasi (login) memakai pola instruksi paralel (`Masukkan email`, `Masukkan kata sandi`) karena kolom kata sandi tidak boleh memakai contoh nilai maupun titik `••••`. Placeholder hilang saat diketik, sehingga tidak pernah menjadi satu-satunya petunjuk.

### 11.5 Pasangan data detail batch

- Pasangan label–nilai di halaman detail memakai `dt`/`dd` dengan `HINT` dan `LABEL` (`components/wizard/styles.ts`); nilai kosong `—`.
- Susunan halaman detail, tab, dan sub-halamannya: §11.5.2.

### 11.5.1 Daftar Kelompok (tabel v2)

**Sumber:** `src/features/batches/pages/BatchesPage.tsx`, `components/list/*`, state URL `client/batch-list.ts`, hook `hooks/useBatchList.ts`, server `batch/server/batch-list.ts`, kontrak `src/shared/dataset/batch-list.ts`.

- Lebar penuh dan kepala halaman memakai `PageHeader` (§11.4.5).
- Urutan halaman: judul + "Kelompok baru" (`BUTTON_ACTION`, ADMIN) → tab Semua/Aktif/Selesai dengan jumlah (`aria-pressed`) → pencarian nama lokasi (jeda 300 ms), filter tanggal pembelian (`DateRangePicker` `dateOnly`), baris per halaman (10/25/50) → tabel → `TablePager`.
- Kolom: No., Nama lokasi, Tanggal pembelian, Pengujian suhu ruang, Pengujian suhu dingin, Status, Aksi. ID batch tidak ditampilkan. Nama lokasi = jenis sumber + lokasi pembelian ("Pasar Ciroyom"; `placeKey`), tanpa awalan ganda bila lokasi sudah menyebutnya; pencarian dan urutan memakai teks yang sama. Semua kolom data dapat diurutkan (`aria-sort`); tanpa pilihan, aktif dulu lalu tanggal terbaru.
- Progress: bar + persen. Target 9 tahap (suhu ruang) dan 7 tahap (suhu dingin); tahap tambahan memperbesar pembagi. Keterangan di bawah bar: "Tahap N berjalan" hanya saat ada sesi OPEN, selain itu "x dari y tahap", "Belum dimulai", atau "Tidak diuji" (tanpa bar).
- Selesai = kedua pengujian 100% atau diakhiri lewat "Akhiri pengujian" di detail.
- Aksi: "Lanjutkan" (`BUTTON_PRIMARY`, ADMIN + aktif), selain itu "Lihat" (`BUTTON`); keduanya ke halaman detail kelompok (§11.5.2).
- Pencarian, filter, urutan, dan halaman ada di query URL, dan dihitung di server atas seluruh data.
- State: memuat, kosong, tidak ada yang cocok + "Reset filter", galat + "Coba lagi". Data lama diredupkan selama halaman baru dimuat.
- Tabel bergulir horizontal di dalam region-nya (lebar minimum 960 px).

### 11.5.2 Detail kelompok

**Sumber:** `src/features/batches/pages/{BatchDetailPage,CapturePage,SessionResultPage,SessionEditPage}.tsx`, `components/detail/*`, `components/quality/*`, model `model/detail-view.ts` dan `model/result-view.ts`.

| Rute (`src/app/(dashboard)/`) | Isi |
| --- | --- |
| `/batches/[batchId]?tab=ringkasan\|foto\|sr\|sd` | Detail kelompok (bawaan `ringkasan`) |
| `/batches/[batchId]/capture` | Ambil data satu tahap (§11.10) |
| `/batches/[batchId]/sessions/[sessionId]` | Hasil pengujian |
| `/batches/[batchId]/sessions/[sessionId]/edit` | Edit tahap (§11.10) |

- Kepala: `PageHeader` dengan `back`, `badge` status Aktif/Selesai (titik + teks), dan aksi "Akhiri pengujian" (ADMIN; nonaktif bila pengujian suhu ruang dan suhu dingin sudah 100% atau seluruh grup sudah diakhiri).
- Tab (`DetailTabs`): tombol `aria-pressed` bergaris bawah dengan lencana (jumlah foto, SR, SD), bergulir di wadahnya sendiri.
- Tab Ringkasan: judul tanpa subjudul; empat kartu `PANEL` (grid 2×2 di bawah 768 px, empat sebaris mulai `md`) berisi label 14 px `--mu` dan satu baris nilai 24 px tebal, lokasi ditulis jenis + nama lewat `placeKey` ("Pasar Baru"); kartu perjalanan (`JourneyCards`: tiap tahap berpita judul `--av`/`--avtx` dengan nama dan waktu sebaris, bulan disingkat bila kartu di bawah 24rem; isi di `--inp`; barisnya tabel bergaya "Data semua sensor"), tabel udang (`ShrimpTable`, bingkai dan ukuran sel yang sama: judul kolom 14 px tebal, baris 40 px); aksi "Edit", unduh metadata dan data sensor, serta "Hapus" (`SummaryActions`; di bawah 768 px keempatnya berada dalam menu "Aksi" memakai `useMenu`, "Hapus" dipisah garis).
- Hapus kelompok (`DeleteBatchDialog`): selalu meminta kode kelompok diketik, menyebut jumlah tahap dan foto yang ikut hilang, lalu centang berhasil di dialog yang sama (§11.6).
- Tidak ada tombol Kunci kelompok dan tidak ada panel kualitas dataset/ML.
- Tab Suhu ruang / Suhu dingin (`components/detail/TestTab.tsx`): kolom persiapan 320 px mulai `xl` (di bawahnya menumpuk) berisi `ChamberStep` + Simpan, `CalibrationStep`, lalu kartu ambil data; tahap yang sedang merekam menggantikan kartu ambil data dengan `RunningStageCard`, dan hanya pilihan timepoint dan tombol rentang waktu yang tetap tersedia di bawahnya. Kanan: ringkasan kualitas data dan tabel "Data per tahap" (`StageTable`) dalam region bergulir. Sesi lama berstatus `locked` diperlakukan selesai; Tahap selesai dan `incomplete` punya tautan "Hasil"; "Unduh CSV" di baris hanya untuk tahap `incomplete`, tahap selesai mengunduhnya dari Hasil. Foto tahap dibuka di dialog maks. 80% tinggi layar berisi `PhotoThumb`.
- Tabel "Data per tahap": **satu baris teks per sel**. Kolom Tahap hanya `1 (H0)` tanpa jam berlalu; kolom Waktu `21:32–21:32 (1 menit)` dengan status (bila belum selesai) di sebelahnya, tanpa nama ruang atau alat. Tanpa `min-w` tetap dan tanpa rata kanan pada Suhu/Berat, supaya sisa lebar terbagi rata dan tidak menjadi celah. Bagian "Pengukuran awal historis" dihapus atas permintaan pemilik (datanya tetap di basis data); jangan dikembalikan. Bila lebar tabel di bawah 960 px (1296 px bila ada tahap tidak lengkap, karena tombolnya lima), tombol aksi tinggal ikon dengan `aria-label` + `title`, supaya kolom Aksi tidak terpotong di 1280 px. Bila barisnya tetap lebih lebar dari wadah (tahap tidak lengkap), kolom Aksi menempel di kanan mulai lebar wadah 720 px dan kolom data yang bergulir; di wadah lebih sempit kolom itu ikut bergulir. Semua kolom berperataan **kiri** dan berbobot **biasa**, kecuali nomor urut tahap yang tebal (`**1** (H0)`: nomor tebal, kode timepoint biasa): tidak ada satu kolom (mis. Aksi) yang rata kanan sendiri, dan tidak ada potongan sel lain yang ditebalkan. Kolom Aksi memakai `w-px` agar selebar tombolnya.

#### 11.5.3 Edit tahap

Susunannya sama dengan Ambil data: kartu "Waktu pengambilan data" (mulai, durasi), kartu data per udang (`MeasurementRows`, foto tersimpan tampil sebagai miniatur) beserta foto tambahan, dan panel ringkasan di kanan dengan satu tombol "Simpan perubahan" lalu "Batal". Perubahan foto baru berlaku saat disimpan; dialog konfirmasi menyebut akibatnya (data sensor ditautkan ulang, foto lama dihapus). Halaman ini **tidak** menampilkan kartu kualitas data (total pembacaan, kelengkapan, keberhasilan dan waktu kirim, konsistensi interval): Edit hanya berisi yang bisa diubah, dan kualitas data dibaca di halaman Hasil tahap. Jangan dikembalikan. Logika "apa yang berubah" ada di `features/batches/model/stage-edit.ts`; backend tidak berubah.
- Halaman Hasil pengujian (`/batches/[batchId]/sessions/[sessionId]`, `pages/SessionResultPage.tsx`): tautan kembali ke tab `sr`/`sd`, chip timepoint dan status **di atas** judul (`PageHeader` prop `eyebrow`), judul, baris tanggal · jam · durasi, aksi "Unduh CSV", lima kartu kualitas, lalu kartu grafik. **Tidak ada** baseline/puncak/delta, "Informasi tahap", atau foto di halaman ini; jangan ditambahkan tanpa diminta (foto ada di tab Foto dokumentasi dan tombol foto tabel tahap). Suhu ruang dan suhu dingin memakai halaman yang sama.
- Grafik hasil (`features/chambers/components/result/SessionChart.tsx`): **area, tanpa pilihan jenis grafik**. Dua tab `aria-pressed` bergaya tab detail kelompok: "Sensor gas" (MQ-137, MQ-136, MQ-4 bersama dalam satu grafik, sumbu Y dari nol) dan "Suhu & kelembapan (DHT-22)" (dua grafik). Semua sensor di tab tampil sekaligus; jangan dipecah menjadi satu tombol per sensor. Sumbu X detik sejak awal sesi, arsiran baseline 0–120 detik, legenda di bawah grafik.
- Zoom dan geser sama dengan dashboard (`useChartViewport`: roda/cubit, seret, keyboard, ketuk dua kali; ikon "i" menjelaskannya). Tidak ada panel baca, penanda maks/min, atau garis rata-rata di halaman ini. Baris data, pemutusan garis pada jeda, dan tick waktu ada di `features/chambers/client/session-series.ts`.
- Ringkasan memakai tipografi kartu detail kelompok (`TITLE`, `SUBTITLE`, nilai 24 px) dan mengikuti tab. Tanpa pembacaan, tab, kerangka grafik (berisi pesan), legenda, dan kartu (`—`) tetap tampil.
- Permukaan: tab, kartu grafik, dan kartu ringkasan berdiri langsung di latar halaman. **Jangan** membungkusnya dalam satu kartu besar (kartu di dalam kartu berwarna sama tampak putih di atas putih). Kartu ringkasan memakai warna kartu sensor dashboard (`bg-[var(--t)]`, garis atas 4 px `--c`).
- Sebutan sensor sama dengan dashboard: kunci `sensor.mq137Gas`, `sensor.mq136Gas`, `sensor.mq4Gas`, `sensor.temp(Gas|Title)`, `sensor.hum(Gas|Title)`. Jangan membuat kunci keterangan gas sendiri per halaman.
- Tanpa teks berulang: tab "Sensor gas" dan "Suhu & kelembapan" (nama sensor sudah ada di legenda), judul ringkasan tanpa "(fase sampel, ADC)". Satuan ditulis **di belakang angka** ("216 ADC", "27,1 °C", "65,3 % RH") dengan desimal dashboard (gas 0, DHT22 1); nilai kosong `—` tanpa satuan. Bahwa baseline tidak dihitung cukup disebut sekali di keterangan arsiran.
- Fitur tidak saling mengimpor: `ResultCharts` menerima grafik sebagai prop `chart`, dirangkai di `app/(dashboard)/batches/[batchId]/sessions/[sessionId]/page.tsx`.
- Server (`listSessionReadings`): pembacaan yang belum tertaut tidak punya `is_baseline`, jadi fase baseline-nya ditentukan dari waktu (< 120 detik), bukan dianggap sampel.

**Card Kualitas Data** (`components/quality/DataQualityCard.tsx`).

- `scope="group"` ("Ringkasan semua tahap", lewat `GroupQualitySummary`): Kelengkapan data, Keberhasilan pengiriman, Median latency, Konsistensi interval (jeda terpanjang). `scope="stage"` (halaman Hasil) menambah "Total pembacaan" di depan.
- Kartu metrik: ikon 16 px dalam kotak 32 px `--navon`, label `text-xs`, angka `text-2xl`, satuan dan keterangan `--mu`. Kolom mengikuti lebar wadah (`@container`): 1, 2 dari 480 px, lalu 4 (group) atau 5 (stage) dari 768 px.
- Nilai yang tidak bisa dihitung = `—` tanpa satuan dan keterangan. Memuat: judul tetap, angka kerangka abu-abu. Gagal: pesan galat + "Coba lagi" di tempat kartu.
- Membawa `.v2` sendiri. Rumusnya di [architecture.md](architecture.md).

### 11.6 Konfirmasi dan umpan balik berhasil

**Sumber:** `src/components/ui/ConfirmModal.tsx`, `ChoiceModal.tsx`, `SuccessModal.tsx`, `ModalShell.tsx`, `SuccessCheck.tsx`, `SuccessNotice.tsx`; keyframes `success-*` di `src/app/globals.css`.

| Keadaan aksi | Komponen |
| --- | --- |
| Merusak atau tidak bisa dibatalkan (hapus) | `ConfirmModal`: peringatan → "Memproses…" → centang di dialog yang sama |
| Pertanyaan sebelum lanjut, tanpa permintaan ke server (tinggalkan halaman, pindah tahap, kurangi jumlah udang) | `ChoiceModal`: Batal dan satu aksi, langsung tertutup, tanpa centang berhasil |
| Berhasil setelah dialog lain sudah tertutup (akhiri pengujian) | `SuccessModal` |
| Berhasil tanpa dialog (simpan, unggah, mulai sesi) | Toast `SuccessNotice` (hilang sesudah 5 detik) |
| Berhasil di sebelah tombol simpan (mode koreksi) | `SuccessCheck size="sm"` + teks `role="status"` |

- `ConfirmModal`: `onConfirm` mengembalikan `false` atau melempar galat bila gagal; dialog tetap terbuka dan menampilkan `error`. Jangan menutupnya dari `onConfirm`; `onCancel` dipakai untuk batal maupun selesai.
- Induknya harus tetap terpasang sesudah item hilang, supaya centang tidak ikut lenyap.
- Dialog dan toast membawa cakupan token sendiri (`v2 contents`), jadi sama di halaman v2 maupun halaman lama.
- Tampilan berhasil menutup sendiri sesudah 1,8 detik, juga lewat "Tutup", Esc, atau klik latar. Selama diproses dialog tidak bisa ditutup.
- Satu aksi satu umpan balik: aksi berdialog tidak menambah toast.
- **Tata letak dialog** (`ModalShell`): lebar mengikuti isi, 320–448 px dan tidak melebihi layar dikurangi 32 px; jangan mengunci lebar tetap (dulu `max-w-80`, judul berisi kode pecah di tanda hubung). Teks `text-balance`: tidak boleh ada baris yang hanya berisi satu kata. Judul `text-base`, `md:text-lg`: pada 18px judul berkode kelompok tidak muat di 375 px.
- Tinggi dialog maksimal 80% layar (`max-h-[80dvh]`), isinya bergulir di dalam; berlaku untuk semua dialog `ModalShell`, jadi latar tetap terlihat di ponsel.
- **Dua tombol selalu satu baris** memakai `DIALOG_ACTIONS`: Batal di kiri (`shrink-0`, fokus awal), aksi di kanan (`flex-1`). Jangan menumpuknya, juga di ponsel; bila label aksi tidak muat di 375 px, pendekkan labelnya.

### 11.7 CreateChamberModal

**Sumber:** `src/features/chambers/components/CreateChamberModal.tsx`.

Modal solid slate dengan radius 24px, maksimum lebar 576px dan tinggi 90vh. Header/footer terpisah; bagian form dapat digulir. Overlay hitam 75% dengan blur 8px.

Form mencakup kode, nama, deskripsi, status aktif, dan opsi pasangan perangkat: alat baru, alat terdaftar, atau lewati. Aksi simpan bergradasi cyan–blue. Fokus awal menuju input pertama, scroll body dikunci selama modal terbuka, dan Escape/backdrop menutup modal.

Keberhasilan mengubah isi modal menjadi ringkasan pendaftaran/perangkat dengan warna emerald. Tampilan keberhasilan ini didokumentasikan dari kode; pembuatan chamber baru tidak diperlukan untuk analisis design system.

### 11.8 Tabel data dashboard (ReadingTable)

**Sumber:** `src/features/chambers/components/dashboard/ReadingTable.tsx`, `src/components/ui/TablePager.tsx`, data `src/features/chambers/hooks/useHistoryTable.ts`.

Tampilan Tabel pada panel grafik: semua sensor per baris dengan urutan kolom sama dengan kartu (Waktu WIB, MQ-137, MQ-136, MQ-4, Suhu, Kelembapan — `SENSOR_COLUMNS` diturunkan dari `CARD_ORDER`), kolom sensor terpilih disorot warna sensornya, header 40 px dapat diurutkan (`aria-sort`), 10/25/50/100 baris per halaman (bawaan 25), Refresh (`BUTTON`), dan Unduh CSV (`BUTTON_ACTION`, selebar penuh di ponsel). Kolom "Kualitas waktu" sudah dihapus dari tampilan. Kolom Waktu menempel di kiri (`sticky left-0`) saat tabel digeser di ponsel.

- Jendela dan `snapshotWatermark` dibekukan saat tabel dibuka, saat rentang/mode/perangkat/chamber berubah, atau Refresh; halaman, urutan, dan CSV memakai batas yang sama.
- Bekukan ulang karena lingkup berubah mengosongkan baris dan total pada render yang sama (galat atau CSV tidak memakai data jendela lain). Refresh mempertahankan baris lama (redup) sampai halaman baru datang.
- State: memuat (juga selama Refresh dengan total 0), kosong, galat + "Coba lagi" (termasuk kueri yang dihentikan setelah 15 dtk, 503 `QUERY_TIMEOUT`), baris baru di atas snapshot, CSV terlalu besar (413; batasnya diatur server, jadi pesan tidak menyebut angka dan tidak ada peringatan dini), CSV tersimpan.
- Paginasi (`TablePager`): tombol 40 × 40 (`BUTTON_ICON`/`BUTTON`), halaman aktif `BUTTON_CURRENT`.

### 11.9 NotificationBell dan SuccessNotice

| Komponen            | Perilaku dan gaya                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `NotificationBell`  | Trigger minimum 44px; badge rose untuk unread; hitungan di atas 9 ditulis `9+`; dropdown gradasi biru                    |
| Modal kesiapan sesi | Ikon centang emerald; judul “Sesi Siap Dimulai”; checkbox audio; panel maksimum 448px                                    |
| `SuccessNotice`     | Toast fixed kanan bawah; emerald-600/80, border emerald-400/50, blur dan bayangan; `role="status"`, `aria-live="polite"` |
| `useSuccessNotice`  | Pesan menghilang setelah 5000ms atau ditutup pengguna                                                                    |

Pada mobile, toast memakai offset kiri dan kanan 16px; mulai `sm` menggunakan posisi kanan dengan maksimum lebar 448px. Audio notifikasi bergantung izin autoplay browser dan interaksi pengguna; audio bukan satu-satunya indikator kesiapan.

### 11.10 Unggah foto tahap

**Sumber:** `src/features/batches/components/wizard/MeasurementRows.tsx`, `BatchPhotoPicker.tsx`, `components/detail/StageEditForm.tsx`.

Susunan `MeasurementRows` mengikuti lebar kartunya (`@container`): menumpuk, dua kolom mulai 480 px, dan satu baris tabel mulai 720 px, supaya keterangan foto tidak terpotong di tablet.

Halaman Ambil data memakai baris foto per udang dan berat (`MeasurementRows`) ditambah `BatchPhotoPicker` untuk foto lain (galeri, seret, kamera di ponsel). Halaman Edit tahap memakai komponen yang sama dengan foto tersimpan sudah terisi; ganti, hapus, dan keterangan baru berlaku saat "Simpan perubahan" (foto lama dihapus hanya sesudah penggantinya terunggah). Caption bawaan `kegiatan-udang<no>-tahap<no>-sr/sd`; format itu bukan validasi, caption hanya wajib diisi dan dibatasi 140 karakter.

## 12. Form dan validasi

### 12.1 Anatomi field

Urutan field yang digunakan wizard:

```text
Label + penanda wajib (*)
Input / select / radio
Helper text atau pesan error
```

| Elemen        | Spesifikasi wizard batch                                                        |
| ------------- | ------------------------------------------------------------------------------- |
| Wrapper field | Kolom vertikal, gap 6px                                                         |
| Label         | 13px, semibold, putih 85%                                                       |
| Input         | Lebar penuh, `px-3 py-2.5`, radius 12px, hitam 25%, border putih 10%, teks 14px |
| Placeholder   | Putih 30%                                                                       |
| Helper text   | 12px, putih 70%                                                                 |
| Required mark | Bintang rose-400; penjelasan arti tanda pada awal halaman                       |
| Input focus   | Border emerald-400/60 dan ring emerald-400/50 2px                               |
| Invalid       | Border rose-400/60, ring rose-300/50, pesan 11px rose-300                       |

Login (tema terang) memakai input tinggi 44px, teks 16px agar Safari iOS tidak memperbesar halaman, border slate, focus ring teal, serta pesan wajib-isi di bawah field (`aria-invalid`, `aria-describedby`). Form perangkat memiliki beberapa field lebih padat dengan padding 6–8px serta focus border cyan. Form edit detail batch memakai input 14px dan focus border emerald, tetapi belum seluruh ring mengikuti wizard.

### 12.2 Jenis kontrol

Dashboard v2 memakai kontrol kustom (§11.4.7). Baris Datetime-local dan Select di tabel ini menggambarkan halaman lama.

| Kontrol                 | Pola yang ada                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------------- |
| Text / email / password | Surface gelap; toggle tampil/sembunyi password pada login dan perangkat                         |
| Number                  | Unit disebut pada label; batas dan step mengikuti field; beberapa memakai `inputMode="decimal"` |
| Datetime-local          | Label waktu WIB pada pencatatan; wizard menggunakan `[color-scheme:dark]`                       |
| Select                  | Kontrol native dengan styling gelap; isi option mengikuti konteks                               |
| Radio wizard            | Radio native di dalam label berbentuk chip/kartu; pilihan aktif emerald                         |
| Radio edit detail       | Radio native beraksen cyan; tampilan lebih ringkas daripada wizard                              |
| Checkbox                | Aksen emerald untuk proses, rose untuk seleksi hapus, cyan pada konteks tertentu                |
| File upload             | Foto JPEG/PNG, preview, caption per gambar, dan aksi hapus                                      |

Catatan wizard setelah revisi langkah “Kondisi Udang”:

- **Kondisi awal udang** memakai radio chip native (dua pilihan: mati/hidup), bukan select. Fieldset-nya ber-`tabIndex={-1}` agar fokus programatik dari pesan error mendarat di grup pilihan.
- **Jumlah total udang (ekor)** (minimal 1, acuan 1–10; di luar acuan hanya peringatan amber) memunculkan daftar **pengukuran per ekor** di area bergulir `max-h-80`: setiap baris “Udang N” punya input suhu (°C) dan panjang (cm) **tanpa rentang** dan menerima desimal (maks 2 angka desimal). Baris 1-based sehingga pesan error memakai kode `shrimpTemp-N` / `shrimpLength-N`. Baris di luar viewport memakai `content-visibility: auto` agar jumlah besar tetap ringan.
- **Suhu cool box** (berangkat, di pasar, di lab) menerima angka desimal apa pun; nilai **4 °C atau lebih** memunculkan peringatan `role="status"` di bawah input (bukan galat); suhu di bawah 4, termasuk minus berapa pun, tidak diperingatkan. Semua nilai tetap bisa disimpan.
- **Suhu awal udang saat pembelian (°C)** dan **Panjang udang (cm)** di bawah daftar bersifat **disabled** dan terisi otomatis dari rata-rata baris tersebut (pembulatan 2 desimal), dengan helper text yang menyebut asal angkanya.
- **Berat total udang saat pembelian (g)** tetap satu kolom karena berat ditimbang sekaligus untuk semua udang.
- Langkah **Pengelompokan** memuat waktu tiba, suhu cool box di lab, dan **dua** kolom jumlah udang per sesi: **suhu ruang (SR)** dan **suhu dingin (SD)**.
- **Temuan visual udang** berada di langkah Kondisi Udang dan berlaku untuk kedua grup.

### 12.3 Validasi dan progres

- Wizard terdiri dari “Pengadaan”, “Kondisi Udang”, dan “Pengelompokan”.
- Melompat ke langkah berikutnya memvalidasi langkah yang dilewati.
- Field invalid diberi `aria-invalid`; sejumlah field juga memiliki `aria-required`.
- Error tampil dekat field dan tersedia error tingkat form dengan `role="alert"`.
- Fokus diarahkan ke field bermasalah; error dapat dibersihkan ketika nilainya diperbaiki.
- Pesan menjelaskan syarat secara konkret, misalnya “Wajib diisi.” atau batas jam pengadaan.
- Aksi utama memakai label tujuan langkah, misalnya “Lanjut ke Kondisi Udang”.
- Tombol bawah wizard berada dalam action bar sticky dengan latar `slate-900/85`, blur, border, dan radius 16px.

Aturan bisnis seperti rentang suhu, urutan keberangkatan–pembelian–kedatangan, dan jendela 05:00–12:00 WIB berasal dari `src/features/batches/model/batch-wizard.ts` dan `src/shared/dataset/dataset.ts`. Durasi perjalanan dihitung dari jam berangkat sampai jam tiba. Jangan menduplikasi aturan ini sebagai nilai desain yang terpisah.

Draf disimpan otomatis di server; foto tidak ikut tersimpan dan dipilih ulang. Judul di daftar draf harus bisa membedakan draf (`draftTitle`): lokasi pembelian, lalu lokasi awal, keduanya diikuti tanggal dan jam berangkat; tanpa lokasi "Draf {tanggal, jam}". Judul yang masih sama diberi nomor urut dan judul tidak dipotong. Catatan yang berlaku untuk semua draf diletakkan di atas daftar, bukan di bawah item terakhir. Foto dan captionnya tersimpan bersama draf, jadi **Lanjutkan** memulihkan keduanya (tombol menampilkan "Memuat foto…").

Pemilih foto dokumentasi tahap 1–3 (bukan baris foto udang tahap 4–5) menerima **seret-lepas** (`useFileDrop` di `src/components/ui/`) di samping tombol pilih berkas: area menyorot saat berkas melintas, aturan penolakan sama dengan pemilihan biasa, dan berkas yang meleset tidak dibuka browser. Petunjuk "seret ke sini" hanya tampil mulai 768 px.

### 12.4 Wizard kelompok v2

`/batches/new` dan `/batches/[batchId]/edit` memakai lima tahap: Keberangkatan, Pembelian, Kedatangan, Pengujian suhu ruang, Pengujian suhu dingin. Komponennya ada di `src/features/batches/components/wizard/`; kelas kartu, input, dan teks dipusatkan di `wizard/styles.ts`.

- **Susunan:** `PageHeader` → status draf → `StageStepper` (2 kolom, 3 pada `md`, 5 pada `xl`) → kartu tahap dengan panel aksi dan legenda di samping pada `xl`.
- **Status tahap** selalu nomor + teks: Belum diisi, Sedang diisi, Terisi, Perlu dilengkapi.
- **Tahap pengujian dibuka berurutan:** ruang deteksi → kalibrasi tahap 1 → kalibrasi tahap 2 → sesi dan hasil. Bagian yang belum boleh diisi dibungkus `<fieldset disabled>` dengan pemberitahuan gembok; tombol utama tetap aktif dan menjelaskan alasannya saat diklik.
- **Foto:** JPG atau PNG. Batas ukuran hanya disebut bila terlampaui.
- **Koreksi:** mode edit hanya mengirim field yang berubah. Setiap koreksi dicatat di `batch_revisions`.

## 13. Visualisasi data dan aturan penyajian angka

### 13.1 Spesifikasi grafik

**Sumber:** `src/features/chambers/components/dashboard/SensorChart.tsx`, `SensorTooltip.tsx`, model `src/features/chambers/client/{chart-view,series,ranges}.ts`.

| Properti | Implementasi |
| --- | --- |
| Library / tipe | Recharts `AreaChart`, satu sensor per grafik (sensor kartu terpilih); garis `--c`, isi area `--c` dengan opasitas `--aro` |
| Satuan | Nilai mentah ADC untuk gas (judul sumbu "Nilai sensor (ADC mentah)"), °C dan % RH untuk DHT22; bukan ppm |
| Rentang | 1/3/5/15 menit, 1/4/16 jam, 1/3 hari, 1/4 minggu, 1/3/6 bulan, 1 tahun; bawaan 15 menit (`ranges.ts`) |
| Resolusi | Bucket 0,5 dtk (≤ 1 hari), 5 dtk (≤ 7 hari), 30 dtk (≤ 30 hari), 1 menit (≤ 92 hari), 5 menit; judul sumbu X menulis langkah dan jumlah titik |
| Sumbu X | Tick sejajar jam WIB (`axisStepMs`, 5–9 tick), baris tanggal di bawah jam bila rentang > 1 hari |
| Penanda | Garis rata-rata putus-putus, label Maks/Min/Terakhir dengan titik |
| Deret | Hanya titik nyata sensor terpilih (`sensor-series.ts`, `toSensorPoints`); sensor yang lebih lambat dari bucket (DHT22) tetap satu garis, tidak jadi titik-titik tersebar |
| Celah | `connectNulls={false}`; garis putus bila selisih dua titik nyata > 3 × irama (median selisih), tidak kurang dari 4 × langkah bucket dan tidak lebih dari 60 dtk (`gapThresholdMs`); catatan di bawah grafik menjelaskan garis putus |
| Sumbu Y | Rentang minimum per sensor (`MIN_Y_SPAN`: 50 ADC, 4 °C, 10 % RH) agar derau kecil tampak datar; melebar mengikuti data bila lebih besar; kelembapan dijepit 0–100 (`Y_CLAMP`). Di ponsel (< 480 px) sumbu Y 64 px dan margin kanan 16 px (`chartInsets`) |
| Zoom dan geser | Tanpa tombol, seperti grafik pasar: gulir roda atau cubit memperbesar di titik kursor, seret atau Shift + gulir menggeser, ketuk dua kali menyetel ulang, keyboard `+ − ← → 0 F Home End`. Perubahan gestur dikumpulkan per frame (`requestAnimationFrame`), dan hover disimpan di `chart-hover.ts` di luar state React supaya grafik tidak dirender ulang tiap gerakan mouse. Kursor: crosshair (diam), kaca pembesar + atau − saat zoom, tangan saat menyeret. Geser vertikal satu jari tetap menggulir halaman (`touch-action: pan-y`). Model murni `chart-viewport.ts`, gestur di `useChartViewport`. Saat Terkini, tampilan yang menempel di ujung kanan ikut bergeser; menggeser menjauh membekukannya dan memunculkan "Kembali ke terkini". Zoom minimum 8 titik, minimal 5 dtk. Maks/Min saat di-zoom dihitung dari titik yang tampak |
| Jenis grafik | Pemilih satu tombol (`ChartToolbar`, menu `useMenu` dengan `role=listbox`), dikelompokkan: Garis, Garis dengan penanda, Garis tahap · Area, Dasar rata-rata · Kolom, Rentang min–maks. Bawaan Area; pilihan diingat di perangkat (`useChartType`). Kolom selalu berawal dari nol; Dasar rata-rata mewarnai area di atas dan bawah rata-rata jendela (titik potong disisipkan); Rentang menampilkan min–maks per kolom waktu. Jenis khas pasar saham (lilin, Heikin Ashi, Renko) sengaja tidak ada: data berupa rata-rata per bucket, bukan buka/tutup (`chart-type.ts`) |
| Ruang kosong kanan | Sumbu X memanjang sekitar 10 % rentang (minimal 8 langkah bucket) melewati ujung jendela, diarsir dan diberi garis putus di batas data (`futureHeadroomMs`). Pada Terkini ruang itu terisi seiring nilai baru masuk; pada data terakhir dan Riwayat tetap kosong sebagai tanda data berakhir |
| Tooltip | Ringkas: tanggal lengkap + jam WIB dan nilai sensor terpilih; tidak berisi daftar sensor. Kelima sensor ada di `ChartReadout` di bawah grafik (tidak menutupi plot, tinggi tetap), diisi oleh hover, ketuk, atau seret |
| Animasi | Mati (`isAnimationActive={false}`); animasi lain mati pada `prefers-reduced-motion` |
| Data kosong | Pesan state (`chartNotice`): belum ada data, rentang kosong + "Tampilkan data terakhir", semua sensor error, galat + "Coba lagi" |

### 13.2 Semantik Live, Riwayat, dan koneksi

Status **Live** menunjukkan jendela waktu grafik yang mengikuti waktu berjalan. Status **Riwayat** menunjukkan jendela historis yang disematkan. Live tidak menjamin perangkat sedang ONLINE; status koneksi perangkat disajikan pada badge yang berbeda.

Jika rentang kosong tetapi ada pembacaan terdahulu, UI menawarkan “Tampilkan data terakhir”. Jika fetch gagal, UI menampilkan pesan dan aksi coba lagi. Ikon info di ujung legenda grafik menjelaskan bahwa `--` berarti tidak ada data, garis terputus berarti tidak ada kiriman alat, dan titik tunggal berarti alat hanya mengirim satu pembacaan di sekitar waktu itu.

Bila alat mengirim baris tetapi seluruh sensor melaporkan error, grafik diganti pesan state (“semua sensor melaporkan error (tanpa nilai)”) — bukan kanvas kosong tanpa penjelasan. Legenda menandai seri yang tidak punya nilai pada rentang itu.

**Kerapatan data vs resolusi.** Grafik selalu meminta bucket 0,5 dtk, tetapi alat dapat mengirim lebih lambat (mis. ~1 dtk saat menunggu ACK broker). Karena itu langkah tooltip sama dengan jarak pembacaan yang benar-benar tersimpan, dan subjudul menampilkan `data tiap ±X dtk` (median selisih timestamp pada jendela, `client/cadence.ts`). Angka ini yang menjelaskan mengapa tooltip bisa melangkah 1 dtk walau resolusi grafik 0,5 dtk; jangan mengubah label resolusi menjadi klaim kerapatan.

### 13.3 Format angka, unit, dan nilai kosong

| Konteks                    | Format aktual                                       |
| -------------------------- | --------------------------------------------------- |
| Kartu/tile suhu dan kelembapan | Satu desimal per bahasa, contoh `27,5 °C` (id) / `27.5 °C` (en); `% RH` |
| Kartu/tile gas             | Bilangan bulat ber-pemisah ribuan per bahasa, contoh `1.030 ADC` (id) |
| Tooltip grafik             | Format kartu + tanggal lengkap dan jam WIB |
| Nilai valid terakhir       | Angka redup + `Terakhir valid: HH:mm:ss WIB` + badge kualitas; hanya bila nilai kini null dan nilai valid ≤24 jam |
| Tabel telemetri            | Umumnya satu desimal dan rata kanan                 |
| Detail pencatatan batch    | `Intl.NumberFormat('id-ID')`, maksimum satu desimal |
| Tabel suhu/berat sesi      | `Intl.NumberFormat('id-ID')`, maksimum dua desimal  |
| Angka kosong monitoring    | Em dash `—` (juga untuk NaN/Infinity)               |
| Nilai kosong detail batch  | Em dash `—`                                         |
| Berat/panjang/jumlah       | `g`, `cm`, dan `ekor` pada konteks pencatatan       |

Data yang tidak ada tidak boleh diganti angka nol. Nilai raw ADC tidak boleh dilabeli sebagai konsentrasi gas terkalibrasi. Pembulatan dan pemisah desimal saat ini berbeda antara monitoring dan pencatatan; hal ini merupakan temuan standardisasi.

### 13.4 Status kesegaran (aturan P1–P5)

**Sumber:** `src/shared/dataset/freshness-reference.ts` (tabel ambang dan klasifikasi MQ-137, dipakai penilaian sesi dan ekspor), `src/features/chambers/client/card-view.ts` dan `sensor-cards.ts` (kartu).

Sejak 1.14 **kartu sensor tidak menampilkan penilaian kesegaran**: tidak ada badge Segar / Dapat dikonsumsi / Busuk dan tidak ada bar tiga zona. Kartu hanya menyajikan pengukuran, sehingga tidak ada kesan hasil uji pada data mentah. Penilaian berbasis ambang tetap ada di sisi data (sesi pengujian, ekspor CSV) dan bukan hasil model ML maupun uji laboratorium.

| Aturan | Isi |
| --- | --- |
| P1 | Kartu menampilkan nilai, perubahan rentang, dan keadaan data saja. Keadaan data: Sensor error (kualitas terbaru ≠ OK, nilai valid terakhir tampil redup bersama waktunya), Tidak ada data (rentang termuat tetapi kosong), Memuat, Tidak tersedia. Data normal tanpa badge. |
| P2 | Data kosong tetap `—`, tidak pernah nol, dan tidak ada data yang dibuang: nilai, perubahan, Min/Maks/Rata-rata, dan nilai valid terakhir tidak berubah. |
| P3 | Ringkasan server tetap memuat `mq137Median30s` (kontrak API tidak berubah); dashboard tidak lagi mengambil ringkasan 30 detik terpisah, sehingga satu permintaan ringkasan lebih sedikit tiap 2 detik. |
| P4 | Status strip konteks (grup sesi SR/SD, "tidak ada pengujian") tidak berubah. |

Badge keadaan data selalu ikon + teks (tidak hanya warna).

## 14. Status, feedback, dan notifikasi

### 14.1 Matriks status

| Domain/status                             | Visual             | Label/perlakuan                                              |
| ----------------------------------------- | ------------------ | ------------------------------------------------------------ |
| Perangkat ONLINE (dashboard v2)           | `--on*`            | Chip titik + “Terhubung”                                     |
| Perangkat ONLINE, data > 15 dtk           | Netral             | Chip “Terhubung · tanpa data baru”                           |
| Perangkat OFFLINE                         | `--off*`           | Chip “Terputus · {tanggal jam} WIB”                          |
| Koneksi belum pasti / tanpa perangkat     | Netral             | “Status perangkat tidak diketahui” / “Belum ada perangkat terpasang” |
| Pengambilan data terganggu                | Peringatan         | Banner “Koneksi ke server bermasalah …”, data terakhir dipertahankan |
| Grafik Live                               | Titik hijau `--onbd` berdenyut (mati pada reduced motion) | Segmen “Terkini” aktif           |
| Grafik Riwayat                            | `--info*`          | Banner Info teal + segmen “Riwayat” aktif                    |
| Keadaan data pada kartu                   | `--danger` / netral | Ikon + teks: “Sensor error”, “Tidak ada data”, “Memuat”, “Tidak tersedia” (§13.4) |
| Sensor error pada kartu                   | `--danger`         | Badge “Sensor error”; nilai valid terakhir redup + waktunya  |
| Batch terbuka                             | Emerald            | “Terbuka”                                                    |
| Sesi open                                 | Cyan               | `open`                                                       |
| Sesi complete                             | Emerald            | `complete`                                                   |
| Sesi incomplete                           | Netral             | `incomplete`, dengan penjelasan dan aksi ulang bila tersedia |

Koneksi, freshness, quality sensor, quality waktu, dan kondisi request adalah dimensi berbeda. Jangan menyatukannya menjadi satu badge “normal/error” karena makna informasinya akan hilang.

### 14.2 Loading, empty, error, success

| Kondisi                          | Pola antarmuka                                                                         |
| -------------------------------- | -------------------------------------------------------------------------------------- |
| Loading halaman                  | Spinner cyan/putih dan ruang kosong terpusat                                           |
| Loading aksi                     | Tombol disabled, spinner, label “Memverifikasi…”, “Menyimpan…”, atau “Menyiapkan CSV…” |
| Loading tabel                    | Skeleton; data lama tetap dapat dirender dengan opacity berkurang                      |
| Tidak ada batch                  | Panel netral terpusat, pesan untuk membuat batch pertama                               |
| Tidak ada chamber                | Ikon, judul informatif, aksi coba lagi/tambah sesuai akses                             |
| Tidak ada data rentang           | Penjelasan rentang dan aksi membuka data terakhir jika tersedia                        |
| Request gagal                    | Alert rose dan aksi pemulihan sesuai konteks                                           |
| Mode riwayat karena alat offline | Banner amber yang menjelaskan data terakhir tersimpan                                  |
| Mutasi berhasil                  | Toast emerald atau layar keberhasilan pada modal                                       |

Hasil keberhasilan mutasi, seluruh error, dan notifikasi otomatis tidak dipicu satu per satu dalam pemeriksaan visual; spesifikasinya didasarkan pada implementasi komponen.

## 15. Pola halaman dan alur interaksi

| Halaman                | Susunan dan pola penting                                                                                                                                |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                    | Loading autentikasi → login bila belum masuk; pengguna terautentikasi diarahkan ke chamber aktif pertama; empty/error state bila chamber tidak tersedia |
| `/login`               | Logo, judul “Masuk”, email, kata sandi/toggle, “Ingat saya”, petunjuk “Lupa kata sandi?”, error autentikasi, tombol penuh, footer; video dekoratif di desktop |
| `/chamber/[chamberId]` | Status chamber → banner kondisi → metrik/grafik/ekspor → empat kartu sensor → footer                                                                    |
| `/batches`             | Heading + "Kelompok baru" → tab status → pencarian, tanggal pembelian, per halaman → tabel → paginasi (§11.5.1)                                        |
| `/batches/new` | Heading → status draf → lima tahap → form aktif + panel aksi (§12.4) |
| `/batches/[batchId]/edit` | Heading → lima tahap bebas dipilih → form atau koreksi sesi (§12.4) |
| `/batches/[batchId]`   | Heading/status/aksi → data pencatatan/edit → foto → kartu grup → tabel riwayat sesi → aksi sesi dan dialog terkait                                      |

### 15.1 Alur monitoring

1. Masuk ke aplikasi dan pilih chamber di header.
2. Periksa koneksi perangkat, freshness, dan kondisi request.
3. Baca suhu/kelembaban, tiga seri gas, dan kartu perangkat.
4. Ubah rentang grafik atau buka pembacaan historis terakhir.
5. Buka tabel riwayat atau unduh CSV.

### 15.2 Alur pencatatan

1. Buka Kelompok di navbar (ponsel: menu hamburger).
2. Pilih batch atau buat batch baru bila peran mengizinkan.
3. Isi pengadaan, kondisi/dokumentasi, lalu pengelompokan.
4. Tinjau data batch, foto, grup penyimpanan, dan timepoint.
5. Jalankan, lengkapi, edit, atau ulangi sesi sesuai status dan hak akses.

### 15.3 Pola akses berdasarkan peran

ADMIN memiliki aksi pengelolaan seperti tambah/hapus chamber, pembuatan/pengeditan/penghapusan batch dan pengelolaan sesi, sesuai guard halaman dan status data. VIEWER berfokus pada pembacaan/monitoring; aksi mutasi tertentu disembunyikan atau dibatasi.

Visibilitas tombol merupakan bagian presentasi. Aturan otorisasi sebenarnya tetap mengikuti API dan guard aplikasi; dokumen desain ini bukan pengganti matriks izin backend.

## 16. Motion dan microinteraction

**Centang berhasil** (`SuccessCheck`): lingkaran `scale`/`opacity` 200 ms, lalu garis centang digambar 300 ms (tertunda 150 ms). Ini satu-satunya pengecualian dari aturan "hanya `transform`/`opacity`" (`stroke-dashoffset` pada SVG 24 px). Dengan `prefers-reduced-motion` centang langsung tampil utuh. Tanpa library animasi.

| Efek           | Implementasi                       | Fungsi                                  |
| -------------- | ---------------------------------- | --------------------------------------- |
| Transisi warna | `transition-colors`                | Tombol, item menu, pilihan              |
| Transisi umum  | `transition-all`                   | Surface dan aksi tertentu               |
| Transform      | `transition-transform`             | Chevron menu, monogram hover            |
| Durasi default | 150ms dari theme Tailwind          | Bila komponen tidak menimpa durasi      |
| Spinner        | `animate-spin`, 1s linear infinite | Menunjukkan proses                      |
| Pulse          | `animate-pulse`, 2s infinite       | Orb biru, status, skeleton              |
| Ping           | `animate-ping`, 1s infinite        | Indikator Live dan riwayat telemetri    |
| Brand hover    | `group-hover:scale-105`            | Membesarkan monogram menjadi 105%       |
| Chevron menu   | `rotate-180`                       | Menandai menu terbuka                   |
| Grafik         | Animasi garis dimatikan            | Menjaga pembaruan data tanpa tween seri |

Halaman login punya gerak sendiri di `src/features/auth/components/login-motion.module.css`: isi kartu masuk bertahap (fade + geser 8px, 300ms ease-out, jeda 60ms per baris), adegan memudar masuk, lalu video loop memudar menimpa posternya setelah benar-benar berputar (desktop saja). Semuanya hanya `transform`/`opacity` dan berada di dalam `prefers-reduced-motion: no-preference`; spinner login memakai `motion-reduce:animate-none`.

Video login dijaga tetap ringan: `<picture>` membuat ponsel dan tablet portrait tidak mengunduh poster, sedangkan elemen `<video>` baru dipasang setelah `load` + idle, dan hanya bila layar `lg` landscape, tanpa `prefers-reduced-motion: reduce`, dan tanpa mode hemat data (`navigator.connection.saveData`). Video `muted`/`playsInline`/`loop`, dijeda saat tab tersembunyi, dan `/media/*` dikirim dengan `Cache-Control: immutable`; naikkan versi di nama berkas (`v3` → `v4`) setiap kali isinya diganti.

Resolusi video mengikuti layar supaya tetap tajam saat diperbesar tanpa membebani layar kecil. Varian 720p dipakai bila cukup; 1080p dipasang bila piksel fisik area adegan (ukuran kontainer setelah `object-cover` × `devicePixelRatio`, termasuk zoom browser) melebihi 1280 × 1,1. Pilihan hanya naik, tidak pernah turun, dan tetap 720p di jaringan `2g`/`3g`. Di tiap varian browser memilih `<source>` pertama yang didukung: AV1 (string codec lengkap, mis. `av01.0.08M.08`, agar browser tanpa dekoder AV1 tidak mengunduhnya) → VP9 → H.264. Poster memakai `srcset` 1280w/1920w. Ketajaman maksimum tetap dibatasi video sumber (1080p hasil generator AI); zoom di atas itu butuh sumber beresolusi lebih tinggi. Semua aset dibuat ulang dengan `node scripts/media/encode-login-scene.mjs <video-sumber> <vN>` (butuh ffmpeg).

Dashboard v2 mematikan animasi dan transisi untuk `prefers-reduced-motion: reduce` secara global di `.v2` (`theme.css`); animasi baru memakai `motion-safe:`. Gerak yang dipakai: titik Live berdenyut, chevron menu berputar 150 ms, laci menu mobile masuk dari kanan 200 ms `ease-out` (`@keyframes v2-drawer`). Hanya `transform`/`opacity` yang dianimasikan. Di luar login dan dashboard v2, belum ditemukan override reduced motion.

## 17. Accessibility

### 17.1 Dukungan yang sudah diterapkan

- `html lang="id"` dan landmark header, nav, main, footer.
- Skip link “Lewati ke konten utama” menuju `#konten-utama`, terlihat saat fokus.
- Menu profil memakai atribut menu serta navigasi keyboard dan pemulihan fokus saat Escape.
- Sejumlah dialog memakai `aria-modal`, nama dialog, deskripsi, fokus awal, dan Escape/backdrop.
- Wizard memiliki label input, required/invalid state, error alert, progress text, serta fokus ke field bermasalah.
- Tombol ikon penting memiliki `aria-label` atau teks pendamping.
- Toast sukses memakai live region polite; error menggunakan `role="alert"` pada banyak lokasi.
- Header tabel memakai `th scope="col"`.
- Warna status disertai label teks; null sensor tidak dipresentasikan sebagai nol.
- Banyak kontrol menggunakan `focus-visible:ring-2` dan minimum target 44px.
- Dashboard v2: kontrol 40 px (≥ target minimum WCAG 2.2 AA 24 px; di bawah anjuran 44 px demi grid 8 pt dan satu layar desktop), target di laci mobile 48 px; menu mobile memakai `<dialog>` modal (fokus terkunci, Esc, fokus kembali); segmen dan pilihan memakai `aria-pressed`; region tabel `tabIndex=0` agar dapat digulir dengan keyboard; tombol ikon punya `aria-label` + `title`.

### 17.2 Batasan yang perlu diperhatikan

| Area                | Kondisi yang ditemukan                                          | Rekomendasi                                                                              |
| ------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Keterbacaan         | Teks teknis 9–11px; sejumlah teks putih alpha 30–50%            | Uji kontras terhadap hasil komposit gradasi/panel dan uji pembesaran teks                |
| Modal               | Focus trap, restore focus, dan penguncian scroll belum seragam  | Buat primitive dialog bersama dengan perilaku keyboard yang konsisten                    |
| Target sentuh       | Ada tombol 42px, dismiss 20px, dan aksi teks yang lebih kecil   | Tetapkan ukuran target produk dan rapikan pengecualian                                   |
| Wizard tabs         | Ada `role="tablist"`/`role="tab"` dan `aria-selected`           | Lengkapi pola tab, relasi panel, dan interaksi keyboard bila tetap memakai semantik tabs |
| Dropdown notifikasi | Menggunakan role menu; interaksinya tidak selengkap menu profil | Samakan semantik dan dukungan keyboard dengan jenis kontennya                            |
| Motion              | Pulse/ping berulang tanpa override reduced motion aplikasi      | Tambahkan perilaku pengurangan gerak                                                     |
| Grafik              | Informasi visual disertai legend dan tabel riwayat              | Evaluasi pengalaman keyboard, pembaca layar, dan pembacaan alternatif data               |
| Form                | Error dekat field tersedia, relasi deskripsi belum seragam      | Hubungkan helper/error melalui `aria-describedby` secara konsisten                       |

Belum dilakukan pengukuran rasio kontras untuk seluruh kondisi komposit, audit pembaca layar, ataupun sertifikasi aksesibilitas. Karena itu dokumen ini tidak menyatakan aplikasi telah memenuhi tingkat kepatuhan tertentu.

## 18. UX writing dan lokalisasi

### 18.1 Gaya bahasa yang digunakan

Bahasa utama bersifat langsung dan operasional: “Masuk”, “Batch baru”, “Tabel Riwayat”, “Batal”, “Coba lagi”, “Simpan”, dan “Lanjut ke …”. Instruksi form menjelaskan waktu, unit, atau metode pengukuran di dekat field.

Istilah teknis yang tetap terlihat meliputi Chamber, ADC, open, complete, incomplete, dan cleaning. Dashboard chamber v2 dan navbarnya dua bahasa (`id`/`en`, §4.3); di bahasa Indonesia mode Live ditulis *Terkini* dan status ONLINE/OFFLINE ditulis *Terhubung*/*Terputus* (en tetap Live/Online/Offline); pesan dari database dan galat API tetap berbahasa Indonesia. Kapitalisasi dan istilah belum sepenuhnya seragam antarhalaman.

### 18.2 Pola pesan

| Jenis pesan    | Pola yang digunakan/diikuti                                            |
| -------------- | ---------------------------------------------------------------------- |
| Aksi           | Kata kerja + objek: “Unduh CSV”, “Tambah Chamber”, “Hapus draf”        |
| Proses         | Kata kerja proses: “Memverifikasi…”, “Mengunduh…”, “Memuat…”           |
| Error          | Jelaskan hal yang gagal dan berikan aksi bila tersedia                 |
| Validasi       | Sebut syarat spesifik: wajib, rentang nilai, format, atau urutan waktu |
| Kosong         | Jelaskan apa yang belum ada dan langkah berikutnya                     |
| Data historis  | Sebut bahwa data terakhir masih tersedia ketika alat offline           |
| Pemulihan draf | Jelaskan batas penyimpanan browser serta foto yang perlu dipilih ulang |

### 18.3 Waktu, angka, dan unit

- Pencatatan batch secara eksplisit memakai **WIB / Asia/Jakarta** melalui formatter dan konversi di `src/shared/dataset/dataset.ts` serta formatter detail batch.
- Sebagian waktu monitoring, grafik, tabel, dan notifikasi memakai `toLocaleString('id-ID')` atau `toLocaleTimeString('id-ID')` tanpa `timeZone` eksplisit. Locale Indonesia tidak otomatis menjamin zona WIB; hasil dapat mengikuti zona browser.
- Kontrol native `datetime-local` dapat menampilkan format mengikuti browser/OS, walaupun label dan interpretasi datanya adalah WIB.
- Monitoring menggunakan titik desimal dari `toFixed`; detail pencatatan memakai formatter Indonesia dengan koma desimal.
- Istilah satuan kelembaban bervariasi antara `%`, `%RH`, dan label “Kel”. Dashboard v2 memakai `% RH` dan kata "Kelembapan" (KBBI), tanpa "relatif".
- Dashboard v2 menulis waktu eksplisit WIB lewat `src/client/i18n/format.ts` dan `client/date-range.ts`: 24 jam tanpa AM/PM untuk `id`, AM/PM untuk `en`.

Untuk pengembangan berikutnya, pilih satu kamus istilah, format waktu, dan aturan pembulatan per jenis data sebelum menyatukan tampilannya. Jangan mengubah interpretasi data hanya demi konsistensi visual.

## 19. Panduan penggunaan dan pengembangan

### 19.1 Gunakan pola sesuai konteks

| Ketika membuat…              | Ikuti pola…                                                                |
| ---------------------------- | -------------------------------------------------------------------------- |
| Panel monitoring baru        | Surface kaca utama, radius 16px, padding 24px, aksen cyan                  |
| Form pencatatan baru         | `inputCls` dan struktur field wizard; label, unit, helper/error yang jelas |
| Aksi pencatatan              | Emerald transparan, teks emerald terang, label kata kerja                  |
| Aksi penghapusan             | Rose dan dialog konfirmasi dengan objek yang jelas                         |
| Nilai sensor utama           | Kartu sensor dashboard v2 (§11.3); satuan dan status terpisah              |
| Ringkasan perangkat sensor   | Kartu sensor v2: nama, foto, warna sensor, satuan, badge berteks           |
| Data tabular                 | Scroll lokal, header jelas, angka rata kanan, placeholder kosong eksplisit |
| Feedback keberhasilan mutasi | SuccessNotice atau ringkasan keberhasilan sesuai alur                      |
| Status koneksi/data          | Badge terpisah untuk koneksi, freshness, quality, dan request              |

### 19.2 Hal yang perlu dihindari

- Mengganti data kosong dengan `0`, menyambungkan garis grafik melintasi null, atau mengganti label raw menjadi ppm.
- Menganggap kelas `font-mono` membuktikan Geist Mono sudah dirender.
- Menambahkan palet baru untuk status yang sudah memiliki padanan warna.
- Menggunakan surface transparan tanpa mempertimbangkan latar dan kontras teksnya.
- Menyatakan seluruh tombol memiliki state fokus, disabled, atau ukuran target yang sama; implementasi saat ini masih bervariasi.
- Membuat tabel lebar yang memaksa halaman mobile ikut melebar.
- Membuat status hanya berupa dot warna tanpa label.
- Menganggap “Live” berarti perangkat ONLINE.
- Menganggap semua modal sudah memiliki focus trap hanya karena memakai `aria-modal`.

- Menyalin warna atau gaya tombol dari gambar contoh, bukan dari token dan `controls.ts`.
- Memakai dropdown, pemilih tanggal/jam, atau dialog konfirmasi bawaan browser.
- Membuat panel pemilih yang memenuhi layar ponsel.

### 19.3 Checklist review perubahan UI

- [ ] Warna, radius, padding, dan ukuran teks mengikuti pola konteks yang sudah ada.
- [ ] Font hasil render sesuai keputusan desain, dibuktikan dengan computed style.
- [ ] Default, hover, focus-visible, loading, selected, disabled, error, dan empty state ditinjau bila relevan.
- [ ] Teks tombol menjelaskan aksi dan unit data tidak ambigu.
- [ ] Nilai null, nol, data stale, dan request gagal tetap dapat dibedakan.
- [ ] Layout diuji pada lebar mobile, breakpoint `md`, desktop, dan konten panjang.
- [ ] Keyboard dapat mengakses kontrol; modal dan dropdown menjaga alur fokus.
- [ ] Tabel dan foto menggulir di container yang tepat.
- [ ] Penambahan/pengubahan pola bersama dicatat pada dokumen ini.
- [ ] Dashboard v2: kelas ditulis mobile-first; tidak ada scroll horizontal halaman di 375 dan 1280 px; diperiksa juga 768 dan 1536 px (§8.5).
- [ ] Dashboard v2: kontrol memakai `controls.ts`/`styles.ts`; ukuran pada grid 8 pt (§4.4); teks lewat `t()` di `id.json` dan `en.json`.

Checklist ini adalah panduan pemeliharaan berikutnya, bukan pernyataan bahwa seluruh butir telah lulus pada implementasi sekarang.

### 19.4 Aturan untuk pengembangan berbantuan AI (dashboard v2)

Bagian ini adalah ringkasan yang wajib diikuti agen AI maupun manusia saat mengubah dashboard v2; versi singkatnya ada di [AGENTS.md](../AGENTS.md).

1. **Cari dulu, jangan buat baru.** Tombol/select/chip/segmen → `controls.ts`; panel menu → `styles.ts`; warna → token `theme.css`; urutan sensor → `CARD_ORDER`; format angka/waktu → `src/client/i18n/format.ts`; rentang tanggal → `client/date-range.ts`.
2. **Mobile-first.** Tulis tampilan 375 px dulu, tambah `md:`/`xl:`; tata letak yang bergantung lebar komponen memakai container query (§8.5).
3. **Grid 8 pt** (§4.4): kontrol 40 px, jarak 8/16/24 px, teks 12–24 px dengan `leading-*` pasangannya; tanpa nilai ganjil/arbitrary.
4. **Token saja.** Tidak ada HEX atau warna Tailwind mentah (`text-red-500`) di komponen v2; status selalu ikon + teks.
5. **Data jujur.** Tanpa data `—`, bukan `0`; tidak ada data dummy, status hanya saat ada sesi, Live ≠ ONLINE.
6. **Dua bahasa.** Teks baru masuk ke `id.json` dan `en.json` (kunci sama); waktu WIB, 24 jam untuk Indonesia; *chamber* (en) = *ruang deteksi* (id).
7. **Aksesibilitas.** Tombol ikon ber-`aria-label`; pilihan memakai `aria-pressed`/`aria-checked`; dialog modal memakai `<dialog>` atau pola `useMenu`; hormati reduced motion.
8. **Verifikasi.** Periksa di browser pada 375, 768, 1280, 1536 px (overflow, susunan semua sensor), lalu `npx tsc --noEmit`, `npm run lint`, `npm run test:unit`. Model murni di `client/` diberi tes di `test/unit/features/chambers/client/`.
9. **Dokumentasi.** Pola bersama yang berubah dicatat di sini (§11, §21.2, §21.3).
10. **Tata letak halaman.** Lebar penuh dan `PageHeader` (§11.4.5): subjudul di baris bawah judul, aksi di kanan.

### 19.5 Aturan tetap dari tinjauan pemilik

Berlaku tanpa perlu diminta ulang. Versi singkat: [AGENTS.md](../AGENTS.md).

| Hal | Lakukan | Jangan |
| --- | --- | --- |
| Gambar contoh desain | Ikuti susunannya; warna, radius, ukuran, dan gaya tombol dari design system | Menyalin warna atau tombol merah penuh dari gambar |
| Pilihan tunggal | `SelectField` | `<select>` bawaan |
| Tanggal dan jam | `DateTimePicker`, `DateRangePicker`; jam/menit kolom gulir di kanan kalender; preset di kiri; "Simpan" | `type="date\|time\|datetime-local"`, dropdown jam, label "Terapkan" |
| Pemilih di ponsel | Lembar bawah paling tinggi 85%, latar gelap, saklar Tanggal/Jam, tombol tutup | Panel memenuhi layar atau menumpuk kalender dan jam |
| Saklar Mulai/Selesai | Dua kartu sama lebar: label di atas, jam di bawah | Label dan jam berdesakan sebaris |
| Hapus | `BUTTON_DANGER` + `trash`, konfirmasi `ConfirmModal` ("Apakah Anda yakin?", ikon peringatan) | Ikon silang, tanpa konfirmasi, `window.confirm` |
| Kata aksi hapus | "Hapus" + objek ("Hapus draf", "Hapus foto"); Inggris "Delete" | "Buang" / "Discard" untuk aksi yang sama |
| Tombol aksi | Berikon (`play`, `refresh`, `plus`, …) | Tombol teks polos |
| Kembali | Tautan `LINK_BACK` di atas judul ("Semua kelompok", "Kembali ke dashboard") | Tombol berkotak di slot aksi |
| Subjudul dan status | Digabung dalam satu paragraf, satu baris di desktop | Status sebagai baris terpisah |
| Kolom isian | Latar `--inp`; abu-abu hanya `[readonly]`/`disabled` | Varian `read-only:` yang membuat dropdown tampak mati |
| Foto | Miniatur 80/96 px, `PhotoViewer` dengan zoom halus; pesan bila berkas ditolak; teks "JPG atau PNG" | Miniatur 64 px, berkas diabaikan diam-diam, teks batas ukuran atau webp |
| Redesain | Frontend saja; data yang sudah ada tetap utuh | Mengubah backend tanpa diminta |

**Belum mengikuti aturan ini** (jangan dicontoh; ganti saat bagiannya diubah): `<select>` di `ListToolbar`, `ReadingTable`, `CreateChamberModal`; `window.confirm` di `EditBatchPage`.

## 20. Temuan dan rekomendasi standardisasi

Semua rekomendasi pada bagian ini **belum diterapkan oleh pembuatan dokumen ini**.

| Prioritas | Temuan aktual                                        | Dampak                                                   | Rekomendasi                                                                                      |
| --------- | ---------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Tinggi    | Alias Geist tidak mempunyai sumber font aktif        | Maksud `font-sans`/`font-mono` berbeda dari render Arial | Putuskan font resmi; muat melalui mekanisme font proyek atau gunakan stack sistem yang eksplisit |
| Tinggi    | Teks kecil dan alpha rendah pada surface transparan  | Keterbacaan berubah menurut latar                        | Ukur kontras hasil komposit dan rapikan skala teks metadata                                      |
| Tinggi    | Perilaku fokus modal tidak seragam                   | Navigasi keyboard dapat keluar dari dialog               | Konsolidasikan primitive dialog, focus trap, restore focus, dan scroll lock                      |
| Menengah  | Warna MQ-4 berbeda antara grafik/dot dan tabel/unit  | Identitas seri kurang konsisten                          | Buat satu pemetaan warna sensor yang dipakai seluruh representasi                                |
| Menengah  | Quality error pada MetricCard rose, SensorCard amber | Arti warna quality berbeda antarkartu | Selesai (v1.1): kartu lama dihapus; kartu v2 memakai satu pemetaan badge (`sensor-cards.ts`) |
| Menengah  | Button/Input/Badge/Card tersebar di konstanta lokal  | Perubahan mudah menghasilkan variasi tak sengaja         | Sebagian (v1.2): dashboard v2 memakai `controls.ts`; batch/login masih konstanta lokal            |
| Menengah  | Token produk sangat terbatas                         | Warna dan ukuran yang sama tersebar di TSX               | Bentuk lapisan primitive → semantic → component setelah nilai aktual disepakati                  |
| Menengah  | Media query dark hanya mengubah token dasar          | Tidak ada dukungan tema terang/gelap yang utuh           | Dokumentasikan tema gelap sebagai tema aktif; rancang tema tambahan bila dibutuhkan              |
| Menengah  | Format angka dan zona waktu tidak seragam            | Data serupa dapat terbaca berbeda                        | Satukan formatter menurut jenis data dan beri zona waktu eksplisit                               |
| Menengah  | Target klik dan reduced motion belum seragam         | Pengalaman mobile/keyboard/gerak berbeda                 | Sebagian (v1.2): dashboard v2 memakai kontrol 40 px, laci 48 px, reduced motion global; halaman lain belum |
| Menengah  | Modal, toast, skip link berbagi z-50                 | Potensi konflik stacking                                 | Tetapkan skala layer dan kebijakan portal bersama                                                |
| Rendah    | Campuran istilah dan kapitalisasi                    | Beban memahami status bertambah                          | Susun kamus UI dan aturan kapitalisasi                                                           |
| Rendah    | Alat bantu isi otomatis masih tampil                 | Tampilan uji bercampur alur pengadaan                    | Tentukan visibilitas alat bantu berdasarkan kebutuhan pengujian                                  |

### 20.1 Kandidat token semantik

Nama berikut adalah **usulan**, bukan variabel yang saat ini sudah tersedia:

| Kandidat              | Pemetaan awal berdasarkan implementasi |
| --------------------- | -------------------------------------- |
| `--surface-panel`     | Putih 10%                              |
| `--surface-subtle`    | Putih 5%                               |
| `--surface-input`     | Hitam 25%                              |
| `--border-panel`      | Putih 20%                              |
| `--border-subtle`     | Putih 10%                              |
| `--text-primary`      | Putih                                  |
| `--text-secondary`    | Putih 70%, perlu validasi keterbacaan  |
| `--action-monitoring` | Cyan                                   |
| `--action-recording`  | Emerald                                |
| `--status-warning`    | Amber                                  |
| `--status-danger`     | Rose                                   |
| `--radius-control`    | 12px                                   |
| `--radius-panel`      | 16px                                   |
| `--space-section`     | 24px                                   |

Jangan langsung mengganti seluruh variasi lokal dengan kandidat ini. Sejumlah perbedaan memang terkait konteks, seperti login bertema terang, input pencatatan berfokus emerald, dan modal solid untuk tabel yang padat.

## 21. Pemeliharaan dan referensi sumber

### 21.1 Urutan sumber acuan

1. Source code pada checkout yang digunakan menjadi acuan nilai dan perilaku implementasi.
2. Render browser serta computed style menjadi acuan hasil CSS yang benar-benar diterapkan.
3. Dokumen ini merangkum keduanya; bila kode berubah, dokumen perlu diperbarui.
4. Rekomendasi baru menjadi standar setelah diputuskan dan diterapkan, bukan hanya karena tercantum di dokumen.

Versi dokumen perlu diperbarui ketika font, palette, layout global, komponen bersama, format data, atau state interaksi berubah. Catat tanggal, sumber perubahan, bagian yang terdampak, dan pemeriksaan visual yang dilakukan. Pemilik formal design system dan prosedur persetujuan perubahan belum ditetapkan pada implementasi yang dianalisis.

### 21.2 Indeks sumber implementasi

Tautan berikut relatif terhadap lokasi dokumen agar tetap dapat digunakan ketika repository dipindahkan.

| Sumber                                                                                                | Spesifikasi yang dirujuk                             |
| ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| [package.json](../package.json)                                                                       | Stack dan versi dependency                           |
| [src/app/layout.tsx](../src/app/layout.tsx)                                                           | Shell, latar, orb, padding, header/footer, skip link |
| [src/app/globals.css](../src/app/globals.css)                                                         | Token dasar, alias font, body, media query dark      |
| [src/features/chambers/pages/LandingPage.tsx](../src/features/chambers/pages/LandingPage.tsx)         | Pengarahan awal dan empty/error/loading              |
| [src/features/auth/pages/LoginPage.tsx](../src/features/auth/pages/LoginPage.tsx)                     | Login: bingkai, lapisan video, breakpoint            |
| [src/features/auth/components/LoginForm.tsx](../src/features/auth/components/LoginForm.tsx)           | Field, validasi, fokus, tombol teal                  |
| [src/features/chambers/pages/ChamberPage.tsx](../src/features/chambers/pages/ChamberPage.tsx)         | Grid monitoring, badge status, pemetaan sensor       |
| [src/features/batches/pages/BatchesPage.tsx](../src/features/batches/pages/BatchesPage.tsx)           | Daftar Kelompok: tab, toolbar, tabel, state kosong/galat |
| [src/components/shell/dashboard/PageHeader.tsx](../src/components/shell/dashboard/PageHeader.tsx)     | Kepala halaman v2: judul, subjudul, aksi             |
| [src/features/batches/components/list/](../src/features/batches/components/list/)                     | Tabel, sel progress, tab status, toolbar             |
| [src/features/batches/batch/server/batch-list.ts](../src/features/batches/batch/server/batch-list.ts) | Aturan progress/status dan query daftar (SQL)        |
| [src/features/batches/pages/NewBatchPage.tsx](../src/features/batches/pages/NewBatchPage.tsx)         | Wizard, konstanta gaya, validasi UI, draf, upload    |
| [src/features/batches/components/detail/PhotoTab.tsx](../src/features/batches/components/detail/PhotoTab.tsx) | Galeri foto dokumentasi v2 |
| [src/features/batches/components/detail/TestTab.tsx](../src/features/batches/components/detail/TestTab.tsx) | Tab suhu ruang/dingin: persiapan sesi dan tahap |
| [src/features/batches/pages/SessionResultPage.tsx](../src/features/batches/pages/SessionResultPage.tsx) | Halaman Hasil pengujian satu tahap |
| [src/features/batches/pages/BatchDetailPage.tsx](../src/features/batches/pages/BatchDetailPage.tsx)   | Detail kelompok v2: kepala, tab, dialog hapus tahap (§11.5.2)        |
| [Header.tsx](../src/components/shell/AppHeader.tsx)                                                     | Brand, navigasi, menu akun dan peran                 |
| [NotificationBell.tsx](../src/features/notifications/components/NotificationBell.tsx)                 | Dropdown, unread, modal kesiapan, audio              |
| [ReadingTable.tsx](../src/features/chambers/components/dashboard/ReadingTable.tsx)                    | Tabel data v2, urutan, paginasi, CSV                 |
| [SensorChart.tsx](../src/features/chambers/components/dashboard/SensorChart.tsx)                      | Grafik v2, penanda, sumbu, celah                     |
| [theme.css](../src/app/%28dashboard%29/theme.css)                                                         | Token dashboard v2, tema, warna sensor               |
| [theme-boot.ts](../src/components/shell/dashboard/theme-boot.ts)                                      | Skrip tema pra-paint                                 |
| [CreateChamberModal.tsx](../src/features/chambers/components/CreateChamberModal.tsx)                  | Portal, form perangkat, modal dan layar sukses       |
| [SensorCard.tsx](../src/features/chambers/components/dashboard/SensorCard.tsx)                        | Kartu sensor v2, badge status, bar zona              |
| [sensor-cards.ts](../src/features/chambers/client/sensor-cards.ts)                                    | `CARD_ORDER`, metadata dan badge sensor              |
| [controls.ts](../src/components/ui/controls.ts)                              | Kelas kontrol bersama dashboard v2 (§11.4.4)         |
| [PanelHeader.tsx](../src/features/chambers/components/dashboard/PanelHeader.tsx)                      | Kepala panel, container query                        |
| [panel-view.ts](../src/features/chambers/client/panel-view.ts)                                        | Rentang Terkini (`liveSpan`), chip koneksi           |
| [ChartGapsInfo.tsx](../src/features/chambers/components/dashboard/ChartGapsInfo.tsx)                  | Ikon info cara membaca grafik                        |
| [sensor-series.ts](../src/features/chambers/client/sensor-series.ts)                                  | Deret per sensor, ambang celah, titik terdekat       |
| [chart-viewport.ts](../src/features/chambers/client/chart-viewport.ts)                                | Model zoom dan geser grafik                          |
| [useChartViewport.ts](../src/features/chambers/hooks/useChartViewport.ts)                             | Gestur zoom/geser, mode ikut live                    |
| [ChartToolbar.tsx](../src/features/chambers/components/dashboard/ChartToolbar.tsx)                    | Pemilih jenis grafik, Kembali ke terkini             |
| [chart-type.ts](../src/features/chambers/client/chart-type.ts)                                        | Jenis grafik, baseline, kolom rentang, ruang kosong  |
| [chart-hover.ts](../src/features/chambers/client/chart-hover.ts)                                      | Store hover di luar state React                      |
| [useChartType.ts](../src/features/chambers/hooks/useChartType.ts)                                     | Jenis grafik pilihan, disimpan di perangkat          |
| [ChartReadout.tsx](../src/features/chambers/components/dashboard/ChartReadout.tsx)                    | Panel baca lima sensor di bawah grafik               |
| [ProfilePage.tsx](../src/features/auth/pages/ProfilePage.tsx)                                         | Halaman Edit profil (sementara kosong)               |
| [DateRangePicker.tsx](../src/components/ui/DateRangePicker.tsx)              | Pemilih rentang tanggal + jam                        |
| [DateTimePicker.tsx](../src/components/ui/DateTimePicker.tsx)                 | Pemilih satu tanggal + jam untuk kolom isian         |
| [calendarMonth.tsx](../src/components/ui/calendarMonth.tsx)                  | Grid kalender bersama kedua pemilih                  |
| [TimeColumns.tsx](../src/components/ui/TimeColumns.tsx)                      | Kolom jam dan menit pada pemilih tanggal + jam       |
| [SelectField.tsx](../src/components/ui/SelectField.tsx)                      | Pilihan tunggal pengganti select bawaan              |
| [PhotoViewer.tsx](../src/components/ui/PhotoViewer.tsx)                      | Pratinjau foto dengan zoom dan geser                 |
| [ConfirmModal.tsx](../src/components/ui/ConfirmModal.tsx)                    | Konfirmasi aksi merusak bergaya v2                   |
| [ChoiceModal.tsx](../src/components/ui/ChoiceModal.tsx)                      | Pertanyaan dua pilihan sebelum lanjut                |
| [date-range.ts](../src/client/date-range.ts)                                        | Preset, kalender, validasi rentang (WIB)             |
| [BatchContextStrip.tsx](../src/features/chambers/components/dashboard/BatchContextStrip.tsx)          | Strip konteks batch / tidak ada pengujian            |
| [MobileNav.tsx](../src/components/shell/dashboard/MobileNav.tsx)                                      | Menu hamburger (laci `<dialog>`)                     |
| [styles.ts](../src/components/shell/dashboard/styles.ts)                                              | `iconButton`, `panel`, `panelSheet` navbar           |
| [chamber-name.ts](../src/client/i18n/chamber-name.ts)                                                 | Nama tampil chamber per bahasa                       |
| [freshness-reference.ts](../src/shared/dataset/freshness-reference.ts)                                | Tabel ambang dan klasifikasi MQ-137                  |
| [SuccessNotice.tsx](../src/components/ui/SuccessNotice.tsx)                                           | Toast, live region, timer 5 detik                    |
| [icons.tsx](../src/components/ui/icons.tsx)                                                           | Ikon mata untuk kata sandi                          |
| [src/features/batches/model/batch-wizard.ts](../src/features/batches/model/batch-wizard.ts)           | Aturan validasi wizard                               |
| [src/features/batches/model/wizard-view.ts](../src/features/batches/model/wizard-view.ts) | Status tahap dan urutan persiapan sesi |
| [src/features/batches/components/wizard/](../src/features/batches/components/wizard/) | Komponen lima tahap kelompok |
| [src/features/batches/client/batch-draft.ts](../src/features/batches/client/batch-draft.ts)           | Penyimpanan dan pemulihan draf                       |
| [src/shared/telemetry/units.ts](../src/shared/telemetry/units.ts)                                                         | Metadata sensor dan unit raw ADC                     |
| [src/shared/dataset/dataset.ts](../src/shared/dataset/dataset.ts)                                                     | Aturan dataset dan formatter WIB                     |
| [src/features/chambers/hooks/useChamberLatest.ts](../src/features/chambers/hooks/useChamberLatest.ts) | Kondisi request dan latest reading                   |
| [src/features/chambers/hooks/useChamberStream.ts](../src/features/chambers/hooks/useChamberStream.ts) | Pembaruan stream chamber                             |
| [src/features/batches/components/detail/](../src/features/batches/components/detail/) | Kepala, tab, ringkasan, tabel tahap, dialog hapus |
| [src/features/batches/components/quality/DataQualityCard.tsx](../src/features/batches/components/quality/DataQualityCard.tsx) | Card Kualitas Data per tahap dan per kelompok |
| [src/features/batches/pages/CapturePage.tsx](../src/features/batches/pages/CapturePage.tsx) | Halaman Ambil data |
| [src/features/batches/pages/SessionEditPage.tsx](../src/features/batches/pages/SessionEditPage.tsx) | Halaman Edit tahap |
| [src/components/ui/PhotoThumb.tsx](../src/components/ui/PhotoThumb.tsx) | Miniatur foto yang bisa diperbesar |
| [.gitignore](../.gitignore)                                                                           | Status direktori dokumentasi dan aset lokal          |

Nilai bawaan spacing, breakpoint, typography, radius, blur, dan animasi diperiksa pada `node_modules/tailwindcss/theme.css` di instalasi lokal. File dependency tersebut tidak dijadikan tempat perubahan design system produk.

### 21.3 Riwayat dokumen

| Versi | Tanggal         | Perubahan                                                                                                                                                                               |
| ----- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.0   | 30 Oktober 2026 | Inventaris awal design system dari struktur proyek, source code, dan pemeriksaan render lokal; mencatat perbedaan font, warna seri sensor, quality, formatter, dan konsistensi komponen |
| 1.1   | 9 Desember 2026 | Dashboard chamber v2: token dan tema (§4.3), warna sensor satu sumber (§5.5), kartu sensor, panel grafik, navbar, dan tabel (§11.3, §11.4, §11.8), grafik dan status kesegaran P1–P5 (§13); komponen dashboard lama (MetricCard, SensorCard lama, ChartPanel, ExportPanel) dihapus |
| 1.2   | 10 Desember 2026 | Dashboard v2 mobile-first: skala 8 pt (§4.4), palet dan urutan sensor baru (§5.5), aturan breakpoint dan container query (§8.5), kartu, kepala panel konsisten untuk semua judul, pemilih rentang tanggal + jam, kontrol bersama `controls.ts`, strip konteks berbasis data nyata, menu mobile hamburger (§11.3–§11.4.6), tabel tanpa kolom kualitas waktu dengan urutan kolom = kartu (§11.8), status kesegaran P1/P2 (§13.4), aturan pengembangan berbantuan AI (§19.4). Diperiksa di browser pada 375, 768, 1280, 1536 px |
| 1.3   | 10 Desember 2026 | Kartu sensor v2 tanpa tombol info dan popover rentang status (suhu ruang dan suhu dingin): `SensorInfoPopover`, `referenceSections`, `popoverAlign`, `freshnessOf` dan kunci i18n popover dihapus (§11.3, §13.4 P1/P4/P5) |
| 1.4   | 10 Desember 2026 | Banner mode riwayat memakai token Info teal `--info*` (bukan Warning kuning yang mirip kartu Suhu), aksi "Kembali ke live" jadi `BUTTON_ACTION`; palet sensor baru: MQ-4 slate, MQ-136 magenta-ungu, Suhu oranye, MQ-137 gelap `#009e73` (§4.3, §5.5, §11.4) |
| 1.5   | 10 Desember 2026 | Label bahasa Indonesia: Live → Terkini, Online → Terhubung, Offline → Terputus (chip koneksi, segmen mode, "Kembali ke terkini"); bahasa Inggris tidak berubah (§11.4, §13.4, §18.1) |
| 1.6   | 10 Desember 2026 | Tema gelap "grafit": latar netral menggantikan navy, tangga kecerahan surface, teks tidak putih murni, tooltip gelap terangkat, kartu sensor rona 8% (`color-mix`), token baru `--ctl` untuk border kontrol (§4.3, §5.5, §11.4.4). Tema terang tidak berubah. Diperiksa di browser pada 375, 768, 1280, 1536 px |
| 1.7   | 10 Desember 2026 | Mode Terkini menulis rentang data (hari, tanggal, jam WIB) di bawah judul panel sebagai metadata; catatan cara membaca grafik diringkas jadi ikon info di legenda; menu akun hanya Edit profil (`/profile`) dan Keluar (§11.4, §11.4.1). Diperiksa di browser pada 375, 768, 1280, 1536 px |
| 1.8   | 14 Desember 2026 | Daftar Kelompok (`/batches`) pindah ke v2: tabel dengan tab status, pencarian, filter tanggal, urut, dan paginasi server (§11.5.1); progress tahap dinamis; token pil "Aktif" `--act*` (§4.3); mode tanggal pada DateRangePicker (§11.4.3); primitif bersama pindah ke `src/components/ui/`; hapus massal dihilangkan dari daftar |
| 1.9   | 14 Desember 2026 | Kepala halaman bersama `PageHeader` untuk `/chamber/[chamberId]` dan `/batches`: subjudul di baris bawah judul, konten selebar shell (§11.4.5); subjudul Kelompok menyebut suhu ruang dan suhu dingin; filter tanggal Kelompok memakai kolom "Tanggal mulai" dan "Tanggal selesai" (§11.4.3) |
| 1.10  | 16 Desember 2026 | Daftar Kelompok: kolom Nama lokasi diawali jenis sumber (Pasar/Supermarket/Tambak), pencarian dan urutan mengikuti teks yang tampil (§11.5.1) |
| 1.11  | 17 Desember 2026 | Form batch baru: peringatan suhu cool box hanya untuk 4 °C atau lebih (suhu minus tidak diperingatkan; semua nilai tetap tersimpan) dan jendela jam berangkat/beli/tiba menjadi 05:00–12:00 WIB (§ wizard batch) |
| 1.12  | 17 Desember 2026 | Grafik sensor: deret per sensor tanpa lubang semu, sumbu Y dengan rentang minimum, zoom dan geser, tooltip ringkas + panel baca lima sensor (§13.1). Mobile: tombol kartu `BUTTON` dengan label pendek di kartu sempit, segmen mode dan tampilan satu kolom di bawah 480 px (§11.3, §11.4). Bendera Inggris di pemilih bahasa digambar ulang sebagai Union Jack dengan konstruksi resmi (SVG 3:2); hanya biru yang sedikit lebih terang dari biru resmi agar terbaca dari jauh (`theme.css`) |
| 1.13  | 17 Desember 2026 | Zoom dengan gulir biasa (tanpa Ctrl), render per frame dan hover di luar state React, ruang kosong kanan di semua jendela. Grafik mengikuti pola grafik pasar (referensi TradingView): pemilih jenis grafik (garis, penanda, tahap, area, dasar rata-rata, kolom, rentang min–maks), zoom/geser tanpa tombol dengan kursor zoom, ruang kosong di kanan saat Terkini (§13.1). Tombol Perbesar, Perkecil, Sesuaikan, dan Setel ulang dihapus |
| 1.14  | 17 Desember 2026 | Kartu sensor tanpa badge kesegaran dan tanpa bar zona hijau-kuning-merah; hanya keadaan data (§13.4 ditulis ulang, token `--fresh/edible/spoiled/zone-*` dihapus). Ringkasan status 30 detik tidak lagi diminta dashboard; kontrak API dan penilaian sesi/ekspor tidak berubah |
| 1.15  | 22 Desember 2026 | Kelompok baru dan Edit kelompok pindah ke v2 dengan lima tahap, urutan ruang deteksi → kalibrasi → sesi, temuan visual per udang, dan jendela 05:00–12:00 WIB (§4.3, §12.4, §15) |
| 1.16  | 22 Desember 2026 | Kelompok baru: tautan kembali di atas judul (`PageHeader` prop `back`, `LINK_BACK`), status draf menyatu dengan subjudul, tombol draf berikon dan `BUTTON_DANGER`; daftar Kelompok mendapat tautan "Kembali ke dashboard" (§11.4.5); pemilih tanggal dan jam wizard memakai `DateTimePicker` (§11.4.5) |
| 1.17  | 22 Desember 2026 | Kontrol form kustom (§11.4.7): `SelectField`, `TimeColumns` di kanan kalender, lembar bawah ponsel, `PhotoViewer`, `ConfirmModal`; tombol pemilih "Simpan"; aturan tetap dari tinjauan pemilik (§19.5) |
| 1.18  | 22 Desember 2026 | Umpan balik berhasil: `ConfirmModal` berubah menjadi centang animasi, `SuccessModal`, toast `SuccessNotice` bertoken v2; `ConfirmDialog` lama dihapus (§11.6, §16) |
| 1.19  | 22 Desember 2026 | Foto ikut tersimpan di draf wizard dan bisa diseret ke pemilih foto (`useFileDrop`, §12.3) |
| 1.20  | 22 Desember 2026 | Checkbox dan radio bersama (`ui-checkbox`, `ui-radio`) menggantikan tampilan bawaan browser (§11.4.7) |
| 1.21  | 22 Desember 2026 | Penampil foto tidak lagi menutup layar, kartu foto ponsel dipadatkan, `PhotoThumb` untuk pratinjau di detail kelompok (§11.4.7) |
| 1.22  | 22 Desember 2026 | Label terlihat di ponsel dan placeholder contoh pada kolom angka (§11.4.7) |
| 1.23  | 23 Desember 2026 | Strip konteks menilai waktu sekarang saat alat terputus; hanya mode Riwayat yang memakai waktu jendela (§11.4.5) |
| 1.24  | 23 Desember 2026 | Tab Foto dokumentasi detail kelompok v2: saringan per kegiatan, grid 2/3/6 dengan `TablePager`, `BatchPhotoPicker` mendapat `captionPlaceholder` dan `renderExtra` (§11.10, §12.3) |
| 1.25  | 23 Desember 2026 | Tab Suhu ruang dan Suhu dingin detail kelompok v2: kolom persiapan sesi, kartu tahap berjalan, tabel tahap; `ChamberStep` dan `CalibrationStep` mendapat varian kolom samping; `BatchGroupsSection` dan `GroupCalibrationPanel` dihapus (§11.5.2) |
| 1.26  | 23 Desember 2026 | Halaman Hasil pengujian detail kelompok v2 menggantikan `SessionResultModal`: kualitas data tahap, grafik, ringkasan fase sampel, informasi tahap, foto (§11.5.2) |
| 1.27  | 23 Desember 2026 | Halaman Ambil data (`/batches/[batchId]/capture`) dan Edit tahap (`.../sessions/[sessionId]/edit`) menggantikan `SessionEditorModal`; `PhotoUploadControls` dihapus (§11.10) |
| 1.28  | 23 Desember 2026 | §11.5.2 Detail kelompok: rute baru, card Kualitas Data, prop `badge` pada `PageHeader`, penghapusan fitur Kunci kelompok dan panel kualitas/ML; `PhotoThumb` memakai token `--bd`; ikon lama yang tidak dipakai dihapus |
| 1.29  | 23 Desember 2026 | Kartu Ringkasan data detail kelompok: label 14 px dan nilai 24 px, mengisi lebar baris; kartu perjalanan berpita judul teal dan bertabel; tabel udang disamakan dengan "Data semua sensor"; di ponsel aksi masuk menu "Aksi" dan kartu 2×2 (§11.5.2) |
| 1.30  | 23 Desember 2026 | Saringan tab Foto dokumentasi per tahap pencatatan: Semua, Perjalanan, Pengujian suhu ruang, Pengujian suhu dingin (`photoCategory`), jumlah dalam lencana `COUNT_BADGE` (`SelectField` menerima jumlah sebagai elemen ketiga opsi); di ponsel berupa `SelectField` |
| 1.31  | 23 Desember 2026 | Kartu foto detail kelompok: hapus berupa tombol ikon `trash` (`BUTTON_DANGER`, dengan `aria-label` + `title`) di pojok kanan atas miniatur; konfirmasinya menyebut caption foto |
| 1.32  | 23 Desember 2026 | Tab Foto dokumentasi: "Tambah foto" langsung membuka pemilih berkas (`BatchPhotoPicker` prop `inputRef`, tanpa panel dan petunjuk); format caption hanya pada saringan pengujian suhu ruang dan dingin |
| 1.33  | 23 Desember 2026 | Tab Foto dokumentasi: satu tombol "Unggah" dengan pilihan kategori (perjalanan atau pengujian, lewat `groupId`), hapus di samping kolom caption, grid 1/2/4, dan pilihan foto per halaman (8/12/24/48) |
| 1.34  | 23 Desember 2026 | Caption foto perjalanan tidak boleh berakhiran `-sr`/`-sd`: diperiksa di wizard, tab Foto dokumentasi, dan server (`hasStorageSuffix`) |
| 1.35  | 23 Desember 2026 | Tab Foto dokumentasi: "Tambah foto" membuka menu kategori (`useMenu`) sebelum pemilih berkas; kategori antrean tampil di atas kartu; "Foto per halaman" dipindah ke atas grid |
| 1.36  | 23 Desember 2026 | Tab Foto dokumentasi: "Foto per halaman" di kiri tombol "Tambah foto" (di ponsel tepat di atasnya) |
| 1.37  | 23 Desember 2026 | Antrean unggah foto: kategori per foto (bawaan dari menu), kartu ringkas 1/2 kolom, "Foto per halaman" sebaris dengan "Tambah foto" di ponsel; teks Indonesia memakai "keterangan foto", bukan "caption" |
| 1.38  | 23 Desember 2026 | Kartu antrean unggah foto: tombol hapus di kanan atas, kolom keterangan foto selebar kolom kategori |
| 1.39  | 23 Desember 2026 | Tab Foto dokumentasi: "Tambah foto" langsung membuka pemilih berkas; kategori tiap foto tanpa bawaan dan wajib dipilih sebelum unggah (menggantikan menu pada 1.35) |
| 1.40  | 23 Desember 2026 | Tab Suhu ruang/dingin: petunjuk kalibrasi di balik ikon info, judul "Ambil data", teks persiapan diringkas, huruf kartu kualitas data dan tabel tahap diperbesar |
| 1.41  | 23 Desember 2026 | Petunjuk kalibrasi: tombol info 32 px membuka popover di dekat ikon (silang, Esc, ketuk di luar); kunci kalibrasi per kartu, tanpa `fieldset` |
| 1.42  | 23 Desember 2026 | Halaman Ambil data: mode sebagai tab, timepoint otomatis, hasil periksa data dalam kotak status (termasuk bentrok tahap), `InfoPopover` bersama untuk format keterangan, "Ganti foto" + ikon hapus |
| 1.43  | 23 Desember 2026 | Ambil data: tab mode di tengah; petunjuk durasi dan kolom Ruang deteksi dihapus (ruang dari Persiapan sesi, peringatan bertautan bila kosong) |
| 1.44  | 23 Desember 2026 | Dialog konfirmasi: lebar mengikuti isi, teks seimbang tanpa baris satu kata, dua tombol sebaris (`DIALOG_ACTIONS`) (§11.6) |
| 1.45  | 23 Desember 2026 | Detail kelompok diseragamkan: judul bagian 20 px, judul kartu 16 px, label kartu angka 16 px semibold redup, isi minimal 14 px, tanpa huruf mono di kartu perjalanan; tab kisi 2 × 2 di ponsel |
| 1.46  | 23 Desember 2026 | Tabel Data per tahap satu baris per sel; bagian pengukuran awal historis dihapus (§11.5.2) |
| 1.47  | 23 Desember 2026 | Data per tahap: kode tahap tidak tebal; kolom Aksi rata kiri seperti kolom lain (§11.5.2) |
| 1.48  | 23 Desember 2026 | Data per tahap: nomor urut tahap tebal, kode timepoint biasa (§11.5.2) |
| 1.49  | 23 Desember 2026 | Edit tahap disamakan dengan Ambil data, isian terisi, satu tombol simpan (§11.5.3) |
| 1.50  | 23 Desember 2026 | Kartu kualitas data dihapus dari Edit tahap (§11.5.3) |
| 1.51  | 23 Desember 2026 | Halaman Hasil disamakan dengan desain; baseline pembacaan tak tertaut dihitung dari waktu (§11.5) |
| 1.52  | 23 Desember 2026 | Grafik Hasil memakai grafik dashboard (zoom, geser, pilih lima sensor) (§11.5) |
| 1.53  | 23 Desember 2026 | Pilihan sensor Hasil tetap tampil saat sesi tanpa pembacaan (§11.5) |
| 1.54  | 24 Desember 2026 | Hasil: dua tab (gas, DHT-22) berisi semua sensor sekaligus, grafik area yang bisa di-zoom, tanpa pilihan jenis (§11.5) |
| 1.55  | 24 Desember 2026 | Hasil: kartu grafik tanpa pembungkus, kartu ringkasan berwarna sensor, sebutan gas sama dengan dashboard (§11.5) |
| 1.56  | 24 Desember 2026 | Istilah disamakan dengan dashboard: Terendah/Tertinggi, tahap, kelompok, ruang deteksi (glossary) |
| 1.57  | 24 Desember 2026 | Hasil: teks berulang dibuang, satuan di belakang angka, desimal sama dengan dashboard (§11.5) |
| 1.58  | 24 Desember 2026 | Dialog maks. 80% tinggi layar dan `ChoiceModal` pengganti `window.confirm` (§11.6); kolom Aksi menempel (§11.5.2); baris pengukuran mengikuti lebar kartu; `Icon` selalu `shrink-0` |
| 1.59  | 28 Desember 2026 | Palet sensor v2 diperbarui: MQ-4 mengambil oranye-amber milik Suhu sebelumnya (`#c26f00` / `#e3a03a`), Suhu memakai Electric Violet / Indigo berbasis IBM Colorblind Safe `#785EF0` (`#634ce0` / `#9483fa`) (§5.5, `theme.css`) |
| 1.60  | 28 Desember 2026 | Konsistensi placeholder lintas halaman: form login memakai pola instruksi paralel (`Masukkan email`, `Masukkan kata sandi`) tanpa mencampur contoh dan perintah, kolom data wizard dan detail kelompok memakai placeholder contoh (`Contoh: …`), dan `INPUT` v2 menetapkan `placeholder:text-[var(--mu)]` (§11.4.7) |
