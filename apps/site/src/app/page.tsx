import Link from "next/link";

import { InstallCta } from "@/components/install-cta";
import { PageHero } from "@/components/page-hero";
import { SectionCard } from "@/components/section-card";

const principles = [
  {
    title: "비밀번호를 받지 않습니다",
    body: "Instagram 로그인은 사용자가 instagram.com에서 직접 처리하고, WhoLeft는 이미 열려 있는 브라우저 세션 안에서만 동작합니다.",
  },
  {
    title: "데이터 ZIP 업로드가 없습니다",
    body: "팔로워와 팔로잉 목록은 확장프로그램이 현재 탭의 DOM에서 읽고, 분석도 기기 안에서 끝냅니다.",
  },
  {
    title: "현재 상태와 최근 변화가 분리됩니다",
    body: "맞팔 아님, 최근 언팔, 신규 팔로워를 각각 나눠 보여 주기 때문에 지금 상태와 직전 변화가 섞이지 않습니다.",
  },
  {
    title: "실패 시 애매하게 넘기지 않습니다",
    body: "Instagram UI가 바뀌어 파싱이 불안하면 결과를 완성된 것처럼 보여주지 않고, 현재 버전 미지원 상태로 닫습니다.",
  },
];

const flow = [
  "랜딩 페이지에서 동작 원리와 권한 범위를 확인합니다.",
  "Chromium 브라우저에 확장프로그램을 설치하고 instagram.com에서 직접 로그인합니다.",
  "내 프로필에서 스캔을 시작하면 팔로워/팔로잉 모달을 순차적으로 읽습니다.",
  "결과는 로컬 스냅샷과 비교되어 최근 언팔, 신규 팔로워, 맞팔 아님으로 정리됩니다.",
];

export default function HomePage() {
  return (
    <div className="space-y-16 pb-20 pt-8 md:space-y-24 md:pb-28 md:pt-14">
      <PageHero
        eyebrow="Local-first Instagram scanner"
        title="내 브라우저 안에서만 돌아가는 언팔 추적기"
        description="WhoLeft는 Instagram 비밀번호를 받지 않고, 데이터 export ZIP도 요구하지 않습니다. 사용자가 이미 로그인한 instagram.com 세션 안에서만 스캔하고, 결과와 히스토리는 `chrome.storage.local`에 저장합니다."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/how-it-works"
            className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white transition hover:bg-accent-strong"
          >
            사용 방법 보기
          </Link>
          <Link
            href="/faq"
            className="rounded-full border border-border bg-white/70 px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-white"
          >
            제한 사항 확인
          </Link>
        </div>
      </PageHero>

      <section className="section-grid">
        {principles.map((item) => (
          <SectionCard key={item.title} title={item.title} body={item.body} />
        ))}
      </section>

      <section className="glass-panel rounded-[2rem] p-8 md:p-10">
        <div className="mb-6 flex flex-col gap-2">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-highlight">
            Product Flow
          </p>
          <h2 className="text-3xl font-semibold tracking-tight">MVP 동작 흐름</h2>
        </div>
        <ol className="grid gap-4 md:grid-cols-2">
          {flow.map((item, index) => (
            <li
              key={item}
              className="rounded-[1.5rem] border border-border bg-white/70 p-5 text-sm leading-6 text-muted"
            >
              <span className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-white">
                {index + 1}
              </span>
              <p>{item}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-6 md:grid-cols-[1.2fr_0.8fr]">
        <div className="glass-panel rounded-[2rem] p-8 md:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-highlight">
            Risk Boundaries
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">왜 웹앱 단독이 아닌가</h2>
          <p className="mt-4 text-base leading-7 text-muted">
            공식 Instagram Platform만으로는 범용 개인 계정의 전체 follower/following 목록을 안정적으로
            다루기 어렵습니다. WhoLeft는 이 제약을 우회해 서버에서 세션을 대신 다루지 않고, 사용자가
            직접 연 instagram.com 탭에서만 로컬 수집을 시도합니다.
          </p>
          <p className="mt-4 text-base leading-7 text-muted">
            대신 정책 리스크와 DOM 변경 리스크가 남아 있으므로, 베타 기간에는 fail-closed 전략과
            보수적인 권한 설정을 유지합니다.
          </p>
        </div>
        <InstallCta />
      </section>
    </div>
  );
}
