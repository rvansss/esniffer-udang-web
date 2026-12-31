import { TARGET_STAGES } from "../../../shared/dataset/batch-list.ts";
import { TIMEPOINT_SEQUENCES, timepointToElapsedHours } from "../../../shared/dataset/dataset.ts";
import type { BatchDetail, GroupItem, PhotoItem, SessionItem } from "./view-types.ts";

/** Tab halaman detail kelompok, disimpan di `?tab=`. */
export const DETAIL_TABS = ["ringkasan", "foto", "sr", "sd"] as const;
export type DetailTab = (typeof DETAIL_TABS)[number];

export function parseTab(value: string | null): DetailTab {
  return DETAIL_TABS.find((tab) => tab === value) ?? "ringkasan";
}

/** Tahap selesai. Sesi lama berstatus `locked` diperlakukan sama dengan `complete`. */
export function isFinished(status: SessionItem["status"]): boolean {
  return status === "complete" || status === "locked";
}

/** Kode yang sudah terpakai; tahap `incomplete` boleh diulang. */
export function usedCodes(group: GroupItem): Set<string> {
  return new Set(group.sessions.filter((s) => s.status !== "incomplete").map((s) => s.timepointCode));
}

/**
 * Timepoint berikutnya: kode baku pertama sesudah semua sesi, termasuk yang
 * `incomplete` (server menolak kode yang tidak lebih akhir); bila habis,
 * +6 jam (SR) atau +12 jam (SD).
 */
export function nextTimepoint(group: GroupItem): string {
  const cold = group.storageCondition === "cold";
  const latest = Math.max(-1, ...group.sessions.map((s) => s.elapsedHours));
  const next = TIMEPOINT_SEQUENCES[cold ? "cold" : "room_temp"].find((code) => timepointToElapsedHours(code) > latest);
  return next ?? `H${latest + (cold ? 12 : 6)}`;
}

/** Tahap di ruang yang sama yang rentangnya bersinggungan; server menolak tahap baru di situ. */
export function overlappingStage(
  groups: readonly GroupItem[],
  chamberId: string,
  from: Date,
  until: Date,
): { groupId: string; stage: number } | null {
  for (const group of groups) {
    const index = group.sessions.findIndex((s) => {
      if (s.chamberId !== chamberId || !s.startedAtUtc) return false;
      const start = Date.parse(s.startedAtUtc);
      const end = s.endedAtUtc ? Date.parse(s.endedAtUtc) : start + (s.durationSeconds ?? 900) * 1000;
      return start < until.getTime() && end > from.getTime();
    });
    if (index >= 0) return { groupId: group.groupId, stage: index + 1 };
  }
  return null;
}

/** Sisa hitung mundur tahap yang sedang merekam (bawaan 15 menit). */
export function stageRemainingMs(session: SessionItem, nowMs: number): number {
  const total = (session.durationSeconds ?? 900) * 1000;
  if (!session.startedAtUtc) return total;
  return Math.max(0, total - Math.max(0, nowMs - Date.parse(session.startedAtUtc)));
}

/** Lama tahap dalam menit: dari waktu nyata bila sudah selesai, selain itu durasi rencana. */
export function stageMinutes(session: SessionItem): number | null {
  if (session.startedAtUtc && session.endedAtUtc) {
    return Math.round((Date.parse(session.endedAtUtc) - Date.parse(session.startedAtUtc)) / 60_000);
  }
  return session.durationSeconds ? Math.round(session.durationSeconds / 60) : null;
}

/**
 * Sama dengan `batch/server/batch-list.ts`: selesai bila diakhiri, atau tahap
 * selesai sudah mencapai target (tahap tambahan menaikkan target) dan tidak ada
 * tahap yang masih berjalan. Tahap `incomplete` tidak dihitung.
 */
export function groupDone(group: GroupItem): boolean {
  if (group.endedAtUtc) return true;
  const done = group.sessions.filter((s) => isFinished(s.status)).length;
  const live = group.sessions.filter((s) => s.status !== "incomplete").length;
  const target = TARGET_STAGES[group.storageCondition === "cold" ? "cold" : "room_temp"];
  return done >= Math.max(target, live) && !group.sessions.some((s) => s.status === "open");
}

/** Selesai hanya bila grup suhu ruang dan grup suhu dingin sama-sama selesai. */
export function batchStatus(batch: BatchDetail): "active" | "done" {
  const done = [false, true].every((cold) =>
    batch.sampleGroups.some((g) => (g.storageCondition === "cold") === cold && groupDone(g)),
  );
  return done ? "done" : "active";
}

/**
 * Tombol "Akhiri pengujian" hanya aktif selama kelompok belum selesai
 * (SR dan SD belum sama-sama 100%) dan masih ada grup yang belum diakhiri.
 */
export function canEndTesting(batch: BatchDetail): boolean {
  return batchStatus(batch) === "active" && batch.sampleGroups.some((g) => !g.endedAtUtc);
}

/** Jumlah desimal tampilan: minimal `min`, maksimal 2 (presisi kolom database). */
export function decimalsFor(value: number, min: number): number {
  let decimals = min;
  while (decimals < 2 && Math.abs(value * 10 ** decimals - Math.round(value * 10 ** decimals)) > 1e-7) decimals += 1;
  return decimals;
}

export const PHOTO_PAGE_SIZES = [12, 24, 48, 96] as const;
export type PhotoPageSize = (typeof PHOTO_PAGE_SIZES)[number];
export const DEFAULT_PHOTO_PAGE_SIZE: PhotoPageSize = 12;

export type PhotoGridDensity = "comfortable" | "balanced" | "compact" | "dense";

export interface PhotoGridConfig {
  cols: { base: number; md: number; xl: number };
  density: PhotoGridDensity;
}

/**
 * Jumlah kolom grid foto mengikuti pilihan per halaman agar setiap baris penuh
 * tanpa memeras kolom keterangan dan tombol hapus:
 * 12 -> 4 kolom (xl), 24 -> 6 kolom, 48 & 96 -> 8 kolom.
 */
export function photoGridConfig(pageSize: number): PhotoGridConfig {
  if (pageSize >= 96) return { cols: { base: 2, md: 4, xl: 8 }, density: "dense" };
  if (pageSize >= 48) return { cols: { base: 2, md: 4, xl: 8 }, density: "compact" };
  if (pageSize >= 24) return { cols: { base: 1, md: 3, xl: 6 }, density: "balanced" };
  return { cols: { base: 1, md: 2, xl: 4 }, density: "comfortable" };
}

/** Grup pemilik foto: dari `groupId`, atau dari tahapnya bila `groupId` kosong. */
export function photoGroup(photo: PhotoItem, groups: GroupItem[]): GroupItem | null {
  const owner = photo.groupId
    ? groups.find((g) => g.groupId === photo.groupId)
    : groups.find((g) => g.sessions.some((s) => s.sessionId === photo.sessionId));
  return owner ?? null;
}

export const PHOTO_CATEGORIES = ["journey", "room", "cold"] as const;
export type PhotoCategory = (typeof PHOTO_CATEGORIES)[number];

/**
 * Kategori saringan foto; setiap foto masuk tepat satu. Foto milik grup atau
 * tahap pengujian mengikuti suhu grupnya. Foto tingkat batch adalah foto
 * perjalanan (wizard tahap 1–3), kecuali captionnya berakhiran `-sr`/`-sd`
 * (foto pengujian yang diunggah dari tab Foto, yang tidak menempel ke grup).
 */
export function photoCategory(photo: PhotoItem, groups: GroupItem[]): PhotoCategory {
  const group = photoGroup(photo, groups);
  if (group) return group.storageCondition === "cold" ? "cold" : "room";
  const suffix = /-(sr|sd)$/i.exec(photo.caption.trim())?.[1].toLowerCase();
  return suffix ? (suffix === "sd" ? "cold" : "room") : "journey";
}
