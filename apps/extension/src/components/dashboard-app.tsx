import { useEffect } from "react";

import { formatScanTime } from "../lib/format";
import { useExtensionStore } from "../lib/use-extension-store";

import { ResultsPanel } from "./results-panel";
import { StatusBlock } from "./status-block";
import { SummaryGrid } from "./summary-grid";

export function DashboardApp() {
  const {
    latest,
    loading,
    busyAction,
    error,
    search,
    activeTab,
    refresh,
    startScan,
    cancelScan,
    deleteLocalData,
    exportCsv,
    setSearch,
    setActiveTab,
  } = useExtensionStore();

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 3000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const accountData = latest?.accountData ?? null;
  const activeScan = latest?.activeScan;
  const isRunning = activeScan?.status === "running";

  return (
    <div className="min-h-screen bg-bg px-5 py-6 text-ink md:px-8 md:py-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-4 rounded-[2rem] border border-border bg-panel/90 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-accent">
              WhoLeft Dashboard
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">
              {accountData?.account.username ? `@${accountData.account.username}` : "최근 결과 없음"}
            </h1>
            <p className="mt-2 text-sm text-muted">
              마지막 완료 시각: {formatScanTime(accountData?.latestResult?.currentScannedAt)}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void startScan()}
              disabled={busyAction !== null || !latest?.environment.isOwnProfile}
              className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busyAction === "scan" ? "시작 중..." : "새 스캔"}
            </button>
            <button
              type="button"
              onClick={() => void cancelScan()}
              disabled={!isRunning || busyAction !== null}
              className="rounded-full border border-border px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            >
              취소
            </button>
            <button
              type="button"
              onClick={() => void exportCsv()}
              disabled={!accountData?.latestResult || busyAction !== null}
              className="rounded-full border border-border px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busyAction === "export" ? "내보내는 중..." : "CSV 내보내기"}
            </button>
            <button
              type="button"
              onClick={() => void deleteLocalData()}
              disabled={!accountData || busyAction !== null}
              className="rounded-full border border-red-300/20 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busyAction === "delete" ? "삭제 중..." : "로컬 데이터 삭제"}
            </button>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          <StatusBlock
            label="현재 탭"
            value={latest?.environment.message ?? "환경 확인 중"}
            tone={latest?.environment.isOwnProfile ? "success" : "warning"}
          />
          <StatusBlock
            label="Scan Status"
            value={activeScan?.lastProgress?.message ?? "대기 중"}
            tone={isRunning ? "warning" : activeScan?.status === "complete" ? "success" : "default"}
          />
          <StatusBlock
            label="Storage"
            value={accountData ? `스냅샷 ${accountData.snapshots.length}개 보관 중` : "저장된 스냅샷 없음"}
            tone="default"
          />
        </section>

        <SummaryGrid accountData={accountData} />

        {error ? (
          <div className="rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}

        <ResultsPanel
          accountData={accountData}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          search={search}
          onSearchChange={setSearch}
        />

        {!accountData && !loading ? (
          <div className="rounded-[1.75rem] border border-dashed border-border bg-panel px-6 py-12 text-center text-sm leading-7 text-muted">
            아직 완료된 스캔이 없습니다. instagram.com 자기 프로필에서 스캔을 시작한 뒤 결과를 확인하세요.
          </div>
        ) : null}
      </div>
    </div>
  );
}
