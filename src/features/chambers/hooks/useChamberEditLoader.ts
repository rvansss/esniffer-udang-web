"use client";

import { useEffect, useState } from "react";
import type { MessageKey } from "../../../client/i18n/translate";
import { useAuth } from "../../auth/client/AuthProvider";
import {
  generateDevicePassword,
  type AvailableDeviceItem,
  type EditChamberInitial,
  type EditChamberInput,
} from "../client/chamber-management";
import type { CurrentDeviceInfo } from "../components/manage/ChamberDeviceEditCard";

export interface LoadedChamber {
  id: string;
  code: string;
  name: string;
  description: string | null;
  isActive: boolean;
  activeDevices: Array<{
    assignmentId: string;
    device: CurrentDeviceInfo;
  }>;
}

const EMPTY_FORM: EditChamberInput = {
  name: "",
  description: "",
  isActive: true,
  deviceMode: "keep",
  currentDeviceName: "",
  replaceSource: "existing",
  selectedDeviceId: "",
  newMqttDeviceId: "",
  newDeviceName: "",
  newDevicePassword: "",
};

/** Memuat detail ruang deteksi + daftar perangkat tersedia untuk halaman Edit. */
export function useChamberEditLoader(chamberParam: string) {
  const { user, apiFetch } = useAuth();
  const [loadedParam, setLoadedParam] = useState<string | null>(null);
  const [chamber, setChamber] = useState<LoadedChamber | null>(null);
  const [devices, setDevices] = useState<AvailableDeviceItem[]>([]);
  const [initial, setInitial] = useState<EditChamberInitial | null>(null);
  const [form, setForm] = useState<EditChamberInput>(EMPTY_FORM);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<MessageKey | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const reload = () => {
    setIsLoading(true);
    setLoadError(null);
    setReloadTick((n) => n + 1);
  };

  useEffect(() => {
    if (!user || !chamberParam) return;
    let active = true;

    Promise.all([
      apiFetch(`/api/v1/chambers/${encodeURIComponent(chamberParam)}`),
      apiFetch("/api/v1/devices?limit=100&active=true"),
    ])
      .then(async ([chRes, devRes]) => {
        if (!active) return;
        if (!chRes.ok) {
          setLoadedParam(chamberParam);
          setChamber(null);
          setInitial(null);
          setLoadError(
            chRes.status === 404 ? "chambers.notFound" : "chambers.loadError",
          );
          return;
        }
        const chJson = await chRes.json();
        const devJson = devRes.ok ? await devRes.json() : { data: [] };
        if (!active) return;

        const loaded: LoadedChamber = chJson.data;
        const devList: AvailableDeviceItem[] = Array.isArray(devJson.data)
          ? devJson.data
          : [];
        const currentAssignment = loaded.activeDevices[0] ?? null;
        const otherDevices = devList.filter(
          (d) => d.id !== currentAssignment?.device.id,
        );

        setLoadedParam(chamberParam);
        setLoadError(null);
        setChamber(loaded);
        setDevices(otherDevices);
        setInitial({
          name: loaded.name,
          description: loaded.description ?? "",
          isActive: loaded.isActive,
          currentDeviceName: currentAssignment?.device.name ?? "",
          hasDevice: Boolean(currentAssignment),
        });
        setForm({
          name: loaded.name,
          description: loaded.description ?? "",
          isActive: loaded.isActive,
          deviceMode: "keep",
          currentDeviceName: currentAssignment?.device.name ?? "",
          replaceSource: otherDevices.length > 0 ? "existing" : "new",
          selectedDeviceId: otherDevices[0]?.id ?? "",
          newMqttDeviceId: "",
          newDeviceName: "",
          newDevicePassword: generateDevicePassword(16),
        });
      })
      .catch(() => {
        if (active) {
          setLoadedParam(chamberParam);
          setChamber(null);
          setInitial(null);
          setLoadError("chambers.loadError");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, chamberParam, apiFetch, reloadTick]);

  const own = loadedParam === chamberParam;
  return {
    chamber: own ? chamber : null,
    devices: own ? devices : [],
    initial: own ? initial : null,
    form: own ? form : EMPTY_FORM,
    setForm,
    isLoading: !own || isLoading,
    loadError: own ? loadError : null,
    reload,
  };
}
