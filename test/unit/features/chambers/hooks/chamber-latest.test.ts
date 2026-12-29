import assert from "node:assert/strict";
import test from "node:test";
import { createReactHarness } from "../../../../helpers/react-harness.ts";

type Result = {
  data: { devices: Array<{ connection: { state: string } }> } | null;
  requestState: string;
};

function body(state: string) {
  return {
    data: {
      chamber: { id: "c1", code: "CH-02", name: "Chamber 2" },
      devices: [{ device: { id: "d1" }, connection: { state }, reading: null }],
    },
  };
}

function setup() {
  const harness = createReactHarness();
  const requests: string[] = [];
  const apiFetch = async (input: string) => {
    requests.push(input);
    return Response.json(body("OFFLINE"));
  };
  // Timer tidak pernah berjalan: polling berikutnya hanya terjadi bila hook memanggilnya langsung.
  const globals = {
    setTimeout: () => 0,
    clearTimeout: () => {},
    document: { hidden: false, addEventListener() {}, removeEventListener() {} },
  };
  const { useChamberLatest } = harness.load<{
    useChamberLatest: (id: string, options: { paused: boolean }) => Result;
  }>(
    "src/features/chambers/hooks/useChamberLatest.ts",
    {
      "next/navigation": { useRouter: () => ({ push() {} }) },
      "../../auth/client/AuthProvider": { useAuth: () => ({ apiFetch }) },
    },
    globals,
  );
  let chamberId = "CH-02";
  let paused = false;
  const ui = harness.mount(() => useChamberLatest(chamberId, { paused }));
  return {
    ui,
    requests,
    setChamber(next: string) {
      chamberId = next;
      ui.render();
    },
    setPaused(next: boolean) {
      paused = next;
      ui.render();
    },
  };
}

test("SSE menjadi live tidak mengosongkan data chamber (chip koneksi tetap)", async () => {
  const s = setup();
  await s.ui.flush();
  assert.equal(s.ui.current.data?.devices[0].connection.state, "OFFLINE");
  assert.equal(s.requests.length, 1);

  s.setPaused(true);
  // Render yang sama dan sesudahnya: data lama tetap ada, tanpa muat ulang awal.
  assert.equal(s.ui.render().data?.devices[0].connection.state, "OFFLINE");
  assert.notEqual(s.ui.current.requestState, "loading");
  await s.ui.flush();
  assert.equal(s.requests.length, 1, "Jeda polling tidak memicu permintaan baru");
  assert.equal(s.ui.current.data?.devices[0].connection.state, "OFFLINE");
});

test("SSE mati lagi: polling cepat langsung dilanjutkan tanpa mengosongkan data", async () => {
  const s = setup();
  await s.ui.flush();
  s.setPaused(true);
  await s.ui.flush();

  s.setPaused(false);
  assert.equal(s.ui.render().data?.devices[0].connection.state, "OFFLINE");
  await s.ui.flush();
  assert.equal(s.requests.length, 2, "Satu permintaan segera setelah SSE mati");
  assert.equal(s.ui.current.data?.devices[0].connection.state, "OFFLINE");
});

test("pindah chamber langsung mengosongkan data chamber lama pada render pertama", async () => {
  const s = setup();
  await s.ui.flush();
  assert.equal(s.ui.current.data?.devices[0].connection.state, "OFFLINE");

  s.setChamber("CH-03");
  // Sebelum respons CH-03 tiba, data CH-02 tidak boleh tampil sesaat pun.
  assert.equal(s.ui.current.data, null);
  assert.equal(s.ui.current.requestState, "loading");
  await s.ui.flush();
  assert.equal(s.requests.at(-1), "/api/v1/chambers/CH-03/latest");
  assert.equal(s.ui.current.requestState, "success");
});
