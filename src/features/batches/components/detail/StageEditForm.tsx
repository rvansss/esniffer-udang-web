"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { errorText } from "../../../../client/i18n/error-text.ts";
import { useI18n } from "../../../../client/i18n/I18nProvider";
import { Icon } from "../../../../components/shell/dashboard/icons";
import ConfirmModal from "../../../../components/ui/ConfirmModal";
import { BUTTON, BUTTON_ACTION, BUTTON_DANGER, CONTROL_ICON } from "../../../../components/ui/controls";
import DateTimePicker from "../../../../components/ui/DateTimePicker";
import PhotoThumb from "../../../../components/ui/PhotoThumb";
import { MAX_PHOTO_CAPTION_LENGTH } from "../../../../shared/dataset/dataset.ts";
import { stageStartProblem } from "../../../../shared/dataset/stage-order.ts";
import { formatWibClockRange } from "../../../../shared/time/datetime.ts";
import type { ApiFetch } from "../../client/batch-draft.ts";
import { chunkPhotos } from "../../client/photo-queue.ts";
import { endsInFuture, photoChanges, stageBaseline, timePatch, valuePatch } from "../../model/stage-edit.ts";
import type { PhotoItem, SessionItem } from "../../model/view-types.ts";
import BatchPhotoPicker from "../BatchPhotoPicker";
import MeasurementRows from "../wizard/MeasurementRows";
import { CARD, ERROR, GRID, HINT, INPUT, LABEL, NOTE, PANEL, SUBTITLE } from "../wizard/styles.ts";
import LeaveGuard from "./LeaveGuard";

/**
 * Isian Edit tahap, susunannya sama dengan halaman Ambil data: waktu, data per
 * udang beserta foto, lalu ringkasan dengan satu tombol simpan.
 */
export default function StageEditForm({
  batchId,
  session,
  stage,
  groupId,
  storage,
  shrimpCount,
  procuredAtUtc,
  siblings,
  photos,
  roomName,
  tabHref,
  revisionId,
  apiFetch,
  onSaved,
  onReload,
  onChanged,
}: {
  batchId: string;
  session: SessionItem;
  stage: number;
  groupId: string;
  storage: "room_temp" | "cold";
  shrimpCount: number;
  procuredAtUtc: string | null;
  /** Tahap lain di kelompok yang sama, untuk memeriksa urutan waktunya. */
  siblings: SessionItem[];
  photos: PhotoItem[];
  roomName: string;
  tabHref: string;
  /** Revisi kelompok yang sedang disunting; server menolak bila sudah berubah. */
  revisionId: string | null;
  apiFetch: ApiFetch;
  onSaved: (revisionId: string | null) => void;
  onReload: () => void;
  onChanged: () => void;
}) {
  const { t, locale } = useI18n();
  const [base] = useState(() => stageBaseline(session, shrimpCount, storage, stage, photos));
  const [form, setForm] = useState(base.form);
  const [extras, setExtras] = useState<{ file: File; caption: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [conflict, setConflict] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const extraInput = useRef<HTMLInputElement>(null);
  // Yang sudah tersimpan pada percobaan sebelumnya tidak dikirim ulang.
  const sent = useRef({ values: "", files: new Set<File>() });
  const [saved, setSaved] = useState(false);

  const running = session.status === "open";
  const time = timePatch(base, form);
  const values = valuePatch(base.form, form);
  const pictures = photoChanges(base, form, extras);
  const data = { ...time.patch, ...values.patch };
  const timeChanged = Object.keys(time.patch).length > 0 || time.invalid;
  const dirty =
    timeChanged ||
    Object.keys(values.patch).length > 0 ||
    pictures.captions.length + pictures.uploads.length + pictures.removals.length > 0;
  const start = time.end && time.patch.startedAtUtc ? time.patch.startedAtUtc : base.startedAtUtc;
  const end = time.end ? time.end.toISOString() : base.endedAtUtc;
  const range = start ? `${formatWibClockRange(start, end, "…")} WIB` : "—";
  const minutes = Number(form.durationMinutes);

  const problem = () => {
    if (!dirty) return t("wizard.edit.nothing");
    if (time.invalid) return "Durasi pengujian harus antara 1 sampai 120 menit.";
    if (time.end && form.durationMinutes !== base.form.durationMinutes && !Number.isInteger(minutes))
      return "Durasi pengujian harus dalam menit bulat.";
    if (time.patch.startedAtUtc && time.patch.startedAtUtc !== base.startedAtUtc) {
      const early = stageStartProblem(new Date(time.patch.startedAtUtc), session.timepointCode, procuredAtUtc, siblings);
      if (early) return early;
    }
    if (time.end && endsInFuture(time.end)) return t("wizard.error.future");
    if (values.missingTemps) return t("wizard.edit.allTemps");
    if (values.badWeight) return t("wizard.error.weight");
    if (pictures.missingCaption) return t("capture.photo.needCaption");
    return null;
  };
  const ask = () => {
    const found = problem();
    setError(found);
    if (!found) setConfirming(true);
  };

  const request = async (url: string, init: RequestInit) => {
    const res = await apiFetch(url, init);
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 409) setConflict(true);
      throw new Error(body.error?.message ?? `HTTP ${res.status}`);
    }
    return body;
  };
  const json = (method: string, payload: unknown): RequestInit => ({
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const photosUrl = `/api/v1/batches/${encodeURIComponent(batchId)}/photos`;

  // Urutan: data sesi (dijaga revisi), keterangan, unggahan, lalu foto lama dihapus.
  const save = async () => {
    setError(null);
    try {
      const payload = JSON.stringify(data);
      if (payload !== "{}" && sent.current.values !== payload) {
        const body = await request(
          `/api/v1/sessions/${encodeURIComponent(session.sessionId)}`,
          json("PATCH", { ...data, baseRevisionId: revisionId }),
        );
        sent.current.values = payload;
        onSaved(body.data?.revisionId ?? null);
      }
      if (pictures.captions.length) await request(photosUrl, json("PATCH", { photos: pictures.captions }));
      for (const chunk of chunkPhotos(pictures.uploads.filter((x) => !sent.current.files.has(x.file)))) {
        const upload = new FormData();
        for (const item of chunk) upload.append("photos", item.file);
        upload.append("captions", JSON.stringify(chunk.map((item) => item.caption)));
        upload.append("sessionId", session.sessionId);
        await request(photosUrl, { method: "POST", body: upload });
        for (const item of chunk) sent.current.files.add(item.file);
      }
      // Foto lama dihapus hanya sesudah penggantinya tersimpan.
      if (pictures.removals.length) await request(photosUrl, json("DELETE", { photoUrls: pictures.removals }));
      setSaved(true);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan.");
      return false;
    } finally {
      onChanged();
    }
  };
  const close = () => {
    setConfirming(false);
    if (saved) onReload();
  };

  const effects = [
    timeChanged ? t("capture.time.message") : null,
    values.meanChanged && base.form.temps.some((v) => v !== "") ? t("capture.mean.message") : null,
    pictures.removals.length ? t("capture.edit.removePhotos", { count: pictures.removals.length }) : null,
  ].filter(Boolean);

  const summary = [
    [t("detail.result.group"), groupId],
    [t("detail.col.stage"), `${stage} (${session.timepointCode})`],
    [t("detail.result.chamber"), roomName],
    [t("detail.result.durationLabel"), minutes > 0 ? t("detail.test.minutes", { n: minutes }) : "—"],
    [t("capture.range"), range],
    [t("capture.sample"), t("detail.count", { count: shrimpCount })],
  ];

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_336px]">
      <LeaveGuard dirty={dirty && !saved} />
      <div className="flex min-w-0 flex-col gap-3">
        <section className={CARD}>
          <h2 className={SUBTITLE}>{t("wizard.capture.title")}</h2>
          <div className={GRID}>
            <div className="flex min-w-0 flex-col gap-2">
              <label id="stage-start-label" htmlFor="stage-start" className={LABEL}>{t("wizard.capture.start")}</label>
              {running ? (
                <input id="stage-start" readOnly value={form.startTimeWib.replace("T", " ") || "—"} className={INPUT} />
              ) : (
                <DateTimePicker
                  id="stage-start"
                  labelledBy="stage-start-label"
                  value={form.startTimeWib}
                  onChange={(startTimeWib) => setForm((f) => ({ ...f, startTimeWib }))}
                />
              )}
            </div>
            <label className="flex min-w-0 flex-col gap-2" htmlFor="stage-duration">
              <span className={LABEL}>{t("wizard.capture.duration")}</span>
              <input
                id="stage-duration"
                type="number"
                min={1}
                max={120}
                inputMode="numeric"
                readOnly={running}
                placeholder={t("wizard.measure.example", { value: "5" })}
                value={form.durationMinutes}
                onChange={(e) => {
                  const durationMinutes = e.target.value;
                  setForm((f) => ({ ...f, durationMinutes }));
                }}
                className={INPUT}
              />
            </label>
          </div>
          <p className={NOTE}>{t(running ? "capture.timeRunning" : "capture.sensorNote")}</p>
        </section>

        <div className={CARD}>
          <MeasurementRows
            form={form}
            cold={storage === "cold"}
            onChange={(patch) => setForm((f) => ({ ...f, ...patch(f) }))}
          />
          {base.form.mean !== "" && (
            <label className="flex max-w-md flex-col gap-2">
              <span className={LABEL}>{t("wizard.rows.meanTemp")}</span>
              <input
                type="number"
                step="any"
                lang="en"
                inputMode="decimal"
                placeholder={t("wizard.measure.example", { value: "27.5" })}
                value={form.mean}
                onChange={(e) => {
                  const mean = e.target.value;
                  setForm((f) => ({ ...f, mean }));
                }}
                className={INPUT}
              />
              <span className={HINT}>{t("wizard.edit.legacyMean", { value: session.shrimpTempC ?? "—" })}</span>
            </label>
          )}
          <div className="flex flex-col gap-3 border-t border-[var(--bd)] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className={SUBTITLE}>{t("capture.extraPhotos")}</h3>
              <button type="button" onClick={() => extraInput.current?.click()} className={BUTTON}>
                <Icon name="upload" size={CONTROL_ICON} />
                {t("wizard.photo.add")}
              </button>
            </div>
            {form.others.map((photo) => (
              <div key={photo.url} className="flex min-w-0 items-end gap-2">
                <PhotoThumb src={`/${photo.url}`} alt={photo.caption || t("capture.extraPhotos")} className="h-16 w-16" />
                <label className="flex min-w-0 flex-1 flex-col gap-2">
                  <span className={LABEL}>{t("wizard.photo.caption")}</span>
                  <input
                    type="text"
                    maxLength={MAX_PHOTO_CAPTION_LENGTH}
                    placeholder={t("wizard.measure.example", { value: "suhu-udang1-tahap1-sr" })}
                    value={photo.caption}
                    onChange={(e) => {
                      const caption = e.target.value;
                      setForm((f) => ({ ...f, others: f.others.map((p) => (p.url === photo.url ? { ...p, caption } : p)) }));
                    }}
                    className={INPUT}
                  />
                </label>
                {/* Belum dihapus sampai disimpan; konfirmasi ada di dialog simpan. */}
                <button
                  type="button"
                  className={`${BUTTON_DANGER} w-10 shrink-0 px-0`}
                  aria-label={`${t("detail.test.delete")}: ${photo.caption || t("capture.extraPhotos")}`}
                  title={t("detail.test.delete")}
                  onClick={() => setForm((f) => ({ ...f, others: f.others.filter((p) => p.url !== photo.url) }))}
                >
                  <Icon name="trash" size={CONTROL_ICON} />
                </button>
              </div>
            ))}
            <BatchPhotoPicker
              inputRef={extraInput}
              prefix="stage-extra"
              title={t("capture.extraPhotos")}
              hint={t("wizard.photo.format")}
              onChange={({ files, captions }) =>
                setExtras(files.map((file, i) => ({ file, caption: captions[i] ?? "" })))
              }
            />
          </div>
        </div>
      </div>

      <aside className={PANEL}>
        <h2 className={SUBTITLE}>{t("capture.stageSummary")}</h2>
        <dl className="m-0 flex flex-col gap-2">
          {summary.map(([label, value]) => (
            <div key={label} className="flex items-start justify-between gap-4">
              <dt className={HINT}>{label}</dt>
              <dd className={`${LABEL} m-0 min-w-0 break-words text-right`}>{value}</dd>
            </div>
          ))}
        </dl>
        {error && !confirming && <p role="alert" className={ERROR}>{errorText(locale, error)}</p>}
        {conflict && (
          <button type="button" className={`${BUTTON} w-full`} onClick={onReload}>
            {t("wizard.draft.reload")}
          </button>
        )}
        <button type="button" className={`${BUTTON_ACTION} w-full`} onClick={ask}>
          <Icon name="check" size={CONTROL_ICON} />
          {t("wizard.edit.save")}
        </button>
        <Link href={tabHref} className={`${BUTTON} w-full`}>{t("detail.cancel")}</Link>
      </aside>

      {confirming && (
        <ConfirmModal
          title={t("capture.edit.confirmTitle")}
          message={effects.join(" ") || t("capture.edit.confirmMessage")}
          confirmLabel={t("wizard.edit.save")}
          cancelLabel={t("detail.cancel")}
          confirmIcon="check"
          successMessage={t("wizard.edit.saved")}
          error={error && errorText(locale, error)}
          onConfirm={save}
          onCancel={close}
        />
      )}
    </div>
  );
}
