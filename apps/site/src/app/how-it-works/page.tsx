import { InstallCta } from "@/components/install-cta";
import { PageHero } from "@/components/page-hero";
import { SectionCard } from "@/components/section-card";

const steps = [
  {
    title: "1. instagram.com에서 직접 로그인",
    body: "WhoLeft는 Instagram 로그인 폼을 제공하지 않습니다. 먼저 브라우저에서 instagram.com 세션이 살아 있어야 합니다.",
  },
  {
    title: "2. 내 프로필 페이지에서 스캔 시작",
    body: "타인 프로필에서는 동작하지 않습니다. 자기 프로필임을 확인할 수 없으면 스캔을 막고 이유를 안내합니다.",
  },
  {
    title: "3. 팔로잉과 팔로워 모달을 순차 수집",
    body: "확장프로그램은 진행률을 보여 주며 모달을 끝까지 스크롤합니다. 사용자는 중간에 취소할 수 있습니다.",
  },
  {
    title: "4. 직전 스냅샷과 비교",
    body: "맞팔 아님, 최근 언팔, 신규 팔로워, 상호 팔로우 수를 각각 계산하고 로컬 저장소에 최근 10개 스냅샷을 보관합니다.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="space-y-14 pb-20 pt-8 md:space-y-16 md:pt-14">
      <PageHero
        eyebrow="How It Works"
        title="동작 방식과 설치 흐름"
        description="MVP는 Chrome Web Store 공개 전 베타 기준입니다. 현재는 압축 해제된 확장프로그램으로 검증하고, 안정화 후 스토어 배포를 목표로 합니다."
      />

      <section className="section-grid">
        {steps.map((item) => (
          <SectionCard key={item.title} title={item.title} body={item.body} />
        ))}
      </section>

      <section className="grid gap-6 md:grid-cols-[1fr_0.9fr]">
        <SectionCard
          title="지원 환경"
          body="데스크톱 Chromium 브라우저와 instagram.com만 지원합니다. 모바일 브라우저, 네이티브 앱, 다른 SNS 탭에서는 동작하지 않습니다."
        />
        <SectionCard
          title="베타 설치 원칙"
          body="권한은 `activeTab`, `scripting`, `storage`만 사용합니다. `cookies`, `history`, `<all_urls>` 같은 광범위 권한은 요구하지 않습니다."
        />
      </section>

      <InstallCta />
    </div>
  );
}
