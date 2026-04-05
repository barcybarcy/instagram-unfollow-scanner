import { describe, expect, it } from "vitest";

import { compareSnapshots, createSnapshot, exportComparisonCsv, trimSnapshots } from "../src";

describe("relationships", () => {
  it("compares snapshots case-insensitively", () => {
    const previous = createSnapshot(
      {
        username: "barcy",
        profileUrl: "https://www.instagram.com/barcy/",
      },
      [
        { username: "Alice", profileUrl: "https://www.instagram.com/alice/" },
        { username: "Buddy", profileUrl: "https://www.instagram.com/buddy/" },
      ],
      [{ username: "Alice", profileUrl: "https://www.instagram.com/alice/" }],
      "2026-04-01T00:00:00.000Z"
    );

    const current = createSnapshot(
      {
        username: "barcy",
        profileUrl: "https://www.instagram.com/barcy/",
      },
      [
        { username: "alice", profileUrl: "https://www.instagram.com/alice/" },
        { username: "Chris", profileUrl: "https://www.instagram.com/chris/" },
      ],
      [
        { username: "ALICE", profileUrl: "https://www.instagram.com/alice/" },
        { username: "Drew", profileUrl: "https://www.instagram.com/drew/" },
      ],
      "2026-04-05T00:00:00.000Z"
    );

    const result = compareSnapshots(current, previous);

    expect(result.notFollowingBack.map((item) => item.username)).toEqual(["Drew"]);
    expect(result.recentUnfollowers.map((item) => item.username)).toEqual(["Buddy"]);
    expect(result.newFollowers.map((item) => item.username)).toEqual(["Chris"]);
    expect(result.mutualFollowers.map((item) => item.username)).toEqual(["ALICE"]);
  });

  it("keeps only the most recent snapshots", () => {
    const snapshots = Array.from({ length: 12 }, (_, index) =>
      createSnapshot(
        {
          username: "barcy",
          profileUrl: "https://www.instagram.com/barcy/",
        },
        [],
        [],
        `2026-04-${String(index + 1).padStart(2, "0")}T00:00:00.000Z`
      )
    );

    const trimmed = trimSnapshots(snapshots, 10);

    expect(trimmed).toHaveLength(10);
    expect(trimmed[0]?.scannedAt).toBe("2026-04-03T00:00:00.000Z");
    expect(trimmed.at(-1)?.scannedAt).toBe("2026-04-12T00:00:00.000Z");
  });

  it("exports CSV rows for each category", () => {
    const snapshot = createSnapshot(
      {
        username: "barcy",
        profileUrl: "https://www.instagram.com/barcy/",
      },
      [{ username: "alice", profileUrl: "https://www.instagram.com/alice/" }],
      [{ username: "drew", profileUrl: "https://www.instagram.com/drew/" }],
      "2026-04-05T00:00:00.000Z"
    );

    const result = compareSnapshots(snapshot);
    const csv = exportComparisonCsv(result);

    expect(csv).toContain('"category","username","profileUrl","profileId"');
    expect(csv).toContain('"not-following-back","drew","https://www.instagram.com/drew/",""');
  });
});
