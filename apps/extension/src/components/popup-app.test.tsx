import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PopupApp } from "./popup-app";

const refresh = vi.fn();
const startScan = vi.fn();
const cancelScan = vi.fn();
const openOptionsPage = vi.fn();

vi.mock("../lib/use-extension-store", () => ({
  useExtensionStore: () => ({
    latest: {
      accountData: {
        account: {
          username: "barcy",
          profileUrl: "https://www.instagram.com/barcy/",
        },
        snapshots: [],
        latestResult: {
          currentScannedAt: "2026-04-05T12:00:00.000Z",
          notFollowingBack: [],
          recentUnfollowers: [],
          newFollowers: [],
          mutualFollowers: [],
          stats: {
            followers: 40,
            following: 55,
            mutualFollowers: 31,
            notFollowingBack: 24,
            recentUnfollowers: 3,
            newFollowers: 2,
          },
        },
      },
      activeScan: {
        scanId: "scan_1",
        startedAt: "2026-04-05T12:00:00.000Z",
        status: "complete",
        lastProgress: {
          phase: "complete",
          kind: "summary",
          scannedCount: 95,
          message: "스캔이 완료되었습니다.",
        },
      },
      telemetryOptIn: false,
      environment: {
        isInstagramTab: true,
        isOwnProfile: true,
        tabUrl: "https://www.instagram.com/barcy/",
        message: "스캔할 준비가 되었습니다.",
      },
    },
    loading: false,
    busyAction: null,
    error: null,
    search: "",
    activeTab: "not-following-back",
    refresh,
    startScan,
    cancelScan,
    deleteLocalData: vi.fn(),
    exportCsv: vi.fn(),
    openOptionsPage,
    setSearch: vi.fn(),
    setActiveTab: vi.fn(),
  }),
}));

describe("PopupApp", () => {
  it("renders summary stats from the latest scan", () => {
    render(<PopupApp />);

    expect(screen.getByText("Instagram scan control")).toBeTruthy();
    expect(screen.getByText("24")).toBeTruthy();
    expect(screen.getByText("3")).toBeTruthy();
    expect(screen.getByRole("button", { name: "지금 스캔" }).hasAttribute("disabled")).toBe(false);
  });
});
