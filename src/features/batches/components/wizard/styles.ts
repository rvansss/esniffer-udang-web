/** Kelas bersama form wizard (token v2, grid 8 pt). */
export const CARD = "flex flex-col gap-4 rounded-2xl border border-[var(--bd)] bg-[var(--nav)] p-4 md:p-6";
/** Kartu di kolom samping. */
export const PANEL = "flex flex-col gap-3 rounded-2xl border border-[var(--bd)] bg-[var(--nav)] p-4";
export const BOX = "flex flex-col gap-3 rounded-xl border border-[var(--bd)] p-4";
export const TITLE = "m-0 text-xl font-bold leading-7 text-[var(--tx)]";
export const SUBTITLE = "m-0 text-base font-bold leading-6 text-[var(--tx)]";
export const LABEL = "text-sm font-semibold leading-5 text-[var(--tx)]";
export const HINT = "m-0 text-sm leading-5 text-[var(--mu)]";
export const ERROR = "m-0 text-sm leading-5 text-[var(--danger)]";
export const WARNING = "m-0 text-sm leading-5 text-[var(--wtx)]";
// Pakai atribut [readonly], bukan :read-only: menurut CSS semua <select> cocok :read-only.
export const INPUT =
  "box-border h-10 w-full min-w-0 rounded-lg border border-[var(--ctl)] bg-[var(--inp)] px-3 text-sm leading-5 text-[var(--tx)] placeholder:text-[var(--mu)] [&[readonly]]:bg-[var(--st)] [&:is(select):enabled]:cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-[var(--danger)]";
export const NOTE = "m-0 rounded-lg border border-[var(--bd)] bg-[var(--st)] p-3 text-sm leading-5 text-[var(--mu)]";
export const GRID = "grid gap-4 md:grid-cols-2";
