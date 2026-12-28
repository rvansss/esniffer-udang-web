# Panduan agen AI — E-Sniffer

Berkas ini dibaca agen AI (Claude Code, Codex, Cursor, dll.) sebelum mengubah repo. Isinya aturan singkat; rinciannya ada di `handbook/`. Bila berkas ini bertentangan dengan handbook, handbook yang benar dan berkas ini diperbarui.

## Baca dulu

| Topik | Dokumen |
| --- | --- |
| Setup, perintah, branch | [handbook/development.md](handbook/development.md), [CONTRIBUTING.md](CONTRIBUTING.md) |
| Letak kode dan batas import | [handbook/structure.md](handbook/structure.md) |
| Arsitektur data, MQTT, waktu | [handbook/architecture.md](handbook/architecture.md) |
| Pengujian | [handbook/testing.md](handbook/testing.md) |
| UI, token, komponen | [handbook/design-system.md](handbook/design-system.md) — untuk dashboard v2 terutama §4.3–§4.4, §5.5, §8.5, §11.3–§11.5.1, §12.4, §19.4 |

Repository utama (`origin`) adalah `https://github.com/rvansss/esniffer-udang-web` (clone, push, dan PR langsung ke repo ini; tidak menggunakan fork).

Next.js di repo ini (v16) bisa berbeda dari data latih: periksa `node_modules/next/dist/docs/` sebelum memakai API Next yang tidak pasti.

## Aturan UI dashboard v2 (`/chamber/[chamberId]`, `/batches`, `/batches/new`, `/batches/[batchId]/edit`)

1. **Cari dulu, jangan buat baru.**
   - Tombol, select, chip, segmen → `src/components/ui/controls.ts` (`BUTTON`, `BUTTON_PRIMARY`, `BUTTON_ACTION`, `BUTTON_ICON`, `BUTTON_DANGER`, `LINK_BACK`, `CHIP`, `SEGMENT_*`, `CONTROL_ICON`). Tambah variasi di belakang konstanta (`${BUTTON} w-full sm:w-auto`), jangan salin kelasnya.
   - Tombol ikon/panel navbar → `src/components/shell/dashboard/styles.ts` (`iconButton`, `panel`, `panelSheet`).
   - Warna → token di `src/app/(dashboard)/theme.css` lewat `var(--…)`; warna sensor lewat kelas `.c-*` (`--c`, `--t`, `--tx2`, `--ic`). Tidak ada HEX atau warna Tailwind mentah di komponen.
   - Urutan sensor → `CARD_ORDER` di `src/features/chambers/client/sensor-cards.ts` (MQ-137, MQ-136, MQ-4, Suhu, Kelembapan). Kartu, kolom tabel, dan CSV mengikutinya.
   - Format angka/waktu → `src/client/i18n/format.ts`; rentang tanggal WIB → `src/client/date-range.ts`; nama chamber → `src/client/i18n/chamber-name.ts`.
2. **Mobile-first.** Tulis kelas untuk 375 px dulu, lalu `md:` (768) dan `xl:` (1280). Jangan menambah breakpoint lain. Tata letak yang bergantung lebar komponen memakai container query (`@container` + `@min-[…]:`), bukan panjang teks. Halaman tidak boleh bergulir horizontal; tabel bergulir di dalam region-nya sendiri. Di bawah 768 px navigasi ada di menu hamburger (`MobileNav.tsx`).
3. **Grid 8 pt.** Kontrol 40 px (`h-10`), target laci mobile 48 px, jarak 8/16/24 px (`gap-2`/`gap-4`/`gap-x-6`), radius 8/12/16 px (`rounded-lg`/`xl`/`2xl`), ikon 16/20 px. Teks 12–24 px dengan `leading-*` pasangannya (`text-sm leading-5`). Jangan menulis nilai ganjil atau arbitrary (`text-[13px]`, `min-h-11`, `rounded-[10px]`, `px-3.5`).
4. **Data jujur.** Data kosong ditampilkan `—`, bukan `0`. Tidak boleh ada data dummy di UI. Kartu sensor tidak menilai kesegaran: tidak ada badge Segar / Dapat dikonsumsi / Busuk dan tidak ada bar rentang hijau-kuning-merah; penilaian itu milik sesi pengujian di halaman Batch. Strip konteks menulis "tidak ada pengujian" bila tidak ada sesi. Live berarti jendela waktu berjalan, bukan perangkat ONLINE. Nilai gas adalah ADC mentah, bukan ppm.
5. **Dua bahasa.** Setiap teks lewat `t()`; kunci baru ditambahkan ke `src/client/i18n/id.json` **dan** `en.json`. Istilah: *chamber* (en) = *ruang deteksi* (id). Waktu ditulis WIB; 24 jam tanpa AM/PM untuk bahasa Indonesia.
6. **Aksesibilitas.** Status selalu ikon/titik + teks. Tombol ikon memakai `aria-label` + `title`. Pilihan memakai `aria-pressed`/`aria-checked`. Dialog modal memakai `<dialog>` + `showModal()` atau pola `useMenu`. Animasi hanya `transform`/`opacity` dengan `motion-safe:`.
7. **Logika di model murni.** Aturan tampilan (badge, urutan, rentang, format) ditaruh di `src/features/chambers/client/*.ts` dan diuji di `test/unit/features/chambers/client/`. Komponen hanya merangkai.
8. **Tata letak halaman.** Setiap halaman v2 memakai lebar penuh shell (tanpa `max-w-*`/`mx-auto`), pembungkus `flex flex-col gap-3`, dan `PageHeader` (`src/components/shell/dashboard/PageHeader.tsx`): judul tepat di bawah logo, subjudul di baris bawahnya, satu aksi di kanan. Jangan menulis kepala halaman sendiri.

## Aturan tetap (jangan menunggu diminta)

Keputusan pemilik proyek yang berlaku untuk setiap perubahan UI, termasuk bila prompt tidak menyebutnya. Rincian: [handbook/design-system.md §19.5](handbook/design-system.md).

1. **Gambar contoh hanya acuan susunan.** Warna, radius, ukuran, dan gaya tombol diambil dari design system, bukan disalin dari gambar.
2. **Tanpa kontrol bawaan browser.** Checkbox dan radio memakai kelas `ui-checkbox` / `ui-radio` (`globals.css`), bukan tampilan bawaan. Tidak ada `<select>`, `type="date|time|datetime-local"`, `window.confirm`, atau `window.alert`. Pakai `SelectField`, `DateTimePicker` / `DateRangePicker`, dan `ConfirmModal` di `src/components/ui/`.
3. **Pemilih waktu.** Jam dan menit berupa kolom gulir (`TimeColumns`) di kanan kalender, bukan dropdown; preset (Hari ini, Kemarin, …) tetap di kiri; tombol simpan berlabel "Simpan". Di bawah 768 px: lembar bawah dengan saklar Tanggal/Jam, tidak memenuhi layar.
4. **Tombol tidak polos.** Aksi berikon. Hapus = `BUTTON_DANGER` + ikon `trash` (bukan ikon silang, bukan merah penuh), katanya selalu "Hapus" / "Delete" (bukan "Buang" / "Discard") dan selalu dikonfirmasi lewat `ConfirmModal`. Silang hanya untuk menutup.
5. **Kembali = tautan** di atas judul (`PageHeader` prop `back`, `LINK_BACK`), bukan tombol berkotak.
6. **Kolom isian harus tampak bisa diisi.** Latar abu-abu hanya untuk `[readonly]`/`disabled`; jangan pakai `read-only:` (cocok juga dengan `<select>`). Setiap kolom punya label yang **terlihat di semua lebar**: bila judul kolom tabel/grid disembunyikan di ponsel, tampilkan label per kolom (`md:hidden`). Kolom angka juga diberi placeholder contoh ("Contoh: 27.5"); placeholder tidak menggantikan label.
7. **Foto** tampil dengan miniatur besar yang bisa diperbesar (`PhotoViewer`, atau `PhotoThumb` untuk miniatur siap pakai); berkas yang ditolak selalu diberi pesan. Berlaku di semua kolom unggah berpratinjau. **Di ponsel tidak ada dialog yang menutup seluruh layar**: penampil mengikuti ukuran foto (maks. 80% tinggi layar), latar tetap terlihat dan mengetuknya menutup. **Kartu foto tanpa ruang kosong**: di bawah 768 px miniatur dan aksi sebaris, caption selebar kartu.
8. **Redesain tampilan tidak mengubah backend** dan tidak boleh menghilangkan data, kecuali diminta.
9. **Aksi berhasil selalu terlihat.** Aksi berdialog: `ConfirmModal` berganti centang animasi (`successMessage`); tanpa dialog: toast `SuccessNotice`. Satu aksi satu umpan balik, dan gagal tidak boleh tampil sebagai berhasil (handbook §11.6).

10. **Validasi dua lapis dan lintas tahap.** Setiap aturan isian ditulis di form dan di server. Periksa juga hubungan antar tahap (mis. total per kelompok ≤ jumlah dibeli), bukan hanya tiap kolom sendiri (handbook/architecture.md §6).
11. **Dialog.** Pakai `ModalShell`/`ConfirmModal`, atau `ChoiceModal` untuk pertanyaan sebelum lanjut (tinggalkan halaman). Lebar mengikuti isi (jangan lebar tetap), tidak ada baris teks berisi satu kata (`text-balance`), dan dua tombol selalu satu baris (`DIALOG_ACTIONS`: Batal kiri, aksi kanan), juga di ponsel. Periksa di 375 px dengan teks terpanjang dan kode kelompok asli (handbook §11.6).
12. **Tabel ringkas.** Satu baris teks per sel: keterangan pendamping ditulis dalam kurung di baris yang sama, bukan baris baru. Jangan mengulang informasi yang sudah ada di luar tabel, jangan memberi `min-w` tetap yang membuat celah, dan jangan menambah bagian ringkasan di bawah tabel tanpa diminta. Gaya antar kolom seragam: perataan sama (kiri) untuk judul dan isi, termasuk kolom Aksi, dan tidak menebalkan sebagian isi sel; satu-satunya pengecualian adalah nomor urut tahap (nomor tebal, kode timepoint biasa) (handbook §11.5.2).
13. **Edit = halaman isi yang terisi.** Halaman edit memakai susunan, komponen, dan urutan kolom yang sama dengan halaman pengisian datanya (Edit tahap ↔ Ambil data), dengan nilai dan foto tersimpan sudah terisi dan satu tombol "Simpan perubahan". Jangan membuat form edit dengan tampilan atau tombol simpan sendiri per bagian. Halaman edit hanya memuat yang bisa diubah: tanpa kartu ringkasan atau kualitas data, yang tempatnya di halaman Hasil (handbook §11.5.3).
14. **Ikuti isi desain.** Bila pemilik memberi gambar rancangan sebagai tujuan, halaman memuat bagian yang ada di gambar, tidak lebih: jangan mempertahankan atau menambah bagian ringkasan/informasi yang tidak digambar, dan laporkan apa yang hilang (warna dan ukuran tetap dari design system). Halaman Hasil: handbook §11.5.
15. **Grafik sensor seragam.** Perilaku zoom dan geser hanya satu: `useChartViewport`. Dashboard memakai `SensorChart` (satu sensor, ada pilihan jenis grafik); hasil pengujian memakai `SessionChart` (area tetap, tanpa pilihan jenis; tab gas menampilkan tiga MQ sekaligus, tab DHT-22 menampilkan suhu dan kelembapan). Jangan memecah hasil menjadi satu tombol per sensor, dan jangan membuat grafik ketiga (handbook §11.5).
16. **Kontrol tidak hilang saat data kosong.** Pemilih, tab, filter, dan kerangka grafik/tabel tetap tampil; pesan kosong berada di tempat datanya dan menyebut penyebab yang benar (tidak ada pembacaan ≠ sensor error). Periksa halaman dengan data kosong, bukan hanya dengan data tiruan.
17. **Jangan kartu di dalam kartu, satu sebutan per sensor.** Kartu berdiri di latar halaman, tidak dibungkus kartu lain yang warnanya sama. Nama dan keterangan sensor selalu memakai kunci i18n `sensor.*` milik dashboard, bukan kalimat baru per halaman (handbook §11.5).
18. **Satu hal, satu sebutan.** Sebelum menulis teks baru, cari kunci i18n yang sudah ada dan ikuti tabel "Istilah baku di layar" di [handbook/glossary.md](handbook/glossary.md): Terendah/Tertinggi/Rata-rata (bukan Minimum/Maksimum), tahap (bukan sesi), kelompok, ruang deteksi.
19. **Tanpa teks berulang.** Jangan menulis di judul atau tab apa yang sudah terbaca di isinya (daftar sensor, satuan, "fase sampel"). Satuan ditulis di belakang angka, jumlah desimal mengikuti kartu sensor dashboard. Setiap keterangan muncul sekali.

## Rencana tahap berikutnya (belum dikerjakan)

**Caption foto otomatis pada halaman ambil data di detail kelompok** (`/batches/[batchId]`). Keputusan pemilik: saat halaman itu dikembangkan, caption terisi sendiri dan pengguna hanya memeriksa.

- Format: `<kegiatan>-udang<no>-tahap<no>-<sr|sd>`, mis. `suhu-udang1-tahap2-sd`.
- `kegiatan` = `suhu` atau `berat`; `udang<no>` mengikuti baris udang.
- `tahap<no>` naik mengikuti urutan sesi pengamatan pada grup: pengamatan pertama `tahap1`, berikutnya `tahap2`, dan seterusnya.
- `sr` untuk grup suhu ruang, `sd` untuk suhu dingin (`storageCondition`).
- Caption tetap bisa disunting; hasil suntingan tidak boleh ditimpa lagi oleh isian otomatis.
- Perluas `defaultCaption` di `src/features/batches/model/wizard-view.ts` (sekarang `tahap1` tetap, dipakai wizard tahap 4–5); jangan buat fungsi kedua.

## Verifikasi sebelum selesai

1. Buka halaman di browser pada 375, 768, 1280, dan 1536 px. Pastikan `document.documentElement.scrollWidth <= clientWidth`, lalu coba pilih tiap sensor serta tampilan Grafik/Tabel dan Live/Riwayat.
2. Jalankan `npx tsc --noEmit`, `npm run lint`, `npm run test:unit`, dan `npm run check:docs` bila dokumen berubah.
3. Laporkan apa yang diperiksa dan apa yang belum.
4. Bila pemilik meminta tes/lint ditunda, jangan jalankan dan jangan commit; tulis perintah nomor 2 di laporan supaya bisa dijalankan sendiri.

## Dokumentasi

Perubahan pola bersama (token, kontrol, breakpoint, komponen, aturan status) dicatat di `handbook/design-system.md`: bagian terkait, indeks sumber §21.2, dan riwayat §21.3. Berkas baru di repo memakai akhir baris LF (`.gitattributes`).

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
