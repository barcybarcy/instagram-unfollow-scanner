import { PageHero } from "@/components/page-hero";
import { SectionCard } from "@/components/section-card";

const privacyBlocks = [
  {
    title: "수집하지 않는 것",
    body: "Instagram 비밀번호, Instagram OAuth 토큰, raw follower/following 목록의 서버 업로드, 브라우징 이력, 광고 목적 추적 데이터는 기본 동작에서 수집하지 않습니다.",
  },
  {
    title: "기기 안에 남는 것",
    body: "최근 10개 스냅샷, 최신 비교 결과, 마지막 스캔 진행 상태는 `chrome.storage.local`에 저장됩니다. 사용자는 옵션 페이지에서 직접 삭제할 수 있습니다.",
  },
  {
    title: "에러 리포트와 통계",
    body: "MVP에서는 기본 제공하지 않습니다. 원격 전송이 필요한 기능은 추후 옵트인으로만 추가하는 것을 원칙으로 합니다.",
  },
  {
    title: "정책 검토 필요성",
    body: "이 문서는 베타 초안입니다. 공개 출시 전에는 Instagram 정책과 Chrome Web Store 정책에 맞춘 법무 검토가 별도로 필요합니다.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="space-y-12 pb-20 pt-8 md:pt-14">
      <PageHero
        eyebrow="Privacy"
        title="개인정보와 로컬 저장 원칙"
        description="WhoLeft는 local-first를 기본값으로 둡니다. 서버 전송 없이 끝낼 수 있는 흐름을 우선하고, 사용자가 직접 지울 수 있어야 합니다."
      />

      <section className="section-grid">
        {privacyBlocks.map((item) => (
          <SectionCard key={item.title} title={item.title} body={item.body} />
        ))}
      </section>
    </div>
  );
}
