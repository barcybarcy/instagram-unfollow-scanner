import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { SectionCard } from "@/components/section-card";

export default function SupportPage() {
  return (
    <div className="space-y-12 pb-20 pt-8 md:pt-14">
      <PageHero
        eyebrow="Support"
        title="지원과 문제 해결"
        description="MVP 베타에서는 정적 지원 문서와 이메일만 제공합니다. 실제 이슈 리포트에는 브라우저 버전, 스캔 시점, 화면 상태를 함께 남겨 주세요."
      />

      <section className="section-grid">
        <SectionCard
          title="지원 이메일"
          body="support@wholeft.app 로 문의를 보낼 수 있습니다. 비밀번호나 세션 쿠키는 절대 보내지 마세요."
        />
        <SectionCard
          title="먼저 확인할 것"
          body="instagram.com에서 로그인되어 있는지, 자기 프로필 페이지인지, 모달이 완전히 열렸는지, 최신 확장 버전인지 먼저 확인해 주세요."
        />
      </section>

      <div className="glass-panel rounded-[2rem] p-8 md:p-10">
        <h2 className="text-2xl font-semibold tracking-tight">빠른 링크</h2>
        <div className="mt-5 flex flex-col gap-3 text-sm font-medium text-muted">
          <Link href="/faq" className="rounded-2xl border border-border bg-white/80 px-4 py-3 hover:bg-white">
            FAQ 보기
          </Link>
          <a
            href="mailto:support@wholeft.app?subject=WhoLeft%20Beta%20Support"
            className="rounded-2xl border border-border bg-white/80 px-4 py-3 hover:bg-white"
          >
            이메일 보내기
          </a>
        </div>
      </div>
    </div>
  );
}
