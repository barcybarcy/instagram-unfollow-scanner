import type { ActiveTabEnvironment, StorageShape, StoredAccountData } from "@wholeft/shared-types";

import { normalizeUsername, parseStorageShape, STORAGE_KEY } from "@wholeft/core";

export async function readStorage(): Promise<StorageShape> {
  const raw = await chrome.storage.local.get(STORAGE_KEY);
  return parseStorageShape(raw[STORAGE_KEY]);
}

export async function writeStorage(state: StorageShape) {
  await chrome.storage.local.set({ [STORAGE_KEY]: state });
}

export function getAccountStorageKey(username: string, profileId?: string) {
  return profileId ? `id:${profileId}` : `username:${normalizeUsername(username)}`;
}

export function getLatestAccountData(state: StorageShape): StoredAccountData | null {
  const accounts = Object.values(state.accounts);

  if (accounts.length === 0) return null;

  return (
    [...accounts].sort((left, right) => {
      const leftScannedAt = left.latestResult?.currentScannedAt ?? left.snapshots.at(-1)?.scannedAt ?? "";
      const rightScannedAt = right.latestResult?.currentScannedAt ?? right.snapshots.at(-1)?.scannedAt ?? "";
      return rightScannedAt.localeCompare(leftScannedAt);
    })[0] ?? null
  );
}

export function findAccountByUsername(
  state: StorageShape,
  accountUsername?: string
): [string, StoredAccountData] | null {
  if (!accountUsername) {
    const latest = getLatestAccountData(state);
    if (!latest) return null;
    return [getAccountStorageKey(latest.account.username, latest.account.profileId), latest];
  }

  const normalized = normalizeUsername(accountUsername);

  return (
    Object.entries(state.accounts).find(([, value]) => normalizeUsername(value.account.username) === normalized) ??
    null
  );
}

export function createDefaultEnvironment(message: string): ActiveTabEnvironment {
  return {
    isInstagramTab: false,
    isOwnProfile: false,
    message,
  };
}
