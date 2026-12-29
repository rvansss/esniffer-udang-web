"use client";

import { useParams } from "next/navigation";
import { chamberDisplayName } from "../../../client/i18n/chamber-name";
import { useI18n } from "../../../client/i18n/I18nProvider";
import { useServerNow } from "../../../client/useServerNow";
import { dhtBanner } from "../client/panel-banners";
import { rangeLabel } from "../client/range-label";
import { resolveWindow } from "../client/ranges";
import { resolveSensorDisplays } from "../client/sensor-display";
import { latestQualities } from "../client/sensor-cards";
import BatchContextStrip from "../components/dashboard/BatchContextStrip";
import { contextAtMs } from "../client/batch-context";
import DashboardHead from "../components/dashboard/DashboardHead";
import SensorCards from "../components/dashboard/SensorCards";
import ReadingTable from "../components/dashboard/ReadingTable";
import SensorPanel from "../components/dashboard/SensorPanel";
import { useChamberContext } from "../hooks/useChamberContext";
import { useChamberLatest } from "../hooks/useChamberLatest";
import { useChamberStream } from "../hooks/useChamberStream";
import { spanOf, useDashboardState } from "../hooks/useDashboardState";
import { useSensorCards } from "../hooks/useSensorCards";

export default function Dashboard() {
  const params = useParams();
  const rawChamberId = (params?.chamberId as string) ?? "";

  const mappedChamberId =
    rawChamberId === "1"
      ? "CH-01"
      : rawChamberId === "2"
        ? "CH-02"
        : rawChamberId;

  // `key` memastikan seluruh state lokal (grafik, zoom, tabel) langsung bersih
  // saat berpindah antar ruang deteksi tanpa kilatan tampilan ruang sebelumnya.
  return (
    <ChamberDashboardContent
      key={mappedChamberId || "empty"}
      rawChamberId={rawChamberId}
      mappedChamberId={mappedChamberId}
    />
  );
}

function ChamberDashboardContent({
  rawChamberId,
  mappedChamberId,
}: {
  rawChamberId: string;
  mappedChamberId: string;
}) {
  const { t } = useI18n();

  // Dorongan SSE 0,5 dtk (primer): tick yang lebih baru
  // dari hasil polling langsung dipakai kartu + grafik.
  // Polling REST 0,5 dtk saat SSE mati, melambat 5 dtk saat SSE live (status tetap segar).
  const { tick: streamTick, status: streamStatus } = useChamberStream(
    mappedChamberId || null,
  );
  const { data, requestState, isDegraded, resolvedChamberId, refetch } =
    useChamberLatest(rawChamberId, { paused: streamStatus === "live" });

  // Perangkat pertama chamber: nilai terakhir, koneksi, dan ringkasan memakai perangkat yang sama.
  const deviceStatus = data?.devices?.[0] || null;
  const reading = deviceStatus?.reading || null;

  const shown =
    streamTick &&
    (!reading?.measuredAt || streamTick.measuredAt >= reading.measuredAt)
      ? {
          id: reading?.id ?? `stream-${streamTick.historySequence}`,
          measuredAt: streamTick.measuredAt,
          receivedAt: streamTick.receivedAt,
          measurementTimeQuality: streamTick.measurementTimeQuality as
            "SYNCED" | "RECONSTRUCTED" | "UNKNOWN",
          values: streamTick.values,
        }
      : reading;

  // Nilai tampil per sensor: nilai kini, atau nilai valid terakhir yang
  // dilabeli waktunya saat sensor melaporkan error (jangan mengarang angka).
  // "Sekarang" dari jam server (bukan Date.now saat render) agar umur nilai
  // valid terakhir dihitung stabil dan tidak melanggar aturan render murni.
  const nowMs = useServerNow(1000);
  const display = resolveSensorDisplays({
    current: shown?.values ?? null,
    latest: data?.devices?.[0]?.reading?.values ?? null,
    currentAt: shown?.measuredAt ?? null,
    nowMs,
  });

  // Keadaan halaman bersama: satu jendela waktu dipakai kartu, tile, grafik, dan tabel.
  const dash = useDashboardState();
  const lastDataMs = shown?.measuredAt ? Date.parse(shown.measuredAt) : null;
  const timeWindow = resolveWindow({
    mode: dash.mode,
    rangeMs: spanOf(dash),
    startMs: dash.startMs,
    nowMs,
    lastDataMs: lastDataMs !== null && Number.isFinite(lastDataMs) ? lastDataMs : null,
  });
  const chamberId = resolvedChamberId || rawChamberId || "";
  const batchContext = useChamberContext(chamberId, contextAtMs(timeWindow));
  // Satu ringkasan rentang untuk kartu dan tile. chamberId baru diteruskan
  // setelah /latest termuat, jadi permintaan pertama sudah membawa deviceId.
  const cards = useSensorCards({
    chamberId: data ? chamberId : "",
    deviceId: deviceStatus?.device?.id ?? null,
    timeWindow,
    streamTick,
    quality: latestQualities(shown?.values, timeWindow.anchor),
    latestFailed: data === null && requestState === "error",
    retryLatest: refetch,
  });

  const chamberName = data?.chamber?.name
    ? chamberDisplayName(data.chamber.name, t)
    : t("page.chamberFallback", { id: resolvedChamberId || rawChamberId });

  return (
    <div className="flex flex-col gap-3">
      <DashboardHead
        chamberName={chamberName}
        deviceName={deviceStatus ? deviceStatus.device.name || deviceStatus.device.mqttDeviceId : null}
        isLoaded={data !== null}
      />
      <BatchContextStrip
        context={batchContext.context}
        isLoading={batchContext.isLoading}
        error={batchContext.error}
        onRetry={batchContext.retry}
        isHistory={timeWindow.anchor === "pinned"}
      />
      <SensorCards
        cards={cards}
        timeWindow={timeWindow}
        rangeText={dash.endMs !== null ? t("picker.customShort") : rangeLabel(dash.range, t)}
        selected={dash.sensor}
        onSelect={(sensor) => dash.set({ sensor })}
        displays={display}
      />
      <SensorPanel
        chamberId={data ? chamberId : ""}
        deviceId={deviceStatus?.device?.id ?? null}
        dash={dash}
        timeWindow={timeWindow}
        nowMs={nowMs}
        streamTick={streamTick}
        lastMeasuredAt={shown?.measuredAt ?? null}
        connection={deviceStatus?.connection ?? null}
        isDegraded={isDegraded}
        summary={cards.summary}
        summaryLoading={cards.rangeState === "loading"}
        dht={dhtBanner({
          values: shown?.values,
          temperature: display.temperatureC,
          humidity: display.humidityPercent,
        })}
        table={
          <ReadingTable
            chamberId={data ? chamberId : ""}
            deviceId={deviceStatus?.device?.id ?? null}
            timeWindow={timeWindow}
            sensor={dash.sensor}
          />
        }
      />
    </div>
  );
}
