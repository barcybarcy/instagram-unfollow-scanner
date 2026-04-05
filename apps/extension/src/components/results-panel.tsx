import type { AccountHandle, StoredAccountData } from "@wholeft/shared-types";

import type { ResultTabId } from "../lib/use-extension-store";
import { getTabItems } from "../lib/use-extension-store";

const tabs: Array<{ id: ResultTabId; label: string }> = [
  { id: "not-following-back", label: "맞팔 아님" },
  { id: "recent-unfollowers", label: "최근 언팔" },
  { id: "new-followers", label: "신규 팔로워" },
  { id: "mutual-followers", label: "상호 팔로우" },
];

function filterItems(items: AccountHandle[], query: string) {
  if (!query) return items;
  const normalized = query.trim().toLowerCase();
  return items.filter((item) => item.username.toLowerCase().includes(normalized));
}

export function ResultsPanel({
  accountData,
  activeTab,
  onTabChange,
  search,
  onSearchChange,
}: {
  accountData: StoredAccountData | null;
  activeTab: ResultTabId;
  onTabChange: (tab: ResultTabId) => void;
  search: string;
  onSearchChange: (value: string) => void;
}) {
  const items = filterItems(getTabItems(accountData, activeTab), search);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const count = getTabItems(accountData, tab.id).length;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                isActive ? "bg-accent text-white" : "border border-border bg-panel text-muted hover:text-ink"
              }`}
            >
              {tab.label} {count.toLocaleString()}
            </button>
          );
        })}
      </div>

      <input
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="username 검색"
        className="w-full rounded-2xl border border-border bg-panel px-4 py-3 text-sm text-ink outline-none placeholder:text-muted"
      />

      <div className="rounded-[1.5rem] border border-border bg-panel">
        {items.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-muted">
            현재 조건에 맞는 계정이 없습니다.
          </div>
        ) : (
          <ul className="divide-y divide-white/6">
            {items.map((item) => (
              <li key={`${item.profileId ?? item.username}-${item.profileUrl}`} className="px-4 py-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-ink">@{item.username}</p>
                    <p className="mt-1 text-xs text-muted">{item.profileId ?? "username 기반 비교"}</p>
                  </div>
                  <a
                    href={item.profileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-border px-3 py-2 text-xs font-medium text-muted transition hover:text-ink"
                  >
                    열기
                  </a>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
