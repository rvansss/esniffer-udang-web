"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { errorText } from "../../../client/i18n/error-text.ts";
import { formatLongDay } from "../../../client/i18n/format";
import { useI18n } from "../../../client/i18n/I18nProvider";
import { Icon } from "../../../components/shell/dashboard/icons";
import PageHeader from "../../../components/shell/dashboard/PageHeader";
import { BUTTON_PRIMARY, CONTROL_ICON, LINK_BACK } from "../../../components/ui/controls";
import SuccessNotice from "../../../components/ui/SuccessNotice";
import { formatWibClockRange } from "../../../shared/time/datetime.ts";
import { useAuth } from "../../auth/client/AuthProvider";
import { peekResultFlash, setResultFlash } from "../client/result-flash.ts";
import ResultCharts, { type ResultChart } from "../components/detail/ResultCharts";
import DataQualityCard from "../components/quality/DataQualityCard.tsx";
import { isFinished, stageMinutes } from "../model/detail-view.ts";
import type { SessionResult } from "../model/result-view.ts";
import type { BatchDetail, GroupItem, SessionItem } from "../model/view-types.ts";

const MESSAGE_BOX =
  "flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--bd)] p-4 text-center text-sm leading-5 text-[var(--mu)]";

type State =
  | { key: string; status: "loading" }
  | { key: string; status: "missing" }
  | { key: string; status: "error"; error: string }
  | { key: string; status: "ready"; result: SessionResult; group: GroupItem; session: SessionItem; stage: number };

/** Hasil pengujian satu tahap. */
export default function SessionResultPage({ chart }: { chart: ResultChart }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const params = useParams();
  const batchId = decodeURIComponent(params.batchId as string);
  const sessionId = decodeURIComponent(params.sessionId as string);
  const routeKey = `${batchId}:${sessionId}`;
  const { user, isLoading, apiFetch } = useAuth();
  const [rawState, setState] = useState<State>({ key: routeKey, status: "loading" });
  const state: State = rawState.key === routeKey ? rawState : { key: routeKey, status: "loading" };
  const [attempt, setAttempt] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [flash, setFlash] = useState(peekResultFlash);

  useEffect(() => setResultFlash(null), []);

  useEffect(() => {
    if (!isLoading && !user) router.replace("/login");
  }, [isLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    // 404 = tahap atau kelompoknya tidak ada; galat lain bisa dicoba lagi.
    const read = async (url: string) => {
      const res = await apiFetch(url);
      if (res.status === 404) return null;
      const body = await res.json().catch(() => null);
      if (!res.ok) throw new Error(body?.error?.message || `Gagal memuat hasil pengujian (HTTP ${res.status})`);
      return body.data;
    };
    Promise.all([
      read(`/api/v1/sessions/${encodeURIComponent(sessionId)}/readings`),
      read(`/api/v1/batches/${encodeURIComponent(batchId)}`),
    ])
      .then(([result, batch]: [SessionResult | null, BatchDetail | null]) => {
        if (cancelled) return;
        if (!result || !batch || result.session.batchId !== batchId) return setState({ key: routeKey, status: "missing" });
        const group = batch.sampleGroups.find((g) => g.groupId === result.session.groupId);
        const index = group?.sessions.findIndex((s) => s.sessionId === result.session.sessionId) ?? -1;
        if (!group || index < 0) return setState({ key: routeKey, status: "missing" });
        setState({ key: routeKey, status: "ready", result, group, session: group.sessions[index], stage: index + 1 });
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setState({ key: routeKey, status: "error", error: err instanceof Error ? err.message : "Terjadi kesalahan saat memuat data" });
      });
    return () => {
      cancelled = true;
    };
  }, [user, apiFetch, batchId, sessionId, routeKey, attempt]);

  const retry = () => {
    setState({ key: routeKey, status: "loading" });
    setAttempt((n) => n + 1);
  };

  const download = async () => {
    setDownloading(true);
    setDownloadError(null);
    try {
      const res = await apiFetch(`/api/v1/sessions/${encodeURIComponent(sessionId)}/export`);
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message || `Gagal mengunduh CSV (HTTP ${res.status})`);
      }
      const url = window.URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = `hasil-${sessionId}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : "Gagal mengunduh CSV");
    } finally {
      setDownloading(false);
    }
  };

  const ready = state.status === "ready" ? state : null;
  const cold = ready?.group.storageCondition === "cold";
  const back = (
    <Link
      href={`/batches/${encodeURIComponent(batchId)}${ready ? `?tab=${cold ? "sd" : "sr"}` : ""}`}
      className={LINK_BACK}
    >
      <Icon name="arrowLeft" size={CONTROL_ICON} />
      {ready
        ? t("detail.result.back", { tab: t(cold ? "detail.tabs.cold" : "detail.tabs.room") })
        : t("detail.result.backBatch")}
    </Link>
  );

  if (state.status === "missing") {
    return (
      <div className="flex flex-col gap-3">
        {back}
        <p role="status" className={MESSAGE_BOX}>{t("detail.result.notFound")}</p>
      </div>
    );
  }

  const session = ready?.result.session;
  const metrics = ready?.result.metrics;
  const readings = ready?.result.readings ?? [];
  const finished = session ? isFinished(session.status) : false;
  const minutes = ready ? stageMinutes(ready.session) : null;

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <PageHeader
        back={back}
        title={ready ? t("detail.result.title", { n: ready.stage }) : t("detail.result.heading")}
        eyebrow={
          session && (
            <>
              <span className="inline-flex h-6 items-center whitespace-nowrap rounded-full border border-[var(--navontx)] bg-[var(--navon)] px-3 text-sm font-semibold leading-5 text-[var(--navontx)]">
                {session.timepointCode}
              </span>
              <span
                className={`inline-flex h-6 items-center gap-2 whitespace-nowrap rounded-full border px-3 text-sm font-semibold leading-5 ${
                  finished
                    ? "border-[var(--onbd)] bg-[var(--onbg)] text-[var(--ontx)]"
                    : "border-[var(--wbd)] bg-[var(--wbg)] text-[var(--wtx)]"
                }`}
              >
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-current" />
                {finished ? t("batchList.done") : t(`wizard.session.${session.status}`)}
              </span>
            </>
          )
        }
        subtitle={
          session
            ? [
                formatLongDay(locale, Date.parse(session.startedAtUtc)),
                `${formatWibClockRange(session.startedAtUtc, session.endedAtUtc, "…")} WIB`,
                ...(minutes === null ? [] : [t("detail.test.minutes", { n: minutes })]),
              ].join(" · ")
            : state.status === "loading"
              ? t("detail.result.loading")
              : "—"
        }
        action={
          <button
            type="button"
            className={BUTTON_PRIMARY}
            onClick={() => void download()}
            disabled={downloading || readings.length === 0}
          >
            <Icon name="download" size={CONTROL_ICON} />
            {t(downloading ? "detail.result.downloading" : "detail.result.csv")}
          </button>
        }
      />

      {downloadError && (
        <p
          role="alert"
          className="m-0 flex items-center gap-2 rounded-lg border border-[var(--danger)] bg-[var(--dangerbg)] p-2 text-sm leading-5 text-[var(--danger)]"
        >
          <Icon name="alert" size={CONTROL_ICON} />
          {errorText(locale, downloadError)}
        </p>
      )}

      <SuccessNotice
        message={flash && errorText(locale, flash)}
        onDismiss={() => setFlash(null)}
        dismissLabel={t("detail.dismiss")}
      />

      <DataQualityCard
        flush
        scope="stage"
        quality={ready?.result.quality ?? null}
        totals={
          metrics?.totalReadings
            ? { total: metrics.totalReadings, baseline: metrics.baselineCount, sample: metrics.sampleCount }
            : undefined
        }
        status={state.status === "loading" || state.status === "error" ? state.status : "ready"}
        error={state.status === "error" ? state.error : undefined}
        onRetry={retry}
      />

      {/* Selalu tampil, juga tanpa pembacaan: pilihan sensor tidak boleh hilang. */}
      {ready && session && metrics && (
        <ResultCharts chart={chart} readings={readings} session={session} metrics={metrics} />
      )}
    </div>
  );
}
