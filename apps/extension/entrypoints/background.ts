import {
  compareSnapshots,
  createCsvFilename,
  createSnapshot,
  exportComparisonCsv,
  normalizeUsername,
  trimSnapshots,
} from "@wholeft/core";
import type {
  AccountHandle,
  ActiveScanState,
  ActiveTabEnvironment,
  LatestResultData,
  RuntimeRequest,
  RuntimeResponse,
  ScanProgress,
  ScanResultPayload,
  StoredAccountData,
} from "@wholeft/shared-types";
import { defineBackground } from "wxt/utils/define-background";

import {
  createDefaultEnvironment,
  findAccountByUsername,
  getAccountStorageKey,
  getLatestAccountData,
  readStorage,
  writeStorage,
} from "../src/lib/storage";

const INSTAGRAM_HOSTS = new Set(["instagram.com", "www.instagram.com"]);

export default defineBackground(() => {
  chrome.runtime.onInstalled.addListener(async () => {
    const state = await readStorage();
    await writeStorage(state);
  });

  chrome.runtime.onMessage.addListener((message: RuntimeRequest, _sender, sendResponse) => {
    void handleMessage(message).then(sendResponse);
    return true;
  });
});

async function handleMessage(message: RuntimeRequest): Promise<RuntimeResponse> {
  switch (message.type) {
    case "START_SCAN":
      return startScan();
    case "CANCEL_SCAN":
      return cancelScan();
    case "GET_LATEST_RESULT":
      return { ok: true, data: await getLatestResult() };
    case "DELETE_LOCAL_DATA":
      await deleteLocalData(message.accountUsername);
      return { ok: true };
    case "EXPORT_CSV":
      return { ok: true, data: await exportCsv(message.accountUsername) };
    case "SCAN_PROGRESS":
      await handleScanProgress(message.scanId, message.progress, message.accountUsername);
      return { ok: true };
    case "SCAN_COMPLETE":
      await handleScanComplete(message.scanId, message.payload);
      return { ok: true };
    case "SCAN_ERROR":
      await handleScanError(message.scanId, message.error, message.accountUsername);
      return { ok: true };
    default:
      return { ok: false, error: "Unsupported message type" };
  }
}

async function startScan(): Promise<RuntimeResponse> {
  const state = await readStorage();
  if (state.activeScan?.status === "running") {
    return { ok: false, error: "이미 진행 중인 스캔이 있습니다." };
  }

  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab?.id || !tab.url) {
    return { ok: false, error: "활성 탭을 찾지 못했습니다." };
  }

  const url = new URL(tab.url);
  if (!INSTAGRAM_HOSTS.has(url.hostname)) {
    return { ok: false, error: "instagram.com 탭에서만 스캔할 수 있습니다." };
  }

  const environment = await getActiveTabEnvironment(tab.id, tab.url);
  if (!environment.isOwnProfile) {
    return { ok: false, error: environment.message };
  }

  const scanId = crypto.randomUUID();
  const activeScan: ActiveScanState = {
    scanId,
    startedAt: new Date().toISOString(),
    status: "running",
    accountUsername: environment.tabUrl?.split("/").filter(Boolean).at(-1),
    lastProgress: {
      phase: "checking-session",
      kind: "summary",
      scannedCount: 0,
      message: "Instagram 탭 확인 중",
    },
  };

  state.activeScan = activeScan;
  state.control = { scanId, cancelRequested: false };
  await writeStorage(state);

  void runCollector(tab.id, scanId);

  return { ok: true, data: { scanId } };
}

async function runCollector(tabId: number, scanId: string) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      func: collectInstagramRelationships,
      args: [scanId],
    });
  } catch (error) {
    const state = await readStorage();
    if (state.activeScan?.scanId === scanId && state.activeScan.status === "running") {
      await handleScanError(
        scanId,
        error instanceof Error ? error.message : "Instagram 페이지 스캔을 시작하지 못했습니다."
      );
    }
  }
}

async function cancelScan(): Promise<RuntimeResponse> {
  const state = await readStorage();
  if (!state.activeScan || state.activeScan.status !== "running") {
    return { ok: false, error: "취소할 진행 중 스캔이 없습니다." };
  }

  state.control = {
    scanId: state.activeScan.scanId,
    cancelRequested: true,
  };
  state.activeScan = {
    ...state.activeScan,
    lastProgress: {
      phase: state.activeScan.lastProgress?.phase ?? "checking-session",
      kind: state.activeScan.lastProgress?.kind ?? "summary",
      scannedCount: state.activeScan.lastProgress?.scannedCount ?? 0,
      message: "취소 요청을 전달했습니다.",
    },
  };
  await writeStorage(state);

  return { ok: true };
}

async function getLatestResult(): Promise<LatestResultData> {
  const state = await readStorage();
  const latestAccountData = getLatestAccountData(state);
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  const environment = tab?.id && tab.url ? await getActiveTabEnvironment(tab.id, tab.url) : createDefaultEnvironment("활성 탭 없음");

  return {
    accountData: latestAccountData,
    activeScan: state.activeScan,
    telemetryOptIn: state.telemetryOptIn,
    environment,
  };
}

async function deleteLocalData(accountUsername?: string) {
  const state = await readStorage();

  if (!accountUsername) {
    state.accounts = {};
    state.activeScan = null;
    state.control = { cancelRequested: false };
    await writeStorage(state);
    return;
  }

  const entry = findAccountByUsername(state, accountUsername);
  if (!entry) return;

  delete state.accounts[entry[0]];
  if (state.activeScan?.accountUsername && normalizeUsername(state.activeScan.accountUsername) === normalizeUsername(accountUsername)) {
    state.activeScan = null;
  }
  await writeStorage(state);
}

async function exportCsv(accountUsername?: string) {
  const state = await readStorage();
  const entry = findAccountByUsername(state, accountUsername);

  if (!entry || !entry[1].latestResult) {
    throw new Error("내보낼 결과가 없습니다.");
  }

  return {
    filename: createCsvFilename(entry[1].account, entry[1].latestResult.currentScannedAt),
    csv: exportComparisonCsv(entry[1].latestResult),
  };
}

async function handleScanProgress(
  scanId: string,
  progress: ScanProgress,
  accountUsername?: string
) {
  const state = await readStorage();
  if (state.activeScan?.scanId !== scanId) return;

  state.activeScan = {
    ...state.activeScan,
    accountUsername: accountUsername ?? state.activeScan.accountUsername,
    lastProgress: progress,
    status: "running",
  };

  await writeStorage(state);
}

async function handleScanComplete(scanId: string, payload: ScanResultPayload) {
  const state = await readStorage();
  if (state.control.scanId !== scanId) return;

  const accountKey = getAccountStorageKey(payload.account.username, payload.account.profileId);
  const current = createSnapshot(payload.account, payload.followers, payload.following);
  const existing = state.accounts[accountKey];
  const previous = existing?.snapshots.filter((snapshot) => snapshot.status === "complete").at(-1);
  const result = compareSnapshots(current, previous);

  const completedScan: ActiveScanState = {
    scanId,
    startedAt: state.activeScan?.startedAt ?? current.scannedAt,
    accountUsername: payload.account.username,
    status: "complete",
    lastProgress: {
      phase: "complete",
      kind: "summary",
      scannedCount: current.followers.length + current.following.length,
      message: "스캔이 완료되었습니다.",
    },
  };

  state.accounts[accountKey] = {
    account: payload.account,
    snapshots: trimSnapshots([...(existing?.snapshots ?? []), current]),
    latestResult: result,
    latestScan: completedScan,
  };
  state.activeScan = completedScan;
  state.control = { scanId, cancelRequested: false };

  await writeStorage(state);
}

async function handleScanError(scanId: string, error: string, accountUsername?: string) {
  const state = await readStorage();
  if (state.control.scanId !== scanId && state.activeScan?.scanId !== scanId) return;

  const isCancelled = error === "__WHOLEFT_CANCELLED__";
  const message = isCancelled ? "스캔이 취소되었습니다." : error;

  const failedScan: ActiveScanState = {
    scanId,
    startedAt: state.activeScan?.startedAt ?? new Date().toISOString(),
    accountUsername: accountUsername ?? state.activeScan?.accountUsername,
    status: isCancelled ? "cancelled" : "error",
    lastProgress: {
      phase: "error",
      kind: "summary",
      scannedCount: state.activeScan?.lastProgress?.scannedCount ?? 0,
      message,
    },
    error: message,
  };

  const relatedAccount = accountUsername ? findStoredAccountEntry(state, accountUsername) : null;
  if (relatedAccount) {
    relatedAccount[1].latestScan = failedScan;
  }

  state.activeScan = failedScan;
  state.control = { scanId, cancelRequested: false };
  await writeStorage(state);
}

function findStoredAccountEntry(
  state: Awaited<ReturnType<typeof readStorage>>,
  accountUsername: string
): [string, StoredAccountData] | null {
  return (
    Object.entries(state.accounts).find(([, value]) => normalizeUsername(value.account.username) === normalizeUsername(accountUsername)) ??
    null
  );
}

async function getActiveTabEnvironment(tabId: number, tabUrl: string): Promise<ActiveTabEnvironment> {
  try {
    const url = new URL(tabUrl);
    if (!INSTAGRAM_HOSTS.has(url.hostname)) {
      return createDefaultEnvironment("instagram.com 탭이 아닙니다.");
    }

    const [injected] = await chrome.scripting.executeScript({
      target: { tabId },
      func: inspectInstagramEnvironment,
    });

    return (injected.result as ActiveTabEnvironment | undefined) ?? createDefaultEnvironment("Instagram 페이지를 확인하지 못했습니다.");
  } catch {
    return createDefaultEnvironment("현재 탭에 접근할 수 없습니다. popup을 연 상태에서 다시 시도하세요.");
  }
}

function inspectInstagramEnvironment(): ActiveTabEnvironment {
  const hostname = window.location.hostname;
  if (hostname !== "instagram.com" && hostname !== "www.instagram.com") {
    return {
      isInstagramTab: false,
      isOwnProfile: false,
      tabUrl: window.location.href,
      message: "instagram.com 탭이 아닙니다.",
    };
  }

  if (document.querySelector('input[name="username"], input[name="password"]')) {
    return {
      isInstagramTab: true,
      isOwnProfile: false,
      tabUrl: window.location.href,
      message: "Instagram 웹에서 먼저 로그인하세요.",
    };
  }

  const pathSegments = window.location.pathname.split("/").filter(Boolean);
  if (pathSegments.length !== 1) {
    return {
      isInstagramTab: true,
      isOwnProfile: false,
      tabUrl: window.location.href,
      message: "자기 프로필 페이지에서만 스캔할 수 있습니다.",
    };
  }

  const labels = Array.from(document.querySelectorAll("button, a"))
    .map((element) => element.textContent?.trim().toLowerCase())
    .filter((value): value is string => Boolean(value));

  const ownIndicators = [
    "edit profile",
    "share profile",
    "view archive",
    "프로필 편집",
    "프로필 공유",
    "보관 보기",
  ];
  const isOwnProfile = ownIndicators.some((label) => labels.includes(label));

  return {
    isInstagramTab: true,
    isOwnProfile,
    tabUrl: window.location.href,
    message: isOwnProfile
      ? "스캔할 준비가 되었습니다."
      : "현재 탭은 Instagram이지만 자기 프로필로 보이지 않습니다.",
  };
}

async function collectInstagramRelationships(scanId: string) {
  const sleep = (duration: number) => new Promise((resolve) => window.setTimeout(resolve, duration));
  const ownIndicators = [
    "edit profile",
    "share profile",
    "view archive",
    "ad tools",
    "프로필 편집",
    "프로필 공유",
    "보관 보기",
    "광고 도구",
  ];
  const reservedSegments = new Set([
    "accounts",
    "about",
    "developer",
    "direct",
    "explore",
    "legal",
    "p",
    "reels",
    "stories",
  ]);

  let accountUsername = "";

  const sendMessage = async (message: RuntimeRequest) => {
    await chrome.runtime.sendMessage(message);
  };

  const ensureNotCancelled = async () => {
    const raw = await chrome.storage.local.get("wholeft-state");
    const state = raw["wholeft-state"] as
      | { control?: { scanId?: string; cancelRequested?: boolean } }
      | undefined;
    const control = state?.control;
    if (control?.scanId === scanId && control.cancelRequested) {
      throw new Error("__WHOLEFT_CANCELLED__");
    }
  };

  const sendProgress = async (progress: ScanProgress) => {
    await sendMessage({
      type: "SCAN_PROGRESS",
      scanId,
      progress,
      accountUsername,
    });
  };

  const getProfileUsername = () => {
    const segments = window.location.pathname.split("/").filter(Boolean);
    return segments.length === 1 ? segments[0] : null;
  };

  const isOwnProfile = () => {
    const labels = Array.from(document.querySelectorAll("button, a"))
      .map((element) => element.textContent?.trim().toLowerCase())
      .filter((value): value is string => Boolean(value));

    return ownIndicators.some((label) => labels.includes(label));
  };

  const extractCount = (text: string) => {
    const match = text.replaceAll(",", "").match(/\d+/);
    return match ? Number.parseInt(match[0], 10) : undefined;
  };

  const findTrigger = (kind: "followers" | "following") => {
    const hrefSuffix = `/${kind}/`;
    const labels = kind === "followers" ? ["followers", "팔로워"] : ["following", "팔로잉"];
    const candidates = Array.from(document.querySelectorAll<HTMLElement>("a, button"));

    return (
      candidates.find((element) => {
        if (element instanceof HTMLAnchorElement) {
          const href = element.getAttribute("href") ?? "";
          if (href.endsWith(hrefSuffix)) return true;
        }
        const text = element.textContent?.trim().toLowerCase() ?? "";
        return labels.some((label) => text.includes(label));
      }) ?? null
    );
  };

  const waitForDialog = async () => {
    const timeoutAt = Date.now() + 8000;
    while (Date.now() < timeoutAt) {
      const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
      if (dialog) return dialog;
      await sleep(150);
    }
    throw new Error("목록 모달을 열지 못했습니다.");
  };

  const findScroller = (dialog: HTMLElement) => {
    const candidates = Array.from(dialog.querySelectorAll<HTMLElement>("div, section"));
    return (
      candidates.find((element) => {
        const style = window.getComputedStyle(element);
        return (
          (style.overflowY === "auto" || style.overflowY === "scroll") &&
          element.scrollHeight > element.clientHeight + 16
        );
      }) ?? dialog
    );
  };

  const extractHandles = (dialog: HTMLElement): AccountHandle[] => {
    const map = new Map<string, AccountHandle>();
    const anchors = dialog.querySelectorAll<HTMLAnchorElement>("a[href]");

    for (const anchor of anchors) {
      const href = anchor.getAttribute("href");
      if (!href) continue;
      const url = new URL(href, window.location.origin);
      const segments = url.pathname.split("/").filter(Boolean);
      if (segments.length !== 1) continue;
      const username = segments[0];
      if (!username || reservedSegments.has(username.toLowerCase())) continue;

      const key = username.toLowerCase();
      if (map.has(key)) continue;

      const profileId =
        anchor.dataset.userId ??
        anchor.closest<HTMLElement>("[data-user-id]")?.dataset.userId ??
        undefined;

      map.set(key, {
        username,
        profileUrl: `${window.location.origin}/${username}/`,
        profileId,
      });
    }

    return [...map.values()].sort((left, right) =>
      left.username.toLowerCase().localeCompare(right.username.toLowerCase())
    );
  };

  const closeDialog = async () => {
    document.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
      })
    );
    await sleep(250);
  };

  const collectList = async (kind: "followers" | "following") => {
    const openingPhase = kind === "followers" ? "opening-followers" : "opening-following";
    const collectingPhase = kind === "followers" ? "collecting-followers" : "collecting-following";

    await ensureNotCancelled();
    await sendProgress({
      phase: openingPhase,
      kind,
      scannedCount: 0,
      message: kind === "followers" ? "팔로워 목록을 여는 중" : "팔로잉 목록을 여는 중",
    });

    const trigger = findTrigger(kind);
    if (!trigger) {
      throw new Error(kind === "followers" ? "팔로워 링크를 찾지 못했습니다." : "팔로잉 링크를 찾지 못했습니다.");
    }

    const totalHint = extractCount(trigger.textContent ?? "");
    trigger.click();

    const dialog = await waitForDialog();
    const scroller = findScroller(dialog);
    const map = new Map<string, AccountHandle>();
    let stallCount = 0;
    let previousCount = -1;

    while (stallCount < 4) {
      await ensureNotCancelled();

      for (const account of extractHandles(dialog)) {
        map.set(account.username.toLowerCase(), account);
      }

      await sendProgress({
        phase: collectingPhase,
        kind,
        scannedCount: map.size,
        totalHint,
        message:
          kind === "followers"
            ? `팔로워 수집 중 (${map.size.toLocaleString()})`
            : `팔로잉 수집 중 (${map.size.toLocaleString()})`,
      });

      if (totalHint && map.size >= totalHint) break;

      const nextTop = scroller.scrollHeight;
      scroller.scrollTo({ top: nextTop });
      await sleep(700);

      const reachedBottom =
        scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 12;

      if (map.size === previousCount && reachedBottom) {
        stallCount += 1;
      } else {
        stallCount = 0;
      }

      previousCount = map.size;
    }

    await closeDialog();

    return [...map.values()];
  };

  try {
    await sendProgress({
      phase: "checking-session",
      kind: "summary",
      scannedCount: 0,
      message: "Instagram 세션 확인 중",
    });

    if (document.querySelector('input[name="username"], input[name="password"]')) {
      throw new Error("Instagram 웹에서 먼저 로그인하세요.");
    }

    const username = getProfileUsername();
    if (!username) {
      throw new Error("자기 프로필 페이지에서만 스캔할 수 있습니다.");
    }

    accountUsername = username;

    await sendProgress({
      phase: "checking-profile",
      kind: "summary",
      scannedCount: 0,
      message: "자기 프로필 확인 중",
    });

    if (!isOwnProfile()) {
      throw new Error("현재 페이지가 자기 프로필인지 확인하지 못했습니다.");
    }

    const following = await collectList("following");
    const followers = await collectList("followers");

    const payload: ScanResultPayload = {
      account: {
        username,
        profileUrl: `${window.location.origin}/${username}/`,
      },
      followers,
      following,
    };

    await sendMessage({
      type: "SCAN_COMPLETE",
      scanId,
      payload,
    });
  } catch (error) {
    await sendMessage({
      type: "SCAN_ERROR",
      scanId,
      accountUsername,
      error: error instanceof Error ? error.message : "스캔 중 오류가 발생했습니다.",
    });
    throw error;
  }
}
