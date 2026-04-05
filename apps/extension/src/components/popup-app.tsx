import { useEffect } from "react";

import { formatScanTime } from "../lib/format";
import { useExtensionStore } from "../lib/use-extension-store";

import { StatusBlock } from "./status-block";

export function PopupApp() {
  const {
    latest,
    loading,
    busyAction,
    error,
    refresh,
    startScan,
    cancelScan,
    openOptionsPage,
  } = useExtensionStore();

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 3000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const activeScan = latest?.activeScan;
  const isRunning = activeScan?.status === "running";
  const environment = latest?.environment;
  const latestResult = latest?.accountData?.latestResult;

  return (
    <div className="min-h-screen p-4 text-ink">
      <div className="rounded-[1.75rem] border border-border bg-panel/90 p-4 shadow-2xl shadow-black/20">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-accent">
              WhoLeft
            </p>
            <h1 className="mt-2 text-2xl font-semibold">Instagram scan control</h1>
          </div>
          <button
            type="button"
            onClick={() => void openOptionsPage()}
            className="rounded-full border border-border px-3 py-2 text-xs font-medium text-muted transition hover:text-ink"
          >
            Dashboard
          </button>
        </div>

        <div className="mt-5 space-y-3">
          <StatusBlock
            label="Environment"
            value={environment?.message ?? "현재 탭 상태를 확인하는 중입니다."}
            tone={environment?.isOwnProfile ? "success" : "warning"}
          />
          <StatusBlock
            label="Last Scan"
            value={formatScanTime(latestResult?.currentScannedAt)}
            tone={latestResult ? "success" : "default"}
          />
          <StatusBlock
            label="Progress"
            value={activeScan?.lastProgress?.message ?? "대기 중"}
            tone={isRunning ? "warning" : activeScan?.status === "complete" ? "success" : "default"}
          />
        </div>

        {latestResult ? (
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border bg-panel-strong px-4 py-3">
              <p className="text-[11px] uppercase tracking-[0.22em] text-muted">맞팔 아님</p>
              <p className="mt-2 text-2xl font-semibold">
                {latestResult.stats.notFollowingBack.toLocaleString()}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-panel-strong px-4 py-3">
              <p className="text-[11px] uppercase tracking-[0.22em] text-muted">최근 언팔</p>
              <p className="mt-2 text-2xl font-semibold">
                {latestResult.stats.recentUnfollowers.toLocaleString()}
              </p>
            </div>
          </div>
        ) : null}

        {error ? (
          <div className="mt-4 rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}

        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={() => void startScan()}
            disabled={loading || busyAction !== null || !environment?.isOwnProfile}
            className="flex-1 rounded-full bg-accent px-4 py-3 text-sm font-semibold text-white transition hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busyAction === "scan" ? "시작 중..." : "지금 스캔"}
          </button>
          <button
            type="button"
            onClick={() => void cancelScan()}
            disabled={!isRunning || busyAction !== null}
            className="rounded-full border border-border px-4 py-3 text-sm font-semibold text-ink transition hover:bg-white/6 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busyAction === "cancel" ? "취소 중..." : "취소"}
          </button>
        </div>

        <p className="mt-4 text-xs leading-5 text-muted">
          기본값은 서버 업로드 없음입니다. Instagram UI 변경이 감지되면 결과를 확정하지 않고 실패 상태로
          닫습니다.
        </p>
      </div>
    </div>
  );
}
