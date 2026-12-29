"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "../../../client/i18n/I18nProvider";
import { Icon } from "../../../components/shell/dashboard/icons";
import PageHeader from "../../../components/shell/dashboard/PageHeader";
import { BUTTON, BUTTON_ACTION, CONTROL_ICON } from "../../../components/ui/controls";
import { STATE_BOX } from "../../../components/ui/form-styles";
import { useAuth } from "../../auth/client/AuthProvider";

export interface LandingPageProps {
  mode?: "no-chamber" | "error";
}

/**
 * Tampilan kosong/galat root `/` di dalam shell dashboard v2.
 * Kasus normal (belum login atau sudah ada ruang deteksi aktif) langsung
 * diarahkan di server (`src/app/(dashboard)/page.tsx`) tanpa kilatan halaman.
 */
export default function LandingPage({ mode = "no-chamber" }: LandingPageProps) {
  const { t } = useI18n();
  const router = useRouter();
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  return (
    <div className="flex flex-col gap-3">
      <PageHeader
        title={t("page.title")}
        subtitle={t("chambers.subtitle")}
        action={
          isAdmin && (
            <Link href="/chambers/new" className={BUTTON_ACTION}>
              <Icon name="plus" size={CONTROL_ICON} />
              {t("chambers.add")}
            </Link>
          )
        }
      />

      {mode === "error" ? (
        <div role="alert" className={`${STATE_BOX} text-[var(--danger)]`}>
          <Icon name="alert" size={24} />
          <span className="font-semibold">{t("chambers.loadError")}</span>
          <button
            type="button"
            onClick={() => router.refresh()}
            className={BUTTON}
          >
            <Icon name="refresh" size={CONTROL_ICON} />
            {t("nav.retry")}
          </button>
        </div>
      ) : (
        <div role="status" className={STATE_BOX}>
          <Icon name="info" size={24} />
          <p className="m-0 font-semibold text-[var(--tx)]">
            {t("chambers.empty")}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => router.refresh()}
              className={BUTTON}
            >
              <Icon name="refresh" size={CONTROL_ICON} />
              {t("nav.retry")}
            </button>
            {isAdmin && (
              <Link href="/chambers/new" className={BUTTON_ACTION}>
                <Icon name="plus" size={CONTROL_ICON} />
                {t("chambers.add")}
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
