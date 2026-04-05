import { PageHero } from "@/components/page-hero";

const faqs = [
  {
    question: "왜 Instagram 비밀번호를 받지 않나요?",
    answer:
      "보안 신뢰와 정책 리스크를 동시에 줄이기 위해서입니다. 사용자는 instagram.com에서 직접 로그인하고, WhoLeft는 현재 탭의 DOM만 읽습니다.",
  },
  {
    question: "왜 데이터 export ZIP 업로드도 없나요?",
    answer:
      "이 제품의 핵심 UX가 export/download 단계를 없애는 것이기 때문입니다. 확장프로그램이 현재 세션 안에서 직접 목록을 읽고 로컬 분석합니다.",
  },
  {
    question: "상시 자동 추적도 되나요?",
    answer:
      "MVP는 사용자 시작형 스캔만 지원합니다. 백그라운드에서 몰래 추적하거나 서버에 원본 그래프를 쌓는 방식은 범위에서 제외합니다.",
  },
  {
    question: "username이 바뀌면 결과가 틀릴 수 있나요?",
    answer:
      "가능합니다. 안정적인 식별자를 얻지 못하면 username 기준 비교로 동작하므로, username 변경은 신규/언팔로 오탐될 수 있습니다.",
  },
  {
    question: "Instagram UI가 바뀌면 어떻게 되나요?",
    answer:
      "파서가 기대한 구조를 찾지 못하면 결과를 완성된 것으로 표시하지 않습니다. 실패 원인을 보여 주고 업데이트를 기다리도록 안내합니다.",
  },
];

export default function FaqPage() {
  return (
    <div className="space-y-12 pb-20 pt-8 md:pt-14">
      <PageHero
        eyebrow="FAQ"
        title="자주 묻는 질문"
        description="WhoLeft는 확장프로그램 중심 제품이라 기능보다 제한 조건을 먼저 이해하는 편이 좋습니다."
      />

      <section className="space-y-4">
        {faqs.map((item) => (
          <article key={item.question} className="glass-panel rounded-[1.75rem] p-6 md:p-8">
            <h2 className="text-xl font-semibold tracking-tight">{item.question}</h2>
            <p className="mt-3 text-sm leading-7 text-muted md:text-base">{item.answer}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
