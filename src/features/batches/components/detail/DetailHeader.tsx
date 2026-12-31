"use client";

import Link from "next/link";
import { formatLongDate } from "../../../../client/i18n/format";
import { useI18n } from "../../../../client/i18n/I18nProvider";
import { Icon } from "../../../../components/shell/dashboard/icons";
import PageHeader from "../../../../components/shell/dashboard/PageHeader";
import { BUTTON_ACTION, CONTROL_ICON, LINK_BACK } from "../../../../components/ui/controls";
import { batchStatus, canEndTesting } from "../../model/detail-view.ts";
import type { BatchDetail } from "../../model/view-types.ts";

export default function DetailHeader({
  batch,
  isAdmin,
  busy,
  onEndTesting,
}: {
  batch: BatchDetail;
  isAdmin: boolean;
  busy: boolean;
  onEndTesting: () => void;
}) {
  const { t, locale } = useI18n();
  const active = batchStatus(batch) === "active";
  const endable = canEndTesting(batch);
  return (
    <PageHeader
      title={batch.batchId}
      badge={
        <span
          className={`inline-flex h-8 items-center gap-2 whitespace-nowrap rounded-lg border px-3 text-sm font-semibold leading-5 ${
            active
              ? "border-[var(--actbd)] bg-[var(--actbg)] text-[var(--acttx)]"
              : "border-[var(--onbd)] bg-[var(--onbg)] text-[var(--ontx)]"
          }`}
        >
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-current" />
          {t(active ? "batchList.active" : "batchList.done")}
        </span>
      }
      subtitle={t("detail.created", { date: formatLongDate(locale, Date.parse(batch.createdAt)) })}
      back={
        <Link href="/batches" className={LINK_BACK}>
          <Icon name="arrowLeft" size={CONTROL_ICON} />
          {t("detail.back")}
        </Link>
      }
      action={
        isAdmin &&
        batch.sampleGroups.length > 0 && (
          <button
            type="button"
            onClick={onEndTesting}
            disabled={busy || !endable}
            title={!endable ? t("detail.end.disabledDone") : undefined}
            className={BUTTON_ACTION}
          >
            <Icon name="stopCircle" size={CONTROL_ICON} />
            {t("detail.end.title")}
          </button>
        )
      }
    />
  );
}
