import assert from "node:assert/strict";
import test from "node:test";
import * as detailView from "../../../../../src/features/batches/model/detail-view.ts";
import { createReactHarness, elements, findByType, stubComponent, textOf } from "../../../../helpers/react-harness.ts";

const times = (n: number, status: string) => Array.from({ length: n }, () => ({ status }));

function mountHeader(sampleGroups: object[], extra: Record<string, unknown> = {}) {
  const harness = createReactHarness();
  const { default: DetailHeader } = harness.load<{ default: (props: object) => unknown }>(
    "src/features/batches/components/detail/DetailHeader.tsx",
    {
      "next/link": stubComponent("Link"),
      "../../../../client/i18n/format": { formatLongDate: () => "1 Desember 2026" },
      "../../../../components/shell/dashboard/icons": { Icon: () => null },
      "../../../../components/shell/dashboard/PageHeader": stubComponent("PageHeader"),
      "../../../../components/ui/controls": { BUTTON_ACTION: "btn-action", CONTROL_ICON: 16, LINK_BACK: "link-back" },
      "../../model/detail-view.ts": detailView,
    },
  );
  let clicked = 0;
  const instance = harness.mount(() =>
    DetailHeader({
      batch: { batchId: "B-001", createdAt: "2026-12-01T00:00:00.000Z", sampleGroups },
      isAdmin: true,
      busy: false,
      onEndTesting: () => {
        clicked += 1;
      },
      ...extra,
    }),
  );
  const header = findByType(instance.current, "PageHeader")!;
  const action = header.props.action;
  const button = action ? elements(action).find((e) => e.type === "button") ?? null : null;
  return { button, clicked: () => clicked };
}

test("tombol Akhiri pengujian nonaktif bila SR dan SD sudah 100%", () => {
  const { button } = mountHeader([
    { storageCondition: "room_temp", endedAtUtc: null, sessions: times(9, "complete") },
    { storageCondition: "cold", endedAtUtc: null, sessions: times(7, "complete") },
  ]);
  assert.ok(button);
  assert.equal(button.props.disabled, true);
  assert.match(String(button.props.title), /sudah selesai/);
});

test("tombol Akhiri pengujian aktif bila salah satu grup belum 100%", () => {
  const { button } = mountHeader([
    { storageCondition: "room_temp", endedAtUtc: null, sessions: times(9, "complete") },
    { storageCondition: "cold", endedAtUtc: null, sessions: times(3, "complete") },
  ]);
  assert.ok(button);
  assert.equal(button.props.disabled, false);
  assert.equal(button.props.title, undefined);
  assert.match(textOf(button), /Akhiri pengujian/);
});

test("tombol Akhiri pengujian tidak tampil untuk non-ADMIN", () => {
  const { button } = mountHeader(
    [
      { storageCondition: "room_temp", endedAtUtc: null, sessions: times(2, "complete") },
      { storageCondition: "cold", endedAtUtc: null, sessions: times(2, "complete") },
    ],
    { isAdmin: false },
  );
  assert.equal(button, null);
});
