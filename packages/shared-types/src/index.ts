export interface AccountHandle {
  username: string;
  profileUrl: string;
  profileId?: string;
}

export interface RelationshipSnapshot {
  account: AccountHandle;
  scannedAt: string;
  followers: AccountHandle[];
  following: AccountHandle[];
  source: "instagram-dom";
  status: "complete" | "partial";
}

export interface ComparisonStats {
  followers: number;
  following: number;
  mutualFollowers: number;
  notFollowingBack: number;
  recentUnfollowers: number;
  newFollowers: number;
}

export interface ComparisonResult {
  currentScannedAt: string;
  previousScannedAt?: string;
  notFollowingBack: AccountHandle[];
  recentUnfollowers: AccountHandle[];
  newFollowers: AccountHandle[];
  mutualFollowers: AccountHandle[];
  stats: ComparisonStats;
}

export type ScanPhase =
  | "idle"
  | "checking-session"
  | "checking-profile"
  | "opening-following"
  | "collecting-following"
  | "opening-followers"
  | "collecting-followers"
  | "comparing"
  | "complete"
  | "error";

export interface ScanProgress {
  phase: ScanPhase;
  kind: "followers" | "following" | "summary";
  scannedCount: number;
  totalHint?: number;
  message: string;
}

export interface ActiveScanState {
  scanId: string;
  startedAt: string;
  accountUsername?: string;
  status: "idle" | "running" | "complete" | "error" | "cancelled";
  lastProgress?: ScanProgress;
  error?: string;
}

export interface StoredAccountData {
  account: AccountHandle;
  snapshots: RelationshipSnapshot[];
  latestResult?: ComparisonResult;
  latestScan?: ActiveScanState;
}

export interface StorageShape {
  accounts: Record<string, StoredAccountData>;
  activeScan: ActiveScanState | null;
  telemetryOptIn: boolean;
  control: {
    scanId?: string;
    cancelRequested: boolean;
  };
}

export interface ActiveTabEnvironment {
  isInstagramTab: boolean;
  isOwnProfile: boolean;
  tabUrl?: string;
  message: string;
}

export interface LatestResultData {
  accountData: StoredAccountData | null;
  activeScan: ActiveScanState | null;
  telemetryOptIn: boolean;
  environment: ActiveTabEnvironment;
}

export interface ExportCsvData {
  filename: string;
  csv: string;
}

export type RuntimeRequest =
  | { type: "START_SCAN" }
  | { type: "CANCEL_SCAN" }
  | { type: "GET_LATEST_RESULT" }
  | { type: "DELETE_LOCAL_DATA"; accountUsername?: string }
  | { type: "EXPORT_CSV"; accountUsername?: string }
  | { type: "SCAN_PROGRESS"; scanId: string; progress: ScanProgress; accountUsername?: string }
  | { type: "SCAN_COMPLETE"; scanId: string; payload: ScanResultPayload }
  | { type: "SCAN_ERROR"; scanId: string; error: string; accountUsername?: string };

export type RuntimeResponse =
  | { ok: true; data?: unknown }
  | { ok: false; error: string };

export interface ScanResultPayload {
  account: AccountHandle;
  followers: AccountHandle[];
  following: AccountHandle[];
}
