export function isInstagramProfilePath(pathname: string): boolean {
  const segments = pathname.split("/").filter(Boolean);
  return segments.length === 1;
}

export function detectProfileUsername(pathname: string): string | null {
  if (!isInstagramProfilePath(pathname)) return null;
  return pathname.split("/").filter(Boolean)[0] ?? null;
}

export function detectOwnProfile(document: Document): {
  isOwnProfile: boolean;
  username: string | null;
  reason?: string;
} {
  const username = detectProfileUsername(document.location.pathname);

  if (!username) {
    return { isOwnProfile: false, username: null, reason: "profile-path-not-detected" };
  }

  const buttonLabels = Array.from(document.querySelectorAll("button, a"))
    .map((element) => element.textContent?.trim().toLowerCase())
    .filter((value): value is string => Boolean(value));

  const ownProfileIndicators = [
    "edit profile",
    "share profile",
    "view archive",
    "ad tools",
    "프로필 편집",
    "프로필 공유",
    "보관 보기",
    "광고 도구",
  ];

  const isOwnProfile = ownProfileIndicators.some((indicator) =>
    buttonLabels.includes(indicator)
  );

  if (!isOwnProfile) {
    return {
      isOwnProfile: false,
      username,
      reason: "own-profile-indicator-missing",
    };
  }

  return { isOwnProfile: true, username };
}
