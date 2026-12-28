# Pengembangan lokal

Mulai dari [README](../README.md), lalu baca [arsitektur](architecture.md) untuk alur data dan [testing](testing.md) sebelum mengubah kode.

## Prasyarat

- Node.js 22, npm, Git, dan PostgreSQL lokal. CI menggunakan PostgreSQL 15.
- Broker Mosquitto untuk ingestion perangkat; web dapat dijalankan tanpa perangkat, tetapi tidak menerima telemetri baru.
- Docker untuk broker lokal atau validasi image; Chrome/Chromium untuk pengujian browser.

Jalankan seluruh perintah dari root repository. Gunakan `npm ci` agar versi mengikuti lockfile. Pemisahan web dan worker adalah pemisahan proses; keduanya memakai satu instalasi dependency.

## Instalasi

Clone dan sinkronkan langsung dari repository utama `https://github.com/rvansss/esniffer-udang-web` (sebagai `origin`, tanpa fork):

```sh
git clone https://github.com/rvansss/esniffer-udang-web.git
cd esniffer-udang-web
npm ci
```

Salin template di PowerShell:

```powershell
Copy-Item .env.example .env
```

Atau di Linux/macOS:

```sh
cp .env.example .env
```

Isi `.env` dengan koneksi PostgreSQL development yang telah dibuat, `APP_BASE_URL=http://localhost:3000`, serta dua secret acak yang berbeda. Untuk broker lokal gunakan `MQTT_URL=mqtt://127.0.0.1:1883`, hapus nilai CA yang hanya berlaku untuk produksi, dan sesuaikan autentikasi dengan konfigurasi broker. Jangan menyalin credential produksi.

```sh
npx prisma generate
npx prisma migrate deploy
npm run db:seed
```

Seed menyediakan akun demo lokal `admin@esniffer.local` / `admin123` dan `operator@esniffer.local` / `viewer123`. Jangan menjalankan seed demo pada produksi. Schema dan migrasi tetap di `prisma/`; CLI dikonfigurasi melalui `prisma.config.ts`.

## Dua terminal

Terminal web:

```sh
npm run dev
```

Terminal worker, setelah broker tersedia:

```sh
npm run worker:start
```

Buka `http://localhost:3000`. Root mengarahkan ke chamber pertama setelah login; pencatatan sampel berada pada `/batches`. `Ctrl+C` menghentikan masing-masing proses. Worker menguras antrean sebelum menutup koneksi MQTT/database.

Broker lokal Docker dapat dijalankan dengan `npm run mosquitto:up` dan dihentikan dengan `npm run mosquitto:down`. Konfigurasi berada di `docker/mosquitto/config/`; periksa autentikasi/ACL sebelum menghubungkan perangkat. Script development hanya membuka port MQTT pada loopback. Lihat [panduan perangkat](device-setup.md) untuk koneksi modem/hotspot dan TLS hosted.

## Konfigurasi menurut proses

| Proses                 | Konfigurasi yang relevan                                                                                                         |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Web                    | `DATABASE_URL`, `AUTH_SECRET`, `CURSOR_SIGNING_SECRET`, `APP_BASE_URL`, opsional `APP_ORIGIN_ALLOWLIST`, `MAX_SESSIONS_PER_USER` |
| Worker                 | `DATABASE_URL`, `MQTT_URL`, `MQTT_CLIENT_ID`, credential broker, CA untuk MQTTS, `WORKER_CONCURRENCY`, `WORKER_MAX_QUEUE`        |
| Administrasi perangkat | Opsional `MQTT_ADMIN_URL`, `MQTT_ADMIN_USERNAME`, `MQTT_ADMIN_PASSWORD` untuk dynamic security broker                            |
| Prisma/seed            | `DATABASE_URL` development; `SHADOW_DATABASE_URL` untuk drift jika perlu                                                         |
| Test integrasi         | `TEST_DATABASE_URL` ke database khusus test, secret uji dan `APP_BASE_URL` lokal                                                 |
| Browser test           | `CHROME_PATH` ke executable Chrome/Chromium yang terpasang                                                                       |

`.env` tetap di root, diabaikan Git dan Docker. `deploy/.env.production.example` adalah template deployment yang dilacak; `.env.production` nyata dan direktori secret tidak dilacak.

## Menempatkan perubahan

Route Next.js berada di `src/app/`; komposisi layar, komponen dan hook pada `src/features/<fitur>/`. Utilitas browser lintas fitur ada di `src/client/`; infrastruktur Node di `src/server/`. `src/shared/` hanya untuk kontrak atau fungsi murni tanpa dependency Node/browser storage. Worker berada di `src/worker/`.

Modul yang diimpor worker, CLI dan test langsung memakai relative import dengan ekstensi `.ts`. Node type stripping tidak membaca alias `@/` dari tsconfig. UI yang hanya dibundel Next dapat menggunakan alias tersebut. Jangan memasukkan Prisma, secret, atau `node:crypto` ke graph browser.

Arsip penelitian, logbook, hasil ekspor, rancangan eksperimen dan rencana kerja berada di `.local/`. Instalasi skill AI adalah preferensi mesin, bukan prasyarat pengembangan. [CONTRIBUTING](../CONTRIBUTING.md) menjelaskan aturan kontribusi.
