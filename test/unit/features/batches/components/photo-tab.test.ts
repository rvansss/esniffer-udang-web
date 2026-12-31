import assert from "node:assert/strict";
import test from "node:test";
import * as detailView from "../../../../../src/features/batches/model/detail-view.ts";
import * as wizardStyles from "../../../../../src/features/batches/components/wizard/styles.ts";
import * as dataset from "../../../../../src/shared/dataset/dataset.ts";
import { createReactHarness, elements, findByType, stubComponent } from "../../../../helpers/react-harness.ts";

function mountPhotoTab(photoCount = 30) {
  const harness = createReactHarness();
  const { default: PhotoTab } = harness.load<{ default: (props: object) => unknown }>(
    "src/features/batches/components/detail/PhotoTab.tsx",
    {
      "../../../../client/i18n/format": { formatNumber: (_locale: string, n: number) => String(n) },
      "../../../../components/shell/dashboard/icons": { Icon: () => null },
      "../../../../components/ui/controls": {
        BUTTON: "",
        BUTTON_ACTION: "",
        BUTTON_CURRENT: "",
        BUTTON_DANGER: "",
        CONTROL_ICON: 16,
        CONTROL_LABEL: "",
        COUNT_BADGE: "",
      },
      "../../../../components/ui/PhotoThumb": stubComponent("PhotoThumb"),
      "../../../../components/ui/SelectField": stubComponent("SelectField"),
      "../../../../components/ui/TablePager": stubComponent("TablePager"),
      "../../../../shared/dataset/dataset.ts": dataset,
      "../../model/detail-view.ts": detailView,
      "../BatchPhotoPicker": stubComponent("BatchPhotoPicker"),
      "../wizard/styles.ts": wizardStyles,
    },
  );
  const photosList = Array.from({ length: photoCount }, (_, i) => ({
    url: `uploads/p-${i + 1}.jpg`,
    caption: `foto-${i + 1}`,
    groupId: null,
    sessionId: null,
  }));
  const instance = harness.mount(() =>
    PhotoTab({
      batch: { batchId: "B-001", photos: photosList, sampleGroups: [] },
      isAdmin: false,
      busy: false,
      photos: {
        files: [],
        fileCaptions: [],
        queueKey: 0,
        setQueue: () => {},
        photoReadyCount: 0,
        handleUpload: async () => {},
        photoCategories: new Map(),
        setPhotoCategories: () => {},
        captionEdits: {},
        setCaptionEdits: () => {},
        savingCaption: null,
        handleSaveCaption: async () => {},
        setConfirmPhoto: () => {},
      },
    }),
  );

  const pageSizeSelect = () =>
    elements(instance.current).find(
      (e) => typeof e.type === "function" && e.type.name === "SelectField" && e.props.id === "photo-page-size",
    )!;
  const gridList = () => findByType(instance.current, "ul")!;
  const firstThumb = () => findByType(instance.current, "PhotoThumb")!;

  return { instance, pageSizeSelect, gridList, firstThumb };
}

test("opsi per halaman mulai 12 tanpa 8 dan grid otomatis berganti mengikuti pilihan", () => {
  const view = mountPhotoTab(30);
  const select = view.pageSizeSelect();
  assert.equal(select.props.value, "12");
  assert.deepEqual(select.props.options, [
    ["12", "12"],
    ["24", "24"],
    ["48", "48"],
    ["96", "96"],
  ]);
  assert.match(String(view.gridList().props.className), /xl:grid-cols-4/);
  assert.match(String(view.firstThumb().props.className), /h-40/);

  (select.props.onChange as (v: string) => void)("24");
  view.instance.render();
  assert.match(String(view.gridList().props.className), /xl:grid-cols-6/);
  assert.match(String(view.firstThumb().props.className), /h-32/);

  (view.pageSizeSelect().props.onChange as (v: string) => void)("48");
  view.instance.render();
  assert.match(String(view.gridList().props.className), /xl:grid-cols-8/);
  assert.match(String(view.firstThumb().props.className), /h-24/);

  (view.pageSizeSelect().props.onChange as (v: string) => void)("96");
  view.instance.render();
  assert.match(String(view.gridList().props.className), /xl:grid-cols-8/);
  assert.match(String(view.firstThumb().props.className), /h-20/);
});
