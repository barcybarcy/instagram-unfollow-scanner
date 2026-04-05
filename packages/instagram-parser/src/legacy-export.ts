import type { AccountHandle } from "@wholeft/shared-types";

export function parseLegacyInstagramExport(raw: unknown): AccountHandle[] {
  if (!Array.isArray(raw)) {
    throw new Error("Invalid format: expected a JSON array");
  }

  if (raw.length === 0) return [];

  const first = raw[0] as Record<string, unknown>;

  if (first.string_list_data || first.media_list_data !== undefined) {
    return parseNewFormat(raw);
  }

  if (typeof first.username === "string") {
    return parseOldFormat(raw as Array<{ username: string; timestamp?: number }>);
  }

  throw new Error(
    "Unrecognized Instagram export format. Please upload a valid followers or following JSON file."
  );
}

function parseNewFormat(data: unknown[]): AccountHandle[] {
  const users: AccountHandle[] = [];

  for (const entry of data) {
    const record = entry as Record<string, unknown>;
    const stringListData = record.string_list_data;
    if (!Array.isArray(stringListData)) continue;

    for (const item of stringListData) {
      const value = item as Record<string, unknown>;
      if (typeof value.value !== "string") continue;
      users.push({
        username: value.value,
        profileUrl:
          typeof value.href === "string"
            ? value.href
            : `https://www.instagram.com/${value.value}/`,
      });
    }
  }

  return users;
}

function parseOldFormat(data: Array<{ username: string }>): AccountHandle[] {
  return data.map((entry) => ({
    username: entry.username,
    profileUrl: `https://www.instagram.com/${entry.username}/`,
  }));
}
