"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useI18n } from "../../../client/i18n/I18nProvider";
import { useAuth } from "../../../features/auth/client/AuthProvider";
import { CHAMBERS_CHANGED_EVENT } from "../../../features/chambers/client/chamber-management";
import AccountMenu from "./AccountMenu";
import ChamberMenu, { type RoomItem, type RoomsState } from "./ChamberMenu";
import LanguageMenu from "./LanguageMenu";
import MobileNav from "./MobileNav";
import NotificationPanel from "./NotificationPanel";
import ThemeToggle from "./ThemeToggle";

/**
 * Navbar dashboard v2 (tinggi 64 px, radius 16, grid `1fr auto 1fr`): logo,
 * Ruang Deteksi + Batch, lalu bahasa, tema, lonceng, dan akun.
 *
 * Mobile-first: di bawah 768 px satu baris berisi logo, lonceng, akun, dan
 * tombol menu (hamburger). Ruang Deteksi, Batch, bahasa, dan tema pindah ke
 * laci `MobileNav`. 768–1023 px: satu baris, bahasa hanya bendera.
 */
export default function DashboardHeader() {
  const { t } = useI18n();
  const pathname = usePathname();
  const { user, apiFetch } = useAuth();
  const [rooms, setRooms] = useState<RoomsState>({ status: "loading" });
  const [refreshKey, setRefreshKey] = useState(0);

  const parts = pathname?.split("/") ?? [];
  const currentChamberParam =
    parts[1] === "chamber" && parts[2] ? decodeURIComponent(parts[2]) : null;
  const isRoomsSection = parts[1] === "chamber" || parts[1] === "chambers";

  useEffect(() => {
    const onChanged = () => setRefreshKey((k) => k + 1);
    window.addEventListener(CHAMBERS_CHANGED_EVENT, onChanged);
    return () => window.removeEventListener(CHAMBERS_CHANGED_EVENT, onChanged);
  }, []);

  useEffect(() => {
    if (!user) return;
    let isMounted = true;
    const load = async () => {
      try {
        const res = await apiFetch("/api/v1/chambers?active=true&limit=50");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (!isMounted) return;
        const list: RoomItem[] = Array.isArray(json.data) ? json.data : [];
        // Chamber debug/test (kode DBG…) tidak ditampilkan, sama seperti AppHeader.
        setRooms({
          status: "ready",
          rooms: list
            .filter((c) => !/^dbg/i.test(c.code))
            .map((c) => ({ ...c, deviceNames: c.deviceNames ?? [] })),
        });
      } catch {
        if (isMounted) setRooms({ status: "error" });
      }
    };
    void load();
    return () => {
      isMounted = false;
    };
  }, [user, apiFetch, refreshKey]);

  const reloadRooms = () => {
    setRooms({ status: "loading" });
    setRefreshKey((k) => k + 1);
  };

  const homeHref =
    rooms.status === "ready" && rooms.rooms[0]
      ? `/chamber/${encodeURIComponent(rooms.rooms[0].code)}`
      : "/";

  return (
    <>
      <header className="box-border grid h-16 grid-cols-[1fr_auto] items-center gap-x-4 rounded-2xl border border-[var(--bd)] bg-[var(--nav)] pl-4 pr-3 md:grid-cols-[auto_1fr_auto] md:px-6 lg:grid-cols-[1fr_auto_1fr]">
        <Link
          href={homeHref}
          aria-label={t("nav.home")}
          className="inline-flex items-center justify-self-start"
        >
          {/* Dua logo; tema aktif menyembunyikan salah satunya lewat theme.css. */}
          <Image
            src="/logo-esniffer-v2.png"
            alt=""
            width={127}
            height={44}
            priority
            className="v2-logo-light block h-10 w-auto"
          />
          <Image
            src="/logo-esniffer-v2-dark.png"
            alt=""
            width={127}
            height={44}
            className="v2-logo-dark block h-10 w-auto"
          />
        </Link>

        <nav
          aria-label={t("nav.mainMenu")}
          className="hidden gap-1 md:flex md:justify-self-center"
        >
          <ChamberMenu
            rooms={rooms}
            currentChamberParam={currentChamberParam}
            isRoomsSection={isRoomsSection}
            isAdmin={user?.role === "ADMIN"}
            onRetry={reloadRooms}
          />
          <Link
            href="/batches"
            aria-current={parts[1] === "batches" ? "page" : undefined}
            className="box-border inline-flex h-10 items-center rounded-lg border-b-2 border-transparent px-4 text-sm font-semibold text-[var(--lab)] no-underline hover:bg-[var(--hov)] aria-[current=page]:border-[var(--navontx)] aria-[current=page]:bg-[var(--navon)] aria-[current=page]:text-[var(--navontx)]"
          >
            {t("nav.batch")}
          </Link>
        </nav>

        <div className="flex items-center justify-end gap-2">
          <div className="hidden items-center gap-2 md:flex">
            <LanguageMenu />
            <ThemeToggle />
          </div>
          <NotificationPanel />
          {user && (
            <AccountMenu user={user} />
          )}
          <MobileNav
            rooms={rooms}
            currentChamberParam={currentChamberParam}
            isManageRoomsPage={parts[1] === "chambers"}
            isBatchPage={parts[1] === "batches"}
            isAdmin={user?.role === "ADMIN"}
            onRetry={reloadRooms}
          />
        </div>
      </header>
    </>
  );
}
