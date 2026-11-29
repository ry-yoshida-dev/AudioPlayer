import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ClockFormatter } from "../src/index.js";

describe("ClockFormatter", () => {
  const formatter: ClockFormatter = new ClockFormatter();

  it("formats minutes and seconds", () => {
    assert.equal(formatter.format(0), "0:00");
    assert.equal(formatter.format(65.9), "1:05");
    assert.equal(formatter.format(3599), "59:59");
  });

  it("adds hours from one hour or when the reference reaches one hour", () => {
    assert.equal(formatter.format(3725), "1:02:05");
    assert.equal(formatter.format(65, 4000), "0:01:05");
  });

  it("shows invalid positions as zero", () => {
    assert.equal(formatter.format(-3), "0:00");
    assert.equal(formatter.format(Number.NaN), "0:00");
    assert.equal(formatter.format(Number.POSITIVE_INFINITY), "0:00");
  });
});
