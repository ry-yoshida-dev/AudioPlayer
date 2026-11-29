import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ApiResponseError } from "./ApiResponseError.js";
import { parseTrackList } from "./TrackListParser.js";

describe("parseTrackList", () => {
  it("parses tracks in order", () => {
    assert.deepEqual(parseTrackList({ tracks: [{ id: "b.wav" }, { id: "a/c.flac", extra: 1 }] }), [{ id: "b.wav" }, { id: "a/c.flac" }]);
    assert.deepEqual(parseTrackList({ tracks: [] }), []);
  });

  it("rejects bodies of another shape", () => {
    for (const body of [null, [], { tracks: {} }, { tracks: [{}] }, { tracks: [{ id: 3 }] }, { tracks: [{ id: "" }] }]) {
      assert.throws(() => parseTrackList(body), ApiResponseError);
    }
  });
});
