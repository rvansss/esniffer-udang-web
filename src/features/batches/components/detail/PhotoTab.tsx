"use client";

import { useRef, useState } from "react";
import { formatNumber } from "../../../../client/i18n/format";
import { useI18n } from "../../../../client/i18n/I18nProvider";
import { Icon } from "../../../../components/shell/dashboard/icons";
import {
  BUTTON,
  BUTTON_ACTION,
  BUTTON_CURRENT,
  BUTTON_DANGER,
  CONTROL_ICON,
  CONTROL_LABEL,
  COUNT_BADGE,
} from "../../../../components/ui/controls";
import PhotoThumb from "../../../../components/ui/PhotoThumb";
import SelectField from "../../../../components/ui/SelectField";
import TablePager from "../../../../components/ui/TablePager";
import {
  MAX_PHOTO_CAPTION_LENGTH,
  hasStorageSuffix,
  PHOTO_WARN_BYTES,
  formatPhotoSize,
  isPhotoOversize,
} from "../../../../shared/dataset/dataset.ts";
import type { useBatchPhotos } from "../../hooks/useBatchPhotos.ts";
import {
  PHOTO_CATEGORIES,
  DEFAULT_PHOTO_PAGE_SIZE,
  PHOTO_PAGE_SIZES,
  photoCategory,
  photoGridConfig,
  photoGroup,
  type PhotoCategory,
  type PhotoGridDensity,
} from "../../model/detail-view.ts";
import type { BatchDetail } from "../../model/view-types.ts";
import BatchPhotoPicker from "../BatchPhotoPicker";
import { CARD, ERROR, HINT, INPUT, LABEL, WARNING } from "../wizard/styles.ts";

const CATEGORY_KEY = {
  journey: "detail.photos.category.journey",
  room: "wizard.stage.roomTest",
  cold: "wizard.stage.coldTest",
} as const;

const FORMAT = "kegiatan-udang<no>-tahap<no>-sr/sd";
const EXAMPLE = "suhu-udang1-tahap1-sr";
const JOURNEY_EXAMPLE = "foto-keberangkatan";

const GRID_STYLE: Record<PhotoGridDensity, { list: string; thumb: string }> = {
  comfortable: { list: "grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4", thumb: "h-40 w-full" },
  balanced: { list: "grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-6", thumb: "h-32 w-full" },
  compact: { list: "grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-8", thumb: "h-24 w-full" },
  dense: { list: "grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-8", thumb: "h-20 w-full" },
};

interface Props {
  batch: BatchDetail;
  isAdmin: boolean;
  busy: boolean;
  photos: Pick<
    ReturnType<typeof useBatchPhotos>,
    | "files"
    | "fileCaptions"
    | "queueKey"
    | "setQueue"
    | "photoReadyCount"
    | "handleUpload"
    | "photoCategories"
    | "setPhotoCategories"
    | "captionEdits"
    | "setCaptionEdits"
    | "savingCaption"
    | "handleSaveCaption"
    | "setConfirmPhoto"
  >;
}

export default function PhotoTab({ batch, isAdmin, busy, photos }: Props) {
  const {
    files,
    fileCaptions,
    queueKey,
    setQueue,
    photoReadyCount,
    handleUpload,
    photoCategories,
    setPhotoCategories,
    captionEdits,
    setCaptionEdits,
    savingCaption,
    handleSaveCaption,
    setConfirmPhoto,
  } = photos;
  const { t, locale } = useI18n();
  const [filter, setFilter] = useState<PhotoCategory | null>(null);
  const [page, setPage] = useState(1);
  const fileInput = useRef<HTMLInputElement>(null);
  const [pageSize, setPageSize] = useState<number>(DEFAULT_PHOTO_PAGE_SIZE);

  // Nomor foto mengikuti daftar penuh agar tidak berubah saat disaring.
  const numbered = batch.photos.map((photo, i) => ({
    photo,
    n: i + 1,
    category: photoCategory(photo, batch.sampleGroups),
  }));
  const matched = filter ? numbered.filter((item) => item.category === filter) : numbered;
  const filters = [null, ...PHOTO_CATEGORIES].map((category) => {
    const count = category ? numbered.filter((item) => item.category === category).length : numbered.length;
    return {
      category,
      value: category ?? "all",
      label: t(category ? CATEGORY_KEY[category] : "detail.photos.all"),
      count: formatNumber(locale, count, 0),
    };
  });
  // Menghapus foto terakhir di satu halaman tidak boleh meninggalkan halaman kosong.
  const current = Math.min(page, Math.max(1, Math.ceil(matched.length / pageSize)));
  const shown = matched.slice((current - 1) * pageSize, current * pageSize);
  const grid = GRID_STYLE[photoGridConfig(pageSize).density];
  const choose = (next: PhotoCategory | null) => {
    setFilter(next);
    setPage(1);
  };
  const groupOf = (value: PhotoCategory) =>
    batch.sampleGroups.find((g) => g.storageCondition === (value === "cold" ? "cold" : "room_temp"));
  // Kategori pengujian hanya ditawarkan bila grup suhunya ada.
  const targets = PHOTO_CATEGORIES.filter((value) => value === "journey" || groupOf(value));
  // Foto perjalanan berakhiran -sr/-sd akan terbaca sebagai foto pengujian.
  const clashes = (file: File, i: number) =>
    photoCategories.get(file) === "journey" && hasStorageSuffix(fileCaptions[i] ?? "");
  const blocked = files.some(
    (file, i) => (fileCaptions[i] ?? "").trim() !== "" && (!photoCategories.has(file) || clashes(file, i)),
  );
  const uncategorized = files.filter((file) => !photoCategories.has(file)).length;
  // "Siap" berarti keterangan terisi dan kategori sudah dipilih.
  const ready = files.filter(
    (file, i) => (fileCaptions[i] ?? "").trim() !== "" && photoCategories.has(file),
  ).length;
  const upload = () =>
    void handleUpload((file) => {
      const value = photoCategories.get(file);
      return value && value !== "journey" ? groupOf(value)?.groupId : undefined;
    });

  return (
    <section aria-labelledby="detail-photos-title" className={CARD}>
      <h2 id="detail-photos-title" className="sr-only">{t("detail.tabs.photos")}</h2>
      <div className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-center md:justify-between">
        {/* Ponsel: satu pilihan. Mulai 768 px: semua saringan tampil sebagai tombol. */}
        <div className="md:hidden">
          <SelectField
            id="photo-filter"
            ariaLabel={t("detail.photos.filterLabel")}
            value={filter ?? "all"}
            options={filters.map((f) => [f.value, f.label, f.count] as const)}
            onChange={(value) => choose(filters.find((f) => f.value === value)?.category ?? null)}
          />
        </div>
        <div role="group" aria-label={t("detail.photos.filterLabel")} className="hidden flex-wrap gap-2 md:flex">
          {filters.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={filter === f.category}
              onClick={() => choose(f.category)}
              className={`group ${filter === f.category ? BUTTON_CURRENT : BUTTON}`}
            >
              {f.label}{" "}
              <span className={COUNT_BADGE}>{f.count}</span>
            </button>
          ))}
        </div>
        {(isAdmin || matched.length > 0) && (
          <div className="flex flex-col gap-2 md:ml-auto md:flex-row md:flex-wrap md:items-center md:justify-end md:gap-4">
            {/* Format bertahap sr/sd hanya berlaku untuk foto pengujian. */}
            {isAdmin && (filter === "room" || filter === "cold") && (
              <p className={`min-w-0 break-words ${HINT}`}>
                {t("detail.guide.format")} <strong className="text-[var(--tx)]">{FORMAT}</strong>
              </p>
            )}
            <div className="flex items-end gap-2 md:items-center md:gap-4">
              {matched.length > 0 && (
                <div className="flex w-32 shrink-0 flex-col gap-2 md:w-auto md:flex-row md:items-center">
                  <span id="photo-page-size-label" className={CONTROL_LABEL}>{t("detail.photos.perPage")}</span>
                  <div className="md:w-24">
                    <SelectField
                      id="photo-page-size"
                      labelledBy="photo-page-size-label"
                      value={String(pageSize)}
                      options={PHOTO_PAGE_SIZES.map((size) => [String(size), String(size)] as const)}
                      onChange={(value) => {
                        setPageSize(Number(value));
                        setPage(1);
                      }}
                    />
                  </div>
                </div>
              )}
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  disabled={busy}
                  className={`${BUTTON} min-w-0 flex-1 md:flex-none`}
                >
                  <Icon name="plus" size={CONTROL_ICON} />
                  {t("detail.photos.add")}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {isAdmin && files.length > 0 && (
        <p role="status" className={HINT}>
          {t("detail.photos.listed", { count: files.length, ready })}
          {files.length > photoReadyCount
            ? ` · ${t("detail.photos.waiting", { count: files.length - photoReadyCount })}`
            : ""}
          {/* Tombol Unggah menunggu kategori, jadi sebutkan alasannya. */}
          {uncategorized > 0 ? ` · ${t("detail.photos.uncategorized", { count: uncategorized })}` : ""}
        </p>
      )}

      {/* Pemilih berkas dibuka oleh tombol "Tambah foto"; di sini hanya hasil pilihannya. */}
      {isAdmin && (
        <BatchPhotoPicker
          key={queueKey}
          prefix="batch"
          title={t("detail.photos.newTitle")}
          hint={t("wizard.photo.format")}
          initialFiles={files}
          initialCaptions={fileCaptions}
          captionPlaceholder={(i) => {
            const value = files[i] && photoCategories.get(files[i]);
            if (!value) return "";
            if (value === "journey") return JOURNEY_EXAMPLE;
            return value === "cold" ? EXAMPLE.replace(/sr$/, "sd") : EXAMPLE;
          }}
          inputRef={fileInput}
          onChange={setQueue}
          renderExtra={(i) => {
            const file = files[i];
            if (!file) return null;
            const value = photoCategories.get(file);
            const labelId = `photo-category-label-${i}`;
            return (
              <div className="flex min-w-0 flex-col gap-2">
                <span id={labelId} className={LABEL}>{t("detail.photos.categoryLabel")}</span>
                <SelectField
                  id={`photo-category-${i}`}
                  labelledBy={labelId}
                  value={value ?? ""}
                  options={[
                    ...(value ? [] : [["", t("detail.photos.categoryPick")] as const]),
                    ...targets.map((target) => [target, t(CATEGORY_KEY[target])] as const),
                  ]}
                  onChange={(next) => {
                    const target = targets.find((item) => item === next);
                    if (target) setPhotoCategories((prev) => new Map(prev).set(file, target));
                  }}
                  invalid={clashes(file, i)}
                />
                {clashes(file, i) && <p role="alert" className={ERROR}>{t("detail.photos.journeySuffix")}</p>}
                {isPhotoOversize(file.size) && (
                  <p className={WARNING}>{t("detail.photos.large", { size: formatPhotoSize(PHOTO_WARN_BYTES) })}</p>
                )}
              </div>
            );
          }}
        />
      )}
      {isAdmin && files.length > 0 && (
        <div className="border-b border-[var(--bd)] pb-4">
          <button
            type="button"
            onClick={upload}
            disabled={busy || photoReadyCount === 0 || blocked}
            className={`${BUTTON_ACTION} w-full md:w-auto`}
          >
            <Icon name="upload" size={CONTROL_ICON} />
            {t("detail.photos.upload")}
            {photoReadyCount > 0 ? ` (${photoReadyCount})` : ""}
          </button>
        </div>
      )}

      {matched.length === 0 ? (
        <div role="status" className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-[var(--bd)] p-4 text-center">
          <p className={HINT}>{t(filter ? "detail.photos.emptyFilter" : "detail.photos.empty")}</p>
          {filter && (
            <button type="button" onClick={() => choose(null)} className={BUTTON}>
              {t("detail.photos.showAll")}
            </button>
          )}
        </div>
      ) : (
        <>
          <ul className={`m-0 grid list-none p-0 ${grid.list}`}>
            {shown.map(({ photo, n, category }) => {
              const group = photoGroup(photo, batch.sampleGroups);
              const draft = captionEdits[photo.url];
              const journeyClash =
                draft !== undefined &&
                photoCategory(photo, batch.sampleGroups) === "journey" &&
                hasStorageSuffix(draft);
              const inputId = `photo-caption-${n}`;
              const deleteLabel = photo.caption
                ? t("detail.photos.deleteLabel", { caption: photo.caption })
                : t("detail.photos.delete", { n });
              return (
                <li key={photo.url} className="flex min-w-0 flex-col gap-2">
                  <div className="relative">
                    <PhotoThumb
                      src={`/${photo.url}`}
                      alt={photo.caption || t("detail.photos.alt", { n })}
                      className={grid.thumb}
                    />
                    {category !== "journey" && (
                      <span
                        title={group ? t("detail.photos.group", { code: group.groupId }) : t(CATEGORY_KEY[category])}
                        className="absolute left-2 top-2 rounded-lg border border-[var(--bd)] bg-[var(--nav)] px-2 text-sm font-semibold leading-5 text-[var(--tx)]"
                      >
                        {category === "cold" ? "SD" : "SR"}
                      </span>
                    )}
                  </div>
                  {isAdmin ? (
                    <>
                      <label htmlFor={inputId} className={LABEL}>{t("wizard.photo.caption")}</label>
                      <div className="flex min-w-0 items-center gap-2">
                        <input
                          id={inputId}
                          type="text"
                          maxLength={MAX_PHOTO_CAPTION_LENGTH}
                          autoComplete="off"
                          aria-required="true"
                          aria-label={t("detail.photos.captionOf", { n })}
                          value={draft ?? photo.caption}
                          placeholder={EXAMPLE}
                          onChange={(e) => setCaptionEdits((prev) => ({ ...prev, [photo.url]: e.target.value }))}
                          aria-invalid={journeyClash}
                          className={INPUT}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmPhoto({
                              photoUrl: photo.url,
                              // Foto lama bisa belum bercaption: sebut nomornya.
                              message: photo.caption
                                ? t("detail.photos.deleteNamed", { caption: photo.caption })
                                : t("detail.photos.deleteMessage", { n }),
                            })
                          }
                          disabled={busy}
                          aria-label={deleteLabel}
                          title={deleteLabel}
                          className={`${BUTTON_DANGER} w-10 px-0`}
                        >
                          <Icon name="trash" size={CONTROL_ICON} />
                        </button>
                      </div>
                      {journeyClash && <p role="alert" className={ERROR}>{t("detail.photos.journeySuffix")}</p>}
                      {draft !== undefined && draft !== photo.caption && (
                        <button
                          type="button"
                          onClick={() => void handleSaveCaption(photo.url)}
                          disabled={busy || savingCaption === photo.url || journeyClash}
                          className={`${BUTTON} w-full`}
                        >
                          <Icon name="check" size={CONTROL_ICON} />
                          {t(savingCaption === photo.url ? "detail.photos.saving" : "detail.photos.save")}
                        </button>
                      )}
                    </>
                  ) : (
                    photo.caption !== "" && <p className="m-0 break-words text-xs leading-4 text-[var(--mu)]">{photo.caption}</p>
                  )}
                </li>
              );
            })}
          </ul>
          <TablePager
            page={current}
            pageSize={pageSize}
            total={matched.length}
            shown={shown.length}
            onPage={setPage}
            summaryKey="detail.photos.showing"
          />
        </>
      )}
    </section>
  );
}
