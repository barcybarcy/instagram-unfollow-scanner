import type { AccountHandle } from "@wholeft/shared-types";

const RESERVED_SEGMENTS = new Set([
  "accounts",
  "direct",
  "explore",
  "developer",
  "legal",
  "reels",
  "stories",
  "about",
  "p",
]);

export function extractNumericCount(text: string): number | undefined {
  const match = text.replaceAll(",", "").match(/\d+/);
  if (!match) return undefined;
  return Number.parseInt(match[0], 10);
}

export function findOpenDialog(root: ParentNode): HTMLElement | null {
  return root.querySelector<HTMLElement>('[role="dialog"]');
}

export function findDialogScroller(dialog: ParentNode): HTMLElement | null {
  const nodes = Array.from(dialog.querySelectorAll<HTMLElement>("div, section"));
  return (
    nodes.find((node) => {
      const style =
        node.ownerDocument?.defaultView?.getComputedStyle(node) ?? globalThis.getComputedStyle?.(node);
      if (!style) return node.scrollHeight > node.clientHeight + 16;
      return (
        style.overflowY === "auto" ||
        style.overflowY === "scroll" ||
        node.scrollHeight > node.clientHeight + 16
      );
    }) ?? null
  );
}

export function extractHandlesFromDialog(
  dialog: ParentNode,
  origin = "https://www.instagram.com"
): AccountHandle[] {
  const handles = new Map<string, AccountHandle>();

  for (const anchor of dialog.querySelectorAll<HTMLAnchorElement>("a[href]")) {
    const href = anchor.getAttribute("href");
    if (!href) continue;

    const url = new URL(href, origin);
    const segments = url.pathname.split("/").filter(Boolean);

    if (segments.length !== 1) continue;
    const username = segments[0];
    if (!username || RESERVED_SEGMENTS.has(username.toLowerCase())) continue;

    const key = username.toLowerCase();
    if (handles.has(key)) continue;

    const datasetUserId =
      anchor.dataset.userId ?? anchor.closest<HTMLElement>("[data-user-id]")?.dataset.userId;

    handles.set(key, {
      username,
      profileUrl: `${origin}/${username}/`,
      profileId: datasetUserId || undefined,
    });
  }

  return [...handles.values()].sort((left, right) =>
    left.username.toLowerCase().localeCompare(right.username.toLowerCase())
  );
}
