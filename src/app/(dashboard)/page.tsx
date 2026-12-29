import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { findFirstActiveChamberCode } from "../../features/chambers/admin/server/chambers";
import LandingPage from "../../features/chambers/pages/LandingPage";
import { SESSION_COOKIE_NAME, validateSession } from "../../server/auth/session";

export const dynamic = "force-dynamic";

/**
 * Halaman root `/` berjalan di dalam route group `(dashboard)` dan langsung
 * mengarahkan di sisi server:
 * - Belum login → `/login`
 * - Ada ruang deteksi aktif → `/chamber/<code>`
 * - Belum ada ruang deteksi aktif / gagal muat → status kosong/galat v2
 *
 * Dengan redirect sisi server di route group yang sama, transisi dari logo,
 * tombol kembali, atau login tidak pernah menampilkan kilatan layout lama.
 */
export default async function RootPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    redirect("/login");
  }

  const auth = await validateSession(token);
  if (!auth) {
    redirect("/login");
  }

  let firstCode: string | null = null;
  try {
    firstCode = await findFirstActiveChamberCode();
  } catch {
    return <LandingPage mode="error" />;
  }

  if (firstCode) {
    redirect(`/chamber/${encodeURIComponent(firstCode)}`);
  }

  return <LandingPage mode="no-chamber" />;
}
