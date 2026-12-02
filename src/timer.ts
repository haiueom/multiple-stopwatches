export const MIN_WATCHES = 1;
export const MAX_WATCHES = 10;

export type Watch = {
  id: string;
  label: string;
  running: boolean;
  startedAt: number;
  accumulated: number;
  refId: string | null;
};

export const newWatch = (n: number): Watch => ({
  id: crypto.randomUUID(),
  label: `Stopwatch ${n}`,
  running: false,
  startedAt: 0,
  accumulated: 0,
  refId: null,
});

export function elapsed(w: Watch, now: number): number {
  return w.accumulated + (w.running ? now - w.startedAt : 0);
}

function clock(ms: number, tenths: boolean): string {
  const total = Math.max(0, Math.floor(ms));
  const h = Math.floor(total / 3_600_000);
  const m = Math.floor(total / 60_000) % 60;
  const s = Math.floor(total / 1000) % 60;
  const t = Math.floor(total / 100) % 10;
  const mmss = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  const base = h > 0 ? `${h}:${mmss}` : mmss;
  return tenths ? `${base}.${t}` : base;
}

export function format(ms: number, tenths: boolean): string {
  return clock(ms, tenths);
}

export function formatDiff(ms: number, tenths: boolean): string {
  return (ms < 0 ? "-" : "+") + clock(Math.abs(ms), tenths);
}
