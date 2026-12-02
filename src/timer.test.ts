import assert from "node:assert/strict";
import { elapsed, format, formatDiff, type Watch } from "./timer.ts";

const w = (over: Partial<Watch> = {}): Watch => ({
  id: "a",
  label: "A",
  running: false,
  startedAt: 0,
  accumulated: 0,
  refId: null,
  ...over,
});

assert.equal(elapsed(w({ running: true, startedAt: 1000 }), 3500), 2500);
assert.equal(elapsed(w({ running: false, accumulated: 2500 }), 9999), 2500);
assert.equal(elapsed(w({ running: true, startedAt: 1000, accumulated: 500 }), 1500), 1000);

assert.equal(format(0, true), "00:00.0");
assert.equal(format(0, false), "00:00");
assert.equal(format(61_234, true), "01:01.2");
assert.equal(format(61_234, false), "01:01");
assert.equal(format(3_723_400, true), "1:02:03.4");
assert.equal(format(-50, true), "00:00.0");

assert.equal(formatDiff(1234, true), "+00:01.2");
assert.equal(formatDiff(-1234, true), "-00:01.2");
assert.equal(formatDiff(0, false), "+00:00");

console.log("timer ok");
