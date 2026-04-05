import type { StoredAccountData } from "@wholeft/shared-types";

export function SummaryGrid({ accountData }: { accountData: StoredAccountData | null }) {
  const stats = accountData?.latestResult?.stats;

  const items = [
    { label: "Followers", value: stats?.followers ?? 0 },
    { label: "Following", value: stats?.following ?? 0 },
    { label: "Not Following Back", value: stats?.notFollowingBack ?? 0 },
    { label: "Recent Unfollowers", value: stats?.recentUnfollowers ?? 0 },
  ];

  return (
    <div className="grid gap-3 md:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-2xl border border-border bg-panel px-4 py-4">
          <p className="text-[11px] uppercase tracking-[0.22em] text-muted">{item.label}</p>
          <p className="mt-3 text-2xl font-semibold">{item.value.toLocaleString()}</p>
        </div>
      ))}
    </div>
  );
}
