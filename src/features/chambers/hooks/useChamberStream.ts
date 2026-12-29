"use client";

import { useEffect, useRef, useState } from "react";

export interface StreamValues {
  temperatureC: { value: number | null; unit: string; quality: string };
  humidityPercent: { value: number | null; unit: string; quality: string };
  mq137Raw: { value: number | null; unit: string; quality: string };
  mq136Raw: { value: number | null; unit: string; quality: string };
  mq4Raw: { value: number | null; unit: string; quality: string };
}

export interface StreamTick {
  historySequence: string;
  device: { id: string; mqttDeviceId: string; name: string };
  measuredAt: string;
  receivedAt: string;
  measurementTimeQuality: string;
  values: StreamValues;
}

export type StreamStatus = "connecting" | "live" | "offline" | "unsupported";

/**
 * Langganan SSE /stream satu chamber. Mengembalikan tick terbaru
 * (null bila belum ada) + status koneksi.
 *
 * Polling /latest 0,5 dtk saat SSE mati (fallback), melambat 5 dtk
 * saat SSE live: bila status "offline"/"unsupported", halaman memakai
 * data polling seperti biasa.
 * Saat SSE "live", poller melambat (bukan berhenti) agar status koneksi
 * alat tetap terpantau walau tidak ada tick baru.
 */
export function useChamberStream(chamberCode: string | null) {
  const [held, setHeld] = useState<{
    chamberCode: string | null;
    tick: StreamTick | null;
    status: StreamStatus;
  }>(() => ({
    chamberCode,
    tick: null,
    status: typeof EventSource === "undefined" ? "unsupported" : "connecting",
  }));
  const cursorRef = useRef<string | null>(null);

  useEffect(() => {
    cursorRef.current = null;
    if (!chamberCode || typeof EventSource === "undefined") {
      return;
    }

    let stopped = false;
    let source: EventSource | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;

    const connect = () => {
      if (stopped) return;
      const params = new URLSearchParams();
      if (cursorRef.current) params.set("cursor", cursorRef.current);
      const query = params.toString();
      source = new EventSource(
        `/api/v1/chambers/${encodeURIComponent(chamberCode)}/stream${query ? `?${query}` : ""}`,
      );
      setHeld((prev) => ({
        chamberCode,
        tick: prev.chamberCode === chamberCode ? prev.tick : null,
        status: "connecting",
      }));

      source.addEventListener("ready", (e) => {
        if (stopped) return;
        try {
          const body = JSON.parse((e as MessageEvent).data as string) as {
            cursor?: string;
          };
          if (body.cursor) cursorRef.current = body.cursor;
        } catch {}
        setHeld((prev) => ({
          chamberCode,
          tick: prev.chamberCode === chamberCode ? prev.tick : null,
          status: "live",
        }));
      });

      source.addEventListener("tick", (e) => {
        if (stopped) return;
        try {
          const body = JSON.parse(
            (e as MessageEvent).data as string,
          ) as StreamTick;
          cursorRef.current = body.historySequence;
          setHeld({ chamberCode, tick: body, status: "live" });
        } catch {}
      });

      source.onerror = () => {
        if (stopped) return;
        setHeld((prev) => ({
          chamberCode,
          tick: prev.chamberCode === chamberCode ? prev.tick : null,
          status: "offline",
        }));
        source?.close();
        // Sambung ulang 2 dtk kemudian dengan cursor terakhir (tanpa replay).
        retryTimer = setTimeout(connect, 2000);
      };
    };

    // Tutup saat halaman disembunyikan/masuk bfcache: React tidak unmount di
    // sana, jadi tanpa ini koneksi halaman lama tetap terbuka dan menghabiskan
    // kuota 6 koneksi/host Chrome (HTTP/1.1). Dipulihkan dari bfcache → sambung lagi.
    const disconnect = () => {
      if (retryTimer) clearTimeout(retryTimer);
      retryTimer = null;
      source?.close();
      source = null;
    };
    const onPageHide = () => disconnect();
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted || stopped) return;
      disconnect();
      connect();
    };
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("pageshow", onPageShow);

    connect();

    return () => {
      stopped = true;
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("pageshow", onPageShow);
      disconnect();
    };
  }, [chamberCode]);

  // Saat berpindah chamber, tick SSE dari chamber sebelumnya tidak pernah bocor.
  const own = held.chamberCode === chamberCode ? held : null;
  const fallbackStatus: StreamStatus = !chamberCode
    ? "offline"
    : typeof EventSource === "undefined"
      ? "unsupported"
      : "connecting";
  return {
    tick: own?.tick ?? null,
    status: chamberCode ? (own?.status ?? fallbackStatus) : ("offline" as StreamStatus),
  };
}
