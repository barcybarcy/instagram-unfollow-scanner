import { z } from "zod";

import type {
  AccountHandle,
  ActiveScanState,
  ComparisonResult,
  RelationshipSnapshot,
  StorageShape,
  StoredAccountData,
} from "@wholeft/shared-types";

const accountHandleSchema: z.ZodType<AccountHandle> = z.object({
  username: z.string().min(1),
  profileUrl: z.string().min(1),
  profileId: z.string().min(1).optional(),
});

const comparisonResultSchema: z.ZodType<ComparisonResult> = z.object({
  currentScannedAt: z.string().min(1),
  previousScannedAt: z.string().min(1).optional(),
  notFollowingBack: z.array(accountHandleSchema),
  recentUnfollowers: z.array(accountHandleSchema),
  newFollowers: z.array(accountHandleSchema),
  mutualFollowers: z.array(accountHandleSchema),
  stats: z.object({
    followers: z.number().int().nonnegative(),
    following: z.number().int().nonnegative(),
    mutualFollowers: z.number().int().nonnegative(),
    notFollowingBack: z.number().int().nonnegative(),
    recentUnfollowers: z.number().int().nonnegative(),
    newFollowers: z.number().int().nonnegative(),
  }),
});

const progressSchema = z.object({
  phase: z.enum([
    "idle",
    "checking-session",
    "checking-profile",
    "opening-following",
    "collecting-following",
    "opening-followers",
    "collecting-followers",
    "comparing",
    "complete",
    "error",
  ]),
  kind: z.enum(["followers", "following", "summary"]),
  scannedCount: z.number().int().nonnegative(),
  totalHint: z.number().int().nonnegative().optional(),
  message: z.string().min(1),
});

const activeScanSchema: z.ZodType<ActiveScanState> = z.object({
  scanId: z.string().min(1),
  startedAt: z.string().min(1),
  accountUsername: z.string().min(1).optional(),
  status: z.enum(["idle", "running", "complete", "error", "cancelled"]),
  lastProgress: progressSchema.optional(),
  error: z.string().min(1).optional(),
});

const snapshotSchema: z.ZodType<RelationshipSnapshot> = z.object({
  account: accountHandleSchema,
  scannedAt: z.string().min(1),
  followers: z.array(accountHandleSchema),
  following: z.array(accountHandleSchema),
  source: z.literal("instagram-dom"),
  status: z.enum(["complete", "partial"]),
});

const storedAccountDataSchema: z.ZodType<StoredAccountData> = z.object({
  account: accountHandleSchema,
  snapshots: z.array(snapshotSchema),
  latestResult: comparisonResultSchema.optional(),
  latestScan: activeScanSchema.optional(),
});

const storageSchema: z.ZodType<StorageShape> = z.object({
  accounts: z.record(z.string(), storedAccountDataSchema).default({}),
  activeScan: activeScanSchema.nullable().default(null),
  telemetryOptIn: z.boolean().default(false),
  control: z
    .object({
      scanId: z.string().min(1).optional(),
      cancelRequested: z.boolean().default(false),
    })
    .default({ cancelRequested: false }),
});

export const STORAGE_KEY = "wholeft-state";
export const SNAPSHOT_LIMIT = 10;

export function parseStorageShape(value: unknown): StorageShape {
  return storageSchema.parse(value ?? {});
}
