import Link from "next/link";
import type { ReactNode } from "react";

const navItems = [
  { href: "/", label: "홈" },
  { href: "/how-it-works", label: "사용법" },
  { href: "/faq", label: "FAQ" },
  { href: "/privacy", label: "개인정보" },
  { href: "/support", label: "지원" },
  { href: "/changelog", label: "변경 로그" },
];

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 pb-8 pt-4 md:px-8 md:pb-10 md:pt-6">
      <header className="glass-panel sticky top-4 z-20 rounded-full px-5 py-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <Link href="/" className="text-lg font-semibold tracking-[0.2em] text-foreground uppercase">
            WhoLeft
          </Link>
          <nav className="flex flex-wrap gap-2 text-sm font-medium text-muted">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-2 transition hover:bg-white/70 hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-10 border-t border-border/80 px-2 py-6 text-sm text-muted">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p>WhoLeft Beta. Local-first Instagram unfollow analysis.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/privacy">Privacy</Link>
            <Link href="/support">Support</Link>
            <a href="mailto:support@wholeft.app">support@wholeft.app</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
