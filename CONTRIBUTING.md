# Berkontribusi

Ikuti [setup development](handbook/development.md), [arsitektur](handbook/architecture.md), [peta struktur](handbook/structure.md), [pengujian](handbook/testing.md), dan [design system](handbook/design-system.md). Pengembangan berbantuan AI mengikuti [AGENTS.md](AGENTS.md) (dibaca otomatis oleh agen; `CLAUDE.md` hanya merujuk ke sana). Seluruh kontributor menggunakan satu package npm dan lockfile bersama.

## Lokasi kode

| Perubahan                                            | Lokasi                                                        |
| ---------------------------------------------------- | ------------------------------------------------------------- |
| URL halaman/API dan adapter HTTP                     | `src/app/` (route handler ≤ 150 baris, tanpa Prisma langsung) |
| Form, state, tampilan dan akses API per fitur        | `src/features/<fitur>/{components,pages,hooks,client,model}/` |
| Transaksi dan use case domain fitur                  | `src/features/<fitur>/<slice>/server/`                        |
| Auth server, Prisma, logging, runtime dan CSV/cursor | `src/server/`                                                 |
| Jam browser lintas fitur                             | `src/client/`                                                 |
| Header, navigasi dan menu akun                       | `src/components/shell/`                                       |
| Kontrak dan logika murni lintas runtime              | `src/shared/`                                                 |
| Daemon MQTT, pipeline, storage dan health            | `src/worker/`                                                 |
| Schema, seed, migration                              | `prisma/`                                                     |
| Operasi produksi / konfigurasi broker                | `deploy/` / `docker/mosquitto/`                               |
| Firmware yang aman dibagikan                         | `firmware/`                                                   |
| Panduan bersama dan ADR                              | `handbook/`, `handbook/adr/`                                  |

Jangan membuat folder kosong atau menaruh fungsi tanpa pemilik dalam `utils`/`misc`. Folder fitur memakai nama domain, komponen PascalCase, hook `useNamaHook.ts`, modul biasa kebab-case. Primitive UI generik berada di `src/components/ui/`; komponen sensor/riwayat tetap milik fitur chamber. Detail tabel keputusan ada di [handbook/structure.md](handbook/structure.md).

## Batas import

Browser tidak mengimpor `src/server/`, server fitur, worker, Prisma atau builtin Node, termasuk melalui modul perantara. Shared tidak membaca environment, browser storage atau dependency server. Infrastruktur server tidak mengimpor route/UI/worker. Worker boleh memakai shared dan service server, tetapi tidak mengimpor UI atau route Next.

Gunakan relative import `.ts` untuk graph yang berjalan langsung melalui Node. Hindari barrel yang mencampur client/server. `npm run check:structure` memeriksa graph tersebut.

## Menyiapkan perubahan

Repository utama proyek ini adalah `https://github.com/rvansss/esniffer-udang-web` (dipakai langsung sebagai remote `origin` untuk clone, push branch, dan Pull Request — tidak menggunakan alur fork/upstream).

1. Pastikan remote `origin` mengarah ke `https://github.com/rvansss/esniffer-udang-web.git` dan tarik pembaruan terbaru dari `origin/main`.
2. Buat branch `feat/<deskripsi>`, `fix/<deskripsi>`, atau `codex/<deskripsi>` sesuai konvensi tim, lalu push langsung ke `origin`.
3. Pertahankan perubahan perilaku terpisah dari rename/pemindahan besar agar diff dapat ditinjau.
4. Untuk fitur database baru, tambah migration baru; jangan mengedit migration yang sudah diterapkan. Restrukturisasi folder tidak membutuhkan migration baru.
5. Jalankan pemeriksaan yang relevan pada handbook testing, lalu tulis hasil dan keterbatasan verifikasi di PR.
6. Perbarui panduan dan contoh konfigurasi ketika perilaku/setup berubah.

CI menjalankan lint, typecheck, unit, DB/API, HTTP smoke, pemeriksaan repository/import/dokumentasi, dan Docker build dua target. Browser, MQTT dan TLS dijalankan ketika prasyarat environment tersedia.

## Isi repository

`.local/`, `diki/`, `docs/`, `.agents/`, logbook, ekspor, foto runtime, `.env`, firmware `config.h`, password/key/backup dan konfigurasi mesin tidak dipush. README, handbook, template konfigurasi, fixture sintetis dan firmware tanpa secret tetap dilacak. Folder lokal yang pernah tracked harus dikeluarkan dari index; menambah ignore tidak menghapusnya dari riwayat Git.

Sebelum menerima commit restrukturisasi, cadangkan catatan lokal pada folder lama: penghapusan tracking dapat menghapus file tracked pada checkout anggota lain ketika pull. Arsip lama tidak menjadi prasyarat fresh clone.
