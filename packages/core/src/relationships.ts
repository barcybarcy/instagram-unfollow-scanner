import { format } from "date-fns";

import type { AccountHandle, ComparisonResult, RelationshipSnapshot } from "@wholeft/shared-types";

import { SNAPSHOT_LIMIT } from "./storage";

export function normalizeUsername(username: string): string {
  return username.trim().replace(/^@+/, "").toLowerCase();
}

function getAccountKey(account: AccountHandle): string {
  if (account.profileId) return `id:${account.profileId}`;
  return `username:${normalizeUsername(account.username)}`;
}

function sortHandles(handles: AccountHandle[]): AccountHandle[] {
  return [...handles].sort((left, right) =>
    normalizeUsername(left.username).localeCompare(normalizeUsername(right.username))
  );
}

export function dedupeHandles(handles: AccountHandle[]): AccountHandle[] {
  const map = new Map<string, AccountHandle>();

  for (const handle of handles) {
    const normalized = normalizeUsername(handle.username);
    if (!normalized || map.has(normalized)) continue;
    map.set(normalized, {
      username: handle.username.trim().replace(/^@+/, ""),
      profileUrl: handle.profileUrl,
      profileId: handle.profileId,
    });
  }

  return sortHandles([...map.values()]);
}

export function createSnapshot(
  account: AccountHandle,
  followers: AccountHandle[],
  following: AccountHandle[],
  scannedAt = new Date().toISOString(),
  status: RelationshipSnapshot["status"] = "complete"
): RelationshipSnapshot {
  return {
    account,
    scannedAt,
    followers: dedupeHandles(followers),
    following: dedupeHandles(following),
    source: "instagram-dom",
    status,
  };
}

export function compareSnapshots(
  current: RelationshipSnapshot,
  previous?: RelationshipSnapshot
): ComparisonResult {
  const followerMap = new Map(current.followers.map((account) => [getAccountKey(account), account]));

  const notFollowingBack = sortHandles(
    current.following.filter((account) => !followerMap.has(getAccountKey(account)))
  );
  const mutualFollowers = sortHandles(
    current.following.filter((account) => followerMap.has(getAccountKey(account)))
  );

  const previousFollowerMap = new Map(
    previous?.followers.map((account) => [getAccountKey(account), account]) ?? []
  );

  const recentUnfollowers = sortHandles(
    [...previousFollowerMap.entries()]
      .filter(([key]) => !followerMap.has(key))
      .map(([, account]) => account)
  );

  const newFollowers = sortHandles(
    [...followerMap.entries()]
      .filter(([key]) => !previousFollowerMap.has(key))
      .map(([, account]) => account)
  );

  return {
    currentScannedAt: current.scannedAt,
    previousScannedAt: previous?.scannedAt,
    notFollowingBack,
    recentUnfollowers,
    newFollowers,
    mutualFollowers,
    stats: {
      followers: current.followers.length,
      following: current.following.length,
      mutualFollowers: mutualFollowers.length,
      notFollowingBack: notFollowingBack.length,
      recentUnfollowers: recentUnfollowers.length,
      newFollowers: newFollowers.length,
    },
  };
}

export function trimSnapshots(
  snapshots: RelationshipSnapshot[],
  limit = SNAPSHOT_LIMIT
): RelationshipSnapshot[] {
  return [...snapshots]
    .sort((left, right) => left.scannedAt.localeCompare(right.scannedAt))
    .slice(-limit);
}

export function createCsvFilename(account: AccountHandle, scannedAt: string): string {
  return `wholeft-${normalizeUsername(account.username)}-${format(
    new Date(scannedAt),
    "yyyyMMdd-HHmmss"
  )}.csv`;
}

export function exportComparisonCsv(result: ComparisonResult): string {
  const rows = [["category", "username", "profileUrl", "profileId"]];

  const appendCategory = (category: string, accounts: AccountHandle[]) => {
    for (const account of accounts) {
      rows.push([category, account.username, account.profileUrl, account.profileId ?? ""]);
    }
  };

  appendCategory("not-following-back", result.notFollowingBack);
  appendCategory("recent-unfollowers", result.recentUnfollowers);
  appendCategory("new-followers", result.newFollowers);
  appendCategory("mutual-followers", result.mutualFollowers);

  return rows
    .map((columns) =>
      columns
        .map((column) => `"${column.replaceAll('"', '""')}"`)
        .join(",")
    )
    .join("\n");
}
