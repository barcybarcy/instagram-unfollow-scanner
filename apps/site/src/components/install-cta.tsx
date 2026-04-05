import Link from "next/link";

export function InstallCta() {
  return (
    <aside className="glass-panel rounded-[2rem] p-8 md:p-10">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-highlight">Install</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight">베타 설치 안내</h2>
      <p className="mt-4 text-sm leading-7 text-muted md:text-base">
        Chrome Web Store 공개 전에는 개발자 모드에서 압축 해제된 확장프로그램으로 테스트합니다.
        정식 스토어 등록 시점에는 설치 링크와 개인정보 공개 항목을 이 페이지에서 바로 안내합니다.
      </p>
      <div className="mt-6 flex flex-col gap-3">
        <Link
          href="/how-it-works"
          className="rounded-full bg-foreground px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          설치 흐름 보기
        </Link>
        <Link
          href="/support"
          className="rounded-full border border-border bg-white/70 px-5 py-3 text-center text-sm font-semibold text-foreground transition hover:bg-white"
        >
          지원 문서로 이동
        </Link>
      </div>
    </aside>
  );
}
