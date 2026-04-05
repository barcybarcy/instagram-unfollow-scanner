import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";

import {
  detectOwnProfile,
  extractHandlesFromDialog,
  findDialogScroller,
  findOpenDialog,
  parseLegacyInstagramExport,
} from "../src";

const fixtureDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");

function readFixture(name: string, url: string) {
  const html = fs.readFileSync(path.join(fixtureDir, name), "utf8");
  return new JSDOM(html, { url }).window.document;
}

describe("instagram parser", () => {
  it("detects the current user profile only when own profile indicators exist", () => {
    const ownDoc = readFixture("own-profile.html", "https://www.instagram.com/barcy/");
    const otherDoc = readFixture("other-profile.html", "https://www.instagram.com/someone/");

    expect(detectOwnProfile(ownDoc)).toEqual({
      isOwnProfile: true,
      username: "barcy",
    });
    expect(detectOwnProfile(otherDoc)).toEqual({
      isOwnProfile: false,
      username: "someone",
      reason: "own-profile-indicator-missing",
    });
  });

  it("extracts unique account handles from an open dialog", () => {
    const document = readFixture("dialog.html", "https://www.instagram.com/barcy/");
    const dialog = findOpenDialog(document);

    expect(dialog).not.toBeNull();
    expect(findDialogScroller(dialog!)).not.toBeNull();
    expect(extractHandlesFromDialog(dialog!)).toEqual([
      {
        username: "alice",
        profileUrl: "https://www.instagram.com/alice/",
        profileId: "100",
      },
      {
        username: "buddy",
        profileUrl: "https://www.instagram.com/buddy/",
        profileId: undefined,
      },
    ]);
  });

  it("preserves the legacy Instagram export parser for regression tests", () => {
    expect(
      parseLegacyInstagramExport([
        {
          string_list_data: [
            {
              href: "https://www.instagram.com/alice/",
              value: "alice",
            },
          ],
        },
      ])
    ).toEqual([
      {
        username: "alice",
        profileUrl: "https://www.instagram.com/alice/",
      },
    ]);
  });
});
