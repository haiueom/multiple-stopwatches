import { useEffect, useState } from "react";
import {
  elapsed,
  format,
  formatDiff,
  MAX_WATCHES,
  MIN_WATCHES,
  newWatch,
  type Watch,
} from "./timer";

export default function App() {
  const [watches, setWatches] = useState<Watch[]>(() => [newWatch(1)]);
  const [tenths, setTenths] = useState(true);
  const [now, setNow] = useState(() => Date.now());

  const running = watches.some((w) => w.running);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), tenths ? 50 : 100);
    return () => clearInterval(t);
  }, [running, tenths]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "SELECT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      )
        return;
      const n = Number(e.key);
      if (!Number.isInteger(n) || n < 1 || n > 9) return;
      const id = watches[n - 1]?.id;
      if (id) toggle(id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [watches]);

  const toggle = (id: string) =>
    patch(id, (w) =>
      w.running
        ? { ...w, running: false, accumulated: elapsed(w, Date.now()) }
        : { ...w, running: true, startedAt: Date.now() },
    );

  const patch = (id: string, fn: (w: Watch) => Watch) =>
    setWatches((ws) => ws.map((w) => (w.id === id ? fn(w) : w)));

  const start = (id: string) =>
    patch(id, (w) => (w.running ? w : { ...w, running: true, startedAt: Date.now() }));

  const stop = (id: string) =>
    patch(id, (w) =>
      w.running ? { ...w, running: false, accumulated: elapsed(w, Date.now()) } : w,
    );

  const reset = (id: string) =>
    patch(id, (w) => ({ ...w, running: false, startedAt: 0, accumulated: 0 }));

  const startAll = () => {
    const t = Date.now();
    setWatches((ws) => ws.map((w) => (w.running ? w : { ...w, running: true, startedAt: t })));
  };

  const stopAll = () => {
    const t = Date.now();
    setWatches((ws) =>
      ws.map((w) => (w.running ? { ...w, running: false, accumulated: elapsed(w, t) } : w)),
    );
  };

  const resetAll = () =>
    setWatches((ws) => ws.map((w) => ({ ...w, running: false, startedAt: 0, accumulated: 0 })));

  const nextLabel = (ws: Watch[]) => {
    const used = new Set(
      ws.map((w) => Number(w.label.match(/^Stopwatch (\d+)$/)?.[1])).filter(Number.isFinite),
    );
    let n = 1;
    while (used.has(n)) n++;
    return `Stopwatch ${n}`;
  };

  const add = () =>
    setWatches((ws) =>
      ws.length < MAX_WATCHES
        ? [...ws, { ...newWatch(0), label: nextLabel(ws), refId: ws[0]?.id ?? null }]
        : ws,
    );

  const removeAll = () => setWatches([newWatch(1)]);

  const removeWatch = (id: string) =>
    setWatches((ws) =>
      ws.length > MIN_WATCHES
        ? ws
            .filter((w) => w.id !== id)
            .map((w) => (w.refId === id ? { ...w, refId: null } : w))
        : ws,
    );

  return (
    <main>
      <header>
        <h1>Stopwatches</h1>
        <div className="toolbar">
          <button className="primary" onClick={startAll}>Start all</button>
          <button className="warn" onClick={stopAll}>Stop all</button>
          <button onClick={resetAll}>Reset all</button>
          <span className="sep" />
          <button onClick={add} disabled={watches.length >= MAX_WATCHES}>+ Add</button>
          <button onClick={removeAll} disabled={watches.length <= MIN_WATCHES}>Remove all</button>
          <span className="sep" />
          <label className="toggle">
            <input type="checkbox" checked={tenths} onChange={(e) => setTenths(e.target.checked)} />
            Tenths
          </label>
        </div>
      </header>

      <section className="grid">
        {watches.map((w) => {
          const ref = w.refId ? watches.find((x) => x.id === w.refId && x.id !== w.id) : undefined;
          const started = (x: Watch) => x.accumulated > 0 || x.running;
          const diff =
            ref && started(w) && started(ref) ? elapsed(w, now) - elapsed(ref, now) : null;
          return (
            <article key={w.id} className={w.running ? "card live" : "card"}>
              <div className="head">
                <span className="key">{watches.indexOf(w) + 1}</span>
                <input
                  className="label"
                  value={w.label}
                  onChange={(e) => patch(w.id, (x) => ({ ...x, label: e.target.value }))}
                  aria-label="Stopwatch label"
                />
                <button
                  className="icon"
                  onClick={() => removeWatch(w.id)}
                  disabled={watches.length <= MIN_WATCHES}
                  aria-label={`Remove ${w.label}`}
                  title="Remove"
                >
                  ×
                </button>
              </div>
              <div className="time">{format(elapsed(w, now), tenths)}</div>
              <div className={diff !== null && diff < 0 ? "diff neg" : "diff"}>
                {diff !== null
                  ? `${formatDiff(diff, tenths)} vs ${ref!.label}`
                  : "\u00a0"}
              </div>
              <div className="row">
                <button className="primary" onClick={() => start(w.id)} disabled={w.running}>
                  Start
                </button>
                <button className="warn" onClick={() => stop(w.id)} disabled={!w.running}>
                  Stop
                </button>
                <button onClick={() => reset(w.id)}>Reset</button>
              </div>
              <select
                value={w.refId ?? ""}
                onChange={(e) =>
                  patch(w.id, (x) => ({ ...x, refId: e.target.value || null }))
                }
                aria-label="Compare to"
              >
                <option value="">No comparison</option>
                {watches
                  .filter((x) => x.id !== w.id)
                  .map((x) => (
                    <option key={x.id} value={x.id}>
                      vs {x.label}
                    </option>
                  ))}
              </select>
            </article>
          );
        })}
      </section>

      <p className="hint">Keys 1–9: start/stop the matching stopwatch</p>
    </main>
  );
}
