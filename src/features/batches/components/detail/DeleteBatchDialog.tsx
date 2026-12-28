"use client";

import { useId, useState } from "react";
import { errorText } from "../../../../client/i18n/error-text.ts";
import { useI18n } from "../../../../client/i18n/I18nProvider";
import { Icon } from "../../../../components/shell/dashboard/icons";
import { BUTTON, BUTTON_DANGER, CONTROL_ICON } from "../../../../components/ui/controls";
import ModalShell, { DIALOG_ACTIONS } from "../../../../components/ui/ModalShell";
import { SuccessBody } from "../../../../components/ui/SuccessModal";
import { INPUT, LABEL } from "../wizard/styles.ts";

/**
 * Selalu meminta kode kelompok diketik: server hanya mewajibkan `force` bila ada
 * data sensor tertaut, padahal tahap manual dan foto juga ikut hilang.
 */
export default function DeleteBatchDialog({
  batchId,
  stageCount,
  photoCount,
  apiFetch,
  onCancel,
  onDeleted,
}: {
  batchId: string;
  stageCount: number;
  photoCount: number;
  apiFetch: (input: string, init?: RequestInit) => Promise<Response>;
  onCancel: () => void;
  onDeleted: () => void;
}) {
  const { t, locale } = useI18n();
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const titleId = useId();
  const messageId = useId();
  const inputId = useId();
  const matches = typed === batchId;

  const remove = async () => {
    if (!matches || phase !== "idle") return;
    setPhase("busy");
    setError(null);
    const id = encodeURIComponent(batchId);
    // Galat jaringan ("Failed to fetch") tidak diteruskan: hanya pesan server.
    let message = "Gagal menghapus kelompok.";
    try {
      const res = await apiFetch(`/api/v1/batches/${id}?force=true&confirm=${id}`, { method: "DELETE" });
      if (res.ok) return setPhase("done");
      const body = await res.json().catch(() => ({}));
      message = body.error?.message || message;
    } catch {
      // Pesan bawaan di atas dipakai.
    }
    setError(message);
    setPhase("idle");
  };

  return (
    <ModalShell
      labelledBy={titleId}
      describedBy={messageId}
      onClose={() => (phase === "done" ? onDeleted() : phase === "idle" && onCancel())}
    >
      {phase === "done" ? (
        <SuccessBody
          titleId={titleId}
          messageId={messageId}
          message={t("detail.delete.done", { code: batchId })}
          onClose={onDeleted}
        />
      ) : (
        <form
          className="flex w-full flex-col items-center gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void remove();
          }}
        >
          <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--dangerbg)] text-[var(--danger)]">
            <Icon name="alert" size={24} />
          </span>
          <div className="flex flex-col gap-2">
            <h2 id={titleId} className="m-0 break-words text-base font-bold leading-6 md:text-lg md:leading-7">
              {t("detail.delete.title", { code: batchId })}
            </h2>
            <p id={messageId} className="m-0 text-sm leading-5 text-[var(--mu)]">
              {t("detail.delete.message", { stages: stageCount, photos: photoCount })}
            </p>
          </div>
          <div className="flex w-full flex-col gap-2 text-left">
            <label htmlFor={inputId} className={`${LABEL} break-words`}>
              {t("detail.delete.type", { code: batchId })}
            </label>
            <input
              id={inputId}
              type="text"
              placeholder={batchId}
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              disabled={phase === "busy"}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              className={INPUT}
            />
          </div>
          {error && (
            <p role="alert" className="m-0 text-sm font-semibold leading-5 text-[var(--danger)]">
              {errorText(locale, error)}
            </p>
          )}
          <div className={DIALOG_ACTIONS}>
            <button type="button" autoFocus disabled={phase === "busy"} onClick={onCancel} className={`${BUTTON} shrink-0`}>
              {t("detail.cancel")}
            </button>
            <button type="submit" disabled={!matches || phase === "busy"} className={`${BUTTON_DANGER} flex-1`}>
              <Icon name="trash" size={CONTROL_ICON} />
              {phase === "busy" ? t("confirm.busy") : t("detail.delete.confirm")}
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  );
}
