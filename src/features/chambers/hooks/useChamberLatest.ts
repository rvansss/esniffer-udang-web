"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../../auth/client/AuthProvider";

export interface SensorValue<T = number> {
  value: T | null;
  unit: string;
  quality: string;
  /**
   * Nilai valid terakhir untuk kolom yang nilainya null pada reading terakhir.
   * Dipakai agar dashboard tetap menampilkan angka terakhir yang benar-benar
   * terukur, dengan label waktunya — bukan mengarang nilai.
   */
  lastValid?: {
    value: number;
    measuredAt: string;
    ageSeconds: number;
  } | null;
}

export interface LatestReading {
  id: string;
  measuredAt: string | null;
  receivedAt: string;
  measurementTimeQuality: "SYNCED" | "RECONSTRUCTED" | "UNKNOWN";
  values: {
    temperatureC: SensorValue;
    humidityPercent: SensorValue;
    mq137Raw: SensorValue;
    mq136Raw: SensorValue;
    mq4Raw: SensorValue;
  };
}

export interface DeviceStatus {
  device: {
    id: string;
    mqttDeviceId: string;
    name: string;
  };
  connection: {
    state: "ONLINE" | "OFFLINE" | "UNKNOWN";
    evidence: string | null;
    bootId: string | null;
    sessionId: string | null;
    lastSeenAt: string | null;
    statusProcessedAt: string | null;
  };
  freshness: {
    state: "fresh" | "stale" | "unknown";
    ageSeconds: number | null;
    thresholdSeconds: number;
  };
  reading: LatestReading | null;
}

export interface ChamberLatestResponse {
  chamber: {
    id: string;
    code: string;
    name: string;
  };
  devices: DeviceStatus[];
}

export type RequestState = "idle" | "loading" | "success" | "error";

interface UseChamberLatestOptions {
  initialIntervalMs?: number;
  maxIntervalMs?: number;
  timeoutMs?: number;
  /** SSE live: polling REST melambat ke 5 dtk (status/freshness). Mati: 0,5 dtk. */
  paused?: boolean;
}

export function useChamberLatest(
  chamberParam: string | null,
  options: UseChamberLatestOptions = {},
) {
  const {
    initialIntervalMs = 500,
    maxIntervalMs = 30000,
    timeoutMs = 3500,
    paused = false,
  } = options;

  const router = useRouter();
  const { apiFetch } = useAuth();

  // Legacy URL compatibility: map '1' -> 'CH-01', '2' -> 'CH-02'
  const resolvedChamberId =
    chamberParam === "1"
      ? "CH-01"
      : chamberParam === "2"
        ? "CH-02"
        : chamberParam;

  const [held, setHeld] = useState<{
    chamberId: string | null;
    data: ChamberLatestResponse | null;
    requestState: RequestState;
    isDegraded: boolean;
    error: Error | null;
  }>({
    chamberId: resolvedChamberId,
    data: null,
    requestState: "idle",
    isDegraded: false,
    error: null,
  });

  const backoffRef = useRef(initialIntervalMs);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const activeReqIdRef = useRef(0);
  const lastFetchTimeRef = useRef<number>(0);
  const isPollingHaltedRef = useRef(false);
  const pausedRef = useRef(paused);
  const fetchLatestRef = useRef<(isInitial?: boolean) => Promise<void>>(async () => {});
  // SSE hidup/mati hanya mengubah tempo polling, tanpa mengosongkan data yang tampil.
  // Saat SSE mati, polling cepat langsung dilanjutkan tanpa menunggu jeda 5 dtk.
  useEffect(() => {
    const wasPaused = pausedRef.current;
    pausedRef.current = paused;
    if (wasPaused && !paused) void fetchLatestRef.current(false);
  }, [paused]);

  // Clear pending timers and active fetch
  const cleanup = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  useEffect(() => {
    fetchLatestRef.current = async (isInitial = false) => {
      if (!resolvedChamberId || isPollingHaltedRef.current) return;

      if (isInitial) {
        setHeld({
          chamberId: resolvedChamberId,
          data: null,
          requestState: "loading",
          isDegraded: false,
          error: null,
        });
      }

      // Increment request ID to guard against out-of-order race conditions
      const reqId = ++activeReqIdRef.current;
      cleanup();

      // Waktu mulai untuk menghitung sisa jeda: selang efektif harus
      // `initialIntervalMs`, bukan interval + durasi permintaan.
      const requestStartedAt = Date.now();

      const controller = new AbortController();
      abortControllerRef.current = controller;

      // Timeout signal
      const timeoutId = setTimeout(() => {
        controller.abort();
      }, timeoutMs);

      if (!isInitial) {
        setHeld((prev) =>
          prev.chamberId !== resolvedChamberId || prev.requestState === "idle"
            ? {
                chamberId: resolvedChamberId,
                data: prev.chamberId === resolvedChamberId ? prev.data : null,
                requestState: "loading",
                isDegraded: prev.chamberId === resolvedChamberId ? prev.isDegraded : false,
                error: prev.chamberId === resolvedChamberId ? prev.error : null,
              }
            : prev,
        );
      }

      try {
        const res = await apiFetch(
          `/api/v1/chambers/${encodeURIComponent(resolvedChamberId)}/latest`,
          { signal: controller.signal },
        );

        clearTimeout(timeoutId);

        // Discard if chamber changed or a newer request was dispatched
        if (reqId !== activeReqIdRef.current) {
          return;
        }

        if (res.status === 401) {
          // Halting poller on 401 Unauthorized
          isPollingHaltedRef.current = true;
          setHeld((prev) => ({
            chamberId: resolvedChamberId,
            data: prev.chamberId === resolvedChamberId ? prev.data : null,
            requestState: "error",
            isDegraded: false,
            error: new Error("Unauthorized session. Please login."),
          }));
          router.push("/login");
          return;
        }

        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}));
          const errMsg = errJson?.error?.message || `HTTP ${res.status}`;
          throw new Error(errMsg);
        }

        const json = await res.json();

        // Guard check again
        if (reqId !== activeReqIdRef.current) return;

        setHeld({
          chamberId: resolvedChamberId,
          data: json.data,
          requestState: "success",
          isDegraded: false,
          error: null,
        });
        lastFetchTimeRef.current = Date.now();

        // Reset exponential backoff on success
        backoffRef.current = initialIntervalMs;
      } catch (err: unknown) {
        clearTimeout(timeoutId);

        // Ignore aborted requests from navigation / unmount
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        if (reqId !== activeReqIdRef.current) return;

        const errorObj =
          err instanceof Error ? err : new Error("Network error");

        // If we previously had data for this chamber, retain it but mark degraded/stale
        setHeld((prev) => {
          const ownData = prev.chamberId === resolvedChamberId ? prev.data : null;
          return {
            chamberId: resolvedChamberId,
            data: ownData,
            requestState: "error",
            isDegraded: ownData !== null,
            error: errorObj,
          };
        });

        // Exponential backoff up to maxIntervalMs
        backoffRef.current = Math.min(backoffRef.current * 2, maxIntervalMs);
      } finally {
        // Saat SSE live, polling melambat ke 5 dtk (status/freshness); saat SSE mati, 0,5 dtk.
        if (!isPollingHaltedRef.current && reqId === activeReqIdRef.current) {
          const isHidden = typeof document !== "undefined" && document.hidden;
          // If tab is hidden, slow down polling to max interval (or 30s)
          const baseDelay = pausedRef.current
            ? Math.max(backoffRef.current, 5000)
            : backoffRef.current;
          const nextDelay = isHidden ? Math.max(baseDelay, 30000) : baseDelay;
          // Kurangi durasi permintaan tadi supaya jadwalnya tidak melar
          // (permintaan 400 ms + jeda 500 ms = data hanya tiap ~0,9 dtk).
          const wait = Math.max(
            0,
            nextDelay - (Date.now() - requestStartedAt),
          );

          timerRef.current = setTimeout(() => {
            void fetchLatestRef.current(false);
          }, wait);
        }
      }
    };
  });

  const refetch = useCallback(async () => {
    await fetchLatestRef.current(false);
  }, []);

  // Handle visibility change (tab hidden vs active)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Tab hidden: let the scheduled timer run or delay next execution
      } else {
        // Tab active again: if stale (> 1.5s since last fetch), poll immediately
        const elapsed = Date.now() - lastFetchTimeRef.current;
        if (elapsed >= 1500 && !isPollingHaltedRef.current) {
          void fetchLatestRef.current(false);
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Main lifecycle for chamber param changes
  useEffect(() => {
    isPollingHaltedRef.current = false;
    backoffRef.current = initialIntervalMs;

    if (resolvedChamberId) {
      void fetchLatestRef.current(true);
    }

    return () => {
      cleanup();
    };
  }, [resolvedChamberId, initialIntervalMs, cleanup]);

  // Saat berpindah chamber, data chamber sebelumnya tidak pernah tampil walau satu frame.
  const own = held.chamberId === resolvedChamberId ? held : null;
  return {
    data: own?.data ?? null,
    requestState: own ? own.requestState : resolvedChamberId ? "loading" : "idle",
    isDegraded: own?.isDegraded ?? false,
    error: own?.error ?? null,
    resolvedChamberId,
    refetch,
  };
}
