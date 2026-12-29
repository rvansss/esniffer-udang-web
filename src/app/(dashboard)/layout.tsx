import localFont from "next/font/local";
import { I18nProvider } from "../../client/i18n/I18nProvider";
import DashboardShell from "../../components/shell/dashboard/DashboardShell";
import { AuthProvider } from "../../features/auth/client/AuthProvider";
import "./theme.css";

// Font disimpan di repo (subset latin, lisensi OFL di ./fonts) agar build tidak
// bergantung pada Google Fonts.
const plex = localFont({
  src: "./fonts/ibm-plex-sans-latin.woff2",
  weight: "100 700",
  style: "normal",
  display: "swap",
  variable: "--font-v2-sans",
});

// JetBrains Mono variable; dipakai pada bobot 500 dan 700 untuk jam/angka.
const mono = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  weight: "500 700",
  style: "normal",
  display: "swap",
  variable: "--font-v2-mono",
});

/**
 * Shell dashboard v2: navbar, token warna, dan font v2 berlaku di seluruh
 * halaman aplikasi (termasuk `/`), terpisah dari `(auth)` (`/login`).
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <I18nProvider>
        <DashboardShell fontClassName={`${plex.variable} ${mono.variable}`}>
          {children}
        </DashboardShell>
      </I18nProvider>
    </AuthProvider>
  );
}
