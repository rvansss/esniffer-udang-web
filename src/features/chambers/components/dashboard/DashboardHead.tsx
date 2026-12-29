"use client";

import Link from "next/link";
import { useI18n } from "../../../../client/i18n/I18nProvider";
import { Icon } from "../../../../components/shell/dashboard/icons";
import PageHeader from "../../../../components/shell/dashboard/PageHeader";
import { BUTTON, CONTROL_ICON } from "../../../../components/ui/controls";

export interface DashboardHeadProps {
  /** Nama tampil chamber (sudah diterjemahkan). */
  chamberName: string;
  /** Perangkat terpasang; null bila chamber belum punya. */
  deviceName: string | null;
  /** Data /latest sudah masuk; sebelum itu subjudul belum bisa dipastikan. */
  isLoaded: boolean;
}

/** Judul halaman, subjudul chamber (atau tanda belum ada perangkat), dan tautan "Semua chamber". */
export default function DashboardHead({ chamberName, deviceName, isLoaded }: DashboardHeadProps) {
  const { t } = useI18n();

  const subtitle = !isLoaded
    ? "—"
    : deviceName
      ? t("page.subtitle", { chamber: chamberName })
      : `${chamberName} · ${t("page.noDevice")}`;

  return (
    <PageHeader
      title={t("page.title")}
      subtitle={subtitle}
      action={
        <Link href="/chambers" className={BUTTON}>
          <Icon name="grid" size={CONTROL_ICON} />
          <span>{t("page.allChambers")}</span>
        </Link>
      }
    />
  );
}
