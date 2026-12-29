import assert from "node:assert/strict";
import test from "node:test";
import { createReactHarness } from "../../../../helpers/react-harness.ts";

// Stream SSE harus ditutup saat halaman disembunyikan/masuk bfcache (pagehide)
// dan disambung lagi saat dipulihkan dari bfcache (pageshow persisted). Tanpa
// itu Chrome menahan koneksi halaman lama dan kuota 6 koneksi/host habis.

type Listener = (event: { persisted?: boolean }) => void;

function fakeEnvironment() {
  const sources: FakeEventSource[] = [];
  class FakeEventSource {
    url: string;
    closed = false;
    onerror: (() => void) | null = null;
    listeners: Record<string, (e: unknown) => void> = {};
    constructor(url: string) {
      this.url = url;
      sources.push(this);
    }
    addEventListener(type: string, fn: (e: unknown) => void) {
      this.listeners[type] = fn;
    }
    close() {
      this.closed = true;
    }
  }
  const listeners = new Map<string, Set<Listener>>();
  const window = {
    addEventListener(type: string, fn: Listener) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(fn);
    },
    removeEventListener(type: string, fn: Listener) {
      listeners.get(type)?.delete(fn);
    },
  };
  const timers = new Set<number>();
  let nextTimer = 1;
  const pending = new Map<number, () => void>();
  const globals = {
    EventSource: FakeEventSource,
    window,
    setTimeout: (fn: () => void) => {
      const id = nextTimer++;
      timers.add(id);
      pending.set(id, fn);
      return id;
    },
    clearTimeout: (id: number) => {
      timers.delete(id);
      pending.delete(id);
    },
  };
  return {
    globals,
    sources,
    open: () => sources.filter((s) => !s.closed),
    pendingTimers: () => pending.size,
    listenerCount: () =>
      (listeners.get("pagehide")?.size ?? 0) + (listeners.get("pageshow")?.size ?? 0),
    fire(type: "pagehide" | "pageshow", persisted: boolean) {
      for (const fn of [...(listeners.get(type) ?? [])]) fn({ persisted });
    },
  };
}

const hooks = [
  {
    name: "useChamberStream",
    file: "src/features/chambers/hooks/useChamberStream.ts",
    modules: {},
    path: "/api/v1/chambers/CH-01/stream",
    arg: "CH-01",
  },
  {
    name: "useBatchCalibrationStream",
    file: "src/features/batches/hooks/useBatchCalibrationStream.ts",
    modules: {
      "../../../client/client-clock.ts": { applyServerTime: () => {} },
    },
    path: "/api/v1/batches/B-1/calibration/stream",
    arg: "B-1",
  },
] as const;

function setup(hook: (typeof hooks)[number]) {
  const env = fakeEnvironment();
  const harness = createReactHarness();
  const loaded = harness.load<Record<string, (arg: string) => { status: string }>>(
    hook.file,
    hook.modules,
    env.globals,
  );
  const ui = harness.mount(() => loaded[hook.name](hook.arg));
  return { env, ui };
}

for (const hook of hooks) {
  test(`${hook.name}: pagehide menutup EventSource dan membatalkan timer retry`, () => {
    const { env } = setup(hook);
    assert.equal(env.open().length, 1);
    assert.ok(env.sources[0].url.startsWith(hook.path));

    // Putus → timer retry terjadwal; pagehide harus membatalkannya juga.
    env.sources[0].onerror?.();
    assert.equal(env.pendingTimers(), 1);
    env.fire("pagehide", true);
    assert.equal(env.open().length, 0);
    assert.equal(env.pendingTimers(), 0);
  });

  test(`${hook.name}: pageshow persisted menyambung ulang`, () => {
    const { env, ui } = setup(hook);
    env.fire("pagehide", true);
    assert.equal(env.open().length, 0);

    env.fire("pageshow", true);
    assert.equal(env.open().length, 1);
    assert.equal(env.sources.length, 2);
    assert.ok(env.sources[1].url.startsWith(hook.path));
    assert.equal(ui.render().status, "connecting");
  });

  test(`${hook.name}: pageshow tidak persisted tidak membuka koneksi kedua`, () => {
    const { env } = setup(hook);
    env.fire("pageshow", false);
    assert.equal(env.sources.length, 1);
    assert.equal(env.open().length, 1);
  });

  test(`${hook.name}: unmount melepas listener pagehide/pageshow`, () => {
    const { env, ui } = setup(hook);
    assert.equal(env.listenerCount(), 2);
    ui.unmount();
    assert.equal(env.listenerCount(), 0);
    assert.equal(env.open().length, 0);
    env.fire("pageshow", true);
    assert.equal(env.sources.length, 1);
  });
}

test("useChamberStream: pindah chamber langsung mengosongkan tick lama dan mereset cursor", () => {
  const env = fakeEnvironment();
  const harness = createReactHarness();
  const { useChamberStream } = harness.load<{
    useChamberStream: (code: string) => { tick: { historySequence: string } | null; status: string };
  }>("src/features/chambers/hooks/useChamberStream.ts", {}, env.globals);

  let code = "CH-01";
  const ui = harness.mount(() => useChamberStream(code));
  env.sources[0].listeners.tick?.({
    data: JSON.stringify({ historySequence: "seq-ch1-99" }),
  });
  assert.equal(ui.render().tick?.historySequence, "seq-ch1-99");
  assert.equal(ui.current.status, "live");

  // Pindah ke CH-02: render pertama langsung mengosongkan tick CH-01 dan membuka
  // koneksi CH-02 tanpa membawa cursor milik CH-01.
  code = "CH-02";
  const switched = ui.render();
  assert.equal(switched.tick, null);
  assert.equal(switched.status, "connecting");
  assert.equal(env.sources[0].closed, true);
  assert.equal(env.sources.length, 2);
  assert.equal(env.sources[1].url, "/api/v1/chambers/CH-02/stream");
});
