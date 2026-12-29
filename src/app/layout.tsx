import type { Metadata } from "next";
import { THEME_BOOT_SCRIPT } from "../components/shell/dashboard/theme-boot";
import "./globals.css";

// metadataBase mengikuti APP_BASE_URL di hosting produksi (mis.
// https://e-sniffer.stas-rg.com); fallback localhost untuk dev sehingga
// URL kanonik/OG tidak lagi relatif ke domain asal request.
const SITE_URL = (process.env.APP_BASE_URL ?? "http://localhost:3000").trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  title: "E-Sniffer Dashboard",
  description: "Monitoring Gas Berbasis IoT",
};

/**
 * Root layout: hanya dokumen HTML, metadata, dan stylesheet global.
 * Shell visual dashboard tinggal di `(dashboard)/layout.tsx` dan shell
 * autentikasi di `(auth)/layout.tsx`, sehingga `/login` tidak mewarisi
 * header/navigasi dashboard.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // suppressHydrationWarning pada <html>/<body> mematikan peringatan
    // hydration di level elemen ini saja. Ekstensi browser (Grammarly,
    // Google Translate, dsb.) menyuntikkan atribut ke <html>/<body> sebelum
    // React hydrate sehingga atributnya tidak ada di HTML server; mismatch
    // itu bukan bug aplikasi. Karena hanya berlaku satu level, mismatch pada
    // elemen anak tetap dilaporkan.
    <html lang="id" suppressHydrationWarning>
      <head>
        {/* Tema gelap dashboard v2 sebelum lukisan pertama (tanpa kilatan
            terang). Di layout root, bukan (dashboard), karena layout root tidak
            dirender ulang saat navigasi klien: React tidak pernah membuat
            <script> ini di browser. Hanya menambah atribut <html>, yang sudah
            ber-suppressHydrationWarning. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body
        className="text-white font-sans antialiased selection:bg-cyan-500/30"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
