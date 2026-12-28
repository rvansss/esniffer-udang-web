"use client";

import type { ReactNode } from "react";
import { useI18n } from "../../../../client/i18n/I18nProvider";
import { Icon } from "../../../../components/shell/dashboard/icons";
import { BUTTON, CONTROL_ICON, SEGMENT_BUTTON, SEGMENT_GROUP } from "../../../../components/ui/controls";
import DateTimePicker from "../../../../components/ui/DateTimePicker";
import type { DataCheck } from "../../hooks/useWizardTesting.ts";
import type { TestForm } from "../../model/wizard-testing.ts";
import { CARD, GRID, HINT, INPUT, LABEL, NOTE, SUBTITLE } from "./styles.ts";

const MODE_TAB =
  "-mb-px inline-flex min-h-10 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 border-b-2 border-transparent px-2 py-2 text-sm font-semibold leading-5 text-[var(--mu)] hover:bg-[var(--hov)] aria-pressed:border-[var(--navontx)] aria-pressed:text-[var(--navontx)] md:flex-none md:px-4";

const CHECK_TONE = {
  checking: { icon: "clock", tone: "border-[var(--bd)] bg-[var(--st)] text-[var(--mu)]" },
  found: { icon: "check", tone: "border-[var(--onbd)] bg-[var(--onbg)] text-[var(--ontx)]" },
  missing: { icon: "info", tone: "border-[var(--wbd)] bg-[var(--wbg)] text-[var(--wtx)]" },
  room: { icon: "info", tone: "border-[var(--wbd)] bg-[var(--wbg)] text-[var(--wtx)]" },
  failed: { icon: "info", tone: "border-[var(--wbd)] bg-[var(--wbg)] text-[var(--wtx)]" },
} as const;

const REQUIRED = <span aria-hidden="true" className="text-[var(--danger)]"> *</span>;

export default function CaptureSection({
  form,
  dataCheck,
  onChange,
  onCheck,
  locked = false,
  tabbed = false,
  conflict,
  children,
}: {
  form: TestForm;
  dataCheck: DataCheck;
  onChange: (patch: Partial<TestForm>) => void;
  onCheck: () => void;
  /** Semua isian kecuali pilihan mode dinonaktifkan (kalibrasi belum selesai). */
  locked?: boolean;
  /** Halaman Ambil data: mode sebagai tab di atas kartu. */
  tabbed?: boolean;
  /** Peringatan bahwa rentang ini sudah dipakai tahap lain. */
  conflict?: string;
  /** Isian tambahan di grid yang sama (ruang deteksi, timepoint). */
  children?: ReactNode;
}) {
  const { t } = useI18n();
  const range = form.captureMode === "time_range";
  const icon = (mode: "live" | "time_range") => <Icon name={mode === "live" ? "play" : "clock"} size={CONTROL_ICON} />;
  const modes = (className: string) =>
    (["live", "time_range"] as const).map((mode) => (
      <button
        key={mode}
        type="button"
        aria-pressed={form.captureMode === mode}
        onClick={() => onChange({ captureMode: mode })}
        className={className}
      >
        {icon(mode)}
        <span className="whitespace-normal text-left leading-5">{t(mode === "live" ? "wizard.capture.live" : "wizard.capture.range")}</span>
      </button>
    ));
  const check = conflict ? "failed" : dataCheck;

  const body = (
    <>
      <div className="flex flex-col gap-1">
        <h3 className={SUBTITLE}>{t("wizard.capture.title")}</h3>
        {tabbed && <p className={HINT}>{t(range ? "capture.rangeDesc" : "capture.liveDesc")}</p>}
      </div>
      <div className={GRID}>
        {!tabbed && (
          <div className="flex min-w-0 flex-col gap-2">
            <span id="capture-mode" className={LABEL}>{t("wizard.capture.mode")}</span>
            <div role="group" aria-labelledby="capture-mode" className={`${SEGMENT_GROUP} w-full`}>
              {modes(`${SEGMENT_BUTTON} min-w-0 flex-1 justify-center`)}
            </div>
          </div>
        )}
        <fieldset disabled={locked} className="contents">
          {range && (
            <div className="flex min-w-0 flex-col gap-2">
              <label id="startTimeWib-label" htmlFor="startTimeWib" className={LABEL}>
                {t("wizard.capture.start")}
                {REQUIRED}
              </label>
              <DateTimePicker
                id="startTimeWib"
                labelledBy="startTimeWib-label"
                value={form.startTimeWib}
                onChange={(startTimeWib) => onChange({ startTimeWib })}
              />
            </div>
          )}
          <label className={`flex min-w-0 flex-col gap-2 ${range ? "" : "md:col-span-2"}`} htmlFor="durationMinutes">
            <span className={LABEL}>
              {t("wizard.capture.duration")}
              {REQUIRED}
            </span>
            <input
              id="durationMinutes"
              type="number"
              min={1}
              max={120}
              inputMode="numeric"
              placeholder={t("wizard.measure.example", { value: "5" })}
              value={form.durationMinutes}
              onChange={(e) => onChange({ durationMinutes: e.target.value })}
              className={INPUT}
            />
          </label>
          {children}
          {range && (
            <div className="flex flex-col gap-2 md:col-span-2 md:flex-row md:items-stretch">
              <button type="button" onClick={onCheck} disabled={dataCheck === "checking"} className={`${BUTTON} shrink-0`}>
                <Icon name="search" size={CONTROL_ICON} />
                {t("wizard.capture.check")}
              </button>
              {check && (
                <p role="status" className={`m-0 flex min-w-0 flex-1 items-center gap-2 rounded-lg border px-3 py-2 text-sm leading-5 ${CHECK_TONE[check].tone}`}>
                  <span aria-hidden="true" className="shrink-0">
                    <Icon name={CHECK_TONE[check].icon} size={CONTROL_ICON} />
                  </span>
                  {conflict ?? t(`wizard.capture.${check}`)}
                </p>
              )}
            </div>
          )}
        </fieldset>
      </div>
      <p className={NOTE}>{t("wizard.capture.liveNote")}</p>
    </>
  );

  if (!tabbed) return <div className="flex flex-col gap-3">{body}</div>;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label={t("wizard.capture.mode")} className="flex justify-center gap-2 border-b border-[var(--bd)]">
        {modes(MODE_TAB)}
      </div>
      <div className={CARD}>{body}</div>
    </div>
  );
}
