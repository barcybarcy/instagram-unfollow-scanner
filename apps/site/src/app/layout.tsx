import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SiteShell } from "@/components/site-shell";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "WhoLeft",
    template: "%s | WhoLeft",
  },
  description:
    "Instagram 비밀번호 없이, 내 브라우저 세션 안에서만 팔로워/언팔 변화를 분석하는 로컬 우선 서비스.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
