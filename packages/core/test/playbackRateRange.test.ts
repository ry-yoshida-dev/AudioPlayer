import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { PlaybackRateRange } from "../src/index.js";

describe("PlaybackRateRange", () => {
  const range: PlaybackRateRange = PlaybackRateRange.STANDARD;

  it("snaps onto the step grid without floating-point residue", () => {
    assert.equal(range.snap(1.15), 1.15);
    assert.equal(range.snap(1.1500000000000001), 1.15);
    assert.equal(range.snap(1.07), 1.05);
    assert.equal(range.snap(1.08), 1.1);
    assert.equal(range.snap(1), 1);
  });

  it("clamps into the range", () => {
    assert.equal(range.snap(0.1), 0.25);
    assert.equal(range.snap(5), 2);
  });

  it("formats with the decimals of the step", () => {
    assert.equal(range.format(1), "1.00×");
    assert.equal(range.format(1.05), "1.05×");
    assert.equal(new PlaybackRateRange(0.5, 2, 0.1).format(1.5), "1.5×");
    assert.equal(new PlaybackRateRange(0.5, 2, 1e-7).format(1), "1.0000000×");
  });

  it("rejects invalid ranges", () => {
    assert.throws(() => new PlaybackRateRange(0, 2, 0.05), RangeError);
    assert.throws(() => new PlaybackRateRange(1, 1, 0.05), RangeError);
    assert.throws(() => new PlaybackRateRange(0.5, 2, Number.NaN), RangeError);
  });
});
