"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../../auth/client/AuthProvider";

export interface SensorValue<T = number> {
  value: T | null;
  unit: string;
  quality: string;
  /** Nilai valid terakhir bila reading terakhir null (tampil dengan label waktunya). */
  lastValid?: { value: number; measuredAt: string; ageSeconds: number } | null;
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
  device: { id: string; mqttDeviceId: string; name: string };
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
  chamber: { id: string; code: string; name: string };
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

interface HeldLatest {
  chamberId: string | null;
  data: ChamberLatestResponse | null;
  requestState: RequestState;
  isDegraded: boolean;
  error: Error | null;
}

const emptyHeld = (
  chamberId: string | null,
  requestState: RequestState = "idle",
): HeldLatest => ({
  chamberId,
  data: null,
  requestState,
  isDegraded: false,
  error: null,
});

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
    chamberParam === "1" ? "CH-01" : chamberParam === "2" ? "CH-02" : chamberParam;

  const [held, setHeld] = useState<HeldLatest>(() => emptyHeld(resolvedChamberId));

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

      if (isInitial) setHeld(emptyHeld(resolvedChamberId, "loading"));

      const reqId = ++activeReqIdRef.current;
      cleanup();

      // Selang efektif mengikuti `initialIntervalMs`, bukan interval + durasi permintaan.
      const requestStartedAt = Date.now();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      if (!isInitial) {
        setHeld((prev) => {
          if (prev.chamberId !== resolvedChamberId) {
            return emptyHeld(resolvedChamberId, "loading");
          }
          return prev.requestState === "idle" ? { ...prev, requestState: "loading" } : prev;
        });
      }

      try {
        const res = await apiFetch(
          `/api/v1/chambers/${encodeURIComponent(resolvedChamberId)}/latest`,
          { signal: controller.signal },
        );
        clearTimeout(timeoutId);
        if (reqId !== activeReqIdRef.current) return;

        if (res.status === 401) {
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
          throw new Error(errJson?.error?.message || `HTTP ${res.status}`);
        }

        const json = await res.json();
        if (reqId !== activeReqIdRef.current) return;

        setHeld({
          chamberId: resolvedChamberId,
          data: json.data,
          requestState: "success",
          isDegraded: false,
          error: null,
        });
        lastFetchTimeRef.current = Date.now();
        backoffRef.current = initialIntervalMs;
      } catch (err: unknown) {
        clearTimeout(timeoutId);
        if (err instanceof Error && err.name === "AbortError") return;
        if (reqId !== activeReqIdRef.current) return;

        const errorObj = err instanceof Error ? err : new Error("Network error");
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
        backoffRef.current = Math.min(backoffRef.current * 2, maxIntervalMs);
      } finally {
        if (!isPollingHaltedRef.current && reqId === activeReqIdRef.current) {
          const isHidden = typeof document !== "undefined" && document.hidden;
          const baseDelay = pausedRef.current
            ? Math.max(backoffRef.current, 5000)
            : backoffRef.current;
          const nextDelay = isHidden ? Math.max(baseDelay, 30000) : baseDelay;
          const wait = Math.max(0, nextDelay - (Date.now() - requestStartedAt));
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

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) return;
      const elapsed = Date.now() - lastFetchTimeRef.current;
      if (elapsed >= 1500 && !isPollingHaltedRef.current) {
        void fetchLatestRef.current(false);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  useEffect(() => {
    isPollingHaltedRef.current = false;
    backoffRef.current = initialIntervalMs;
    if (resolvedChamberId) void fetchLatestRef.current(true);
    return () => cleanup();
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
