import { create } from "zustand";

import type {
  ExportCsvData,
  LatestResultData,
  RuntimeRequest,
  StoredAccountData,
} from "@wholeft/shared-types";

import { downloadTextFile } from "./download";
import { sendRuntimeMessage } from "./runtime";

export type ResultTabId =
  | "not-following-back"
  | "recent-unfollowers"
  | "new-followers"
  | "mutual-followers";

interface ExtensionStore {
  latest: LatestResultData | null;
  loading: boolean;
  busyAction: "scan" | "cancel" | "delete" | "export" | null;
  error: string | null;
  search: string;
  activeTab: ResultTabId;
  refresh: () => Promise<void>;
  startScan: () => Promise<void>;
  cancelScan: () => Promise<void>;
  deleteLocalData: () => Promise<void>;
  exportCsv: () => Promise<void>;
  openOptionsPage: () => Promise<void>;
  setSearch: (value: string) => void;
  setActiveTab: (tab: ResultTabId) => void;
}

async function runAction<T>(
  request: RuntimeRequest,
  onSuccess?: (result: T) => Promise<void> | void
) {
  const result = await sendRuntimeMessage<T>(request);
  await onSuccess?.(result);
}

export function getTabItems(accountData: StoredAccountData | null, activeTab: ResultTabId) {
  const result = accountData?.latestResult;
  if (!result) return [];

  switch (activeTab) {
    case "not-following-back":
      return result.notFollowingBack;
    case "recent-unfollowers":
      return result.recentUnfollowers;
    case "new-followers":
      return result.newFollowers;
    case "mutual-followers":
      return result.mutualFollowers;
    default:
      return [];
  }
}

export const useExtensionStore = create<ExtensionStore>((set, get) => ({
  latest: null,
  loading: false,
  busyAction: null,
  error: null,
  search: "",
  activeTab: "not-following-back",
  async refresh() {
    set({ loading: true });

    try {
      const latest = await sendRuntimeMessage<LatestResultData>({ type: "GET_LATEST_RESULT" });
      set({ latest, error: null, loading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "결과를 불러오지 못했습니다.",
        loading: false,
      });
    }
  },
  async startScan() {
    set({ busyAction: "scan", error: null });
    try {
      await runAction<void>({ type: "START_SCAN" });
      await get().refresh();
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "스캔을 시작하지 못했습니다." });
    } finally {
      set({ busyAction: null });
    }
  },
  async cancelScan() {
    set({ busyAction: "cancel", error: null });
    try {
      await runAction<void>({ type: "CANCEL_SCAN" });
      await get().refresh();
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "스캔을 취소하지 못했습니다." });
    } finally {
      set({ busyAction: null });
    }
  },
  async deleteLocalData() {
    const accountUsername = get().latest?.accountData?.account.username;
    set({ busyAction: "delete", error: null });
    try {
      await runAction<void>({
        type: "DELETE_LOCAL_DATA",
        accountUsername,
      });
      await get().refresh();
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "로컬 데이터를 삭제하지 못했습니다." });
    } finally {
      set({ busyAction: null });
    }
  },
  async exportCsv() {
    const accountUsername = get().latest?.accountData?.account.username;
    set({ busyAction: "export", error: null });
    try {
      await runAction<ExportCsvData>(
        {
          type: "EXPORT_CSV",
          accountUsername,
        },
        (result) => {
          downloadTextFile(result.filename, result.csv);
        }
      );
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "CSV를 내보내지 못했습니다." });
    } finally {
      set({ busyAction: null });
    }
  },
  async openOptionsPage() {
    await chrome.runtime.openOptionsPage();
  },
  setSearch(search) {
    set({ search });
  },
  setActiveTab(activeTab) {
    set({ activeTab });
  },
}));
