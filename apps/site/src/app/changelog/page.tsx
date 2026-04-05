import { PageHero } from "@/components/page-hero";

const entries = [
  {
    version: "0.1.0-beta",
    date: "2026-04-05",
    notes: [
      "Next.js 랜딩 사이트와 WXT 확장프로그램을 같은 저장소에서 관리하도록 구조를 재구성했습니다.",
      "popup, options dashboard, 로컬 스냅샷 저장, CSV export 흐름을 MVP 범위로 잡았습니다.",
      "Instagram DOM 수집은 자기 프로필과 사용자 시작형 스캔으로만 제한했습니다.",
    ],
  },
];

export default function ChangelogPage() {
  return (
    <div className="space-y-12 pb-20 pt-8 md:pt-14">
      <PageHero
        eyebrow="Changelog"
        title="변경 로그"
        description="베타 단계에서는 Instagram DOM 변경 대응과 스캔 안정성 개선이 가장 큰 업데이트 축입니다."
      />

      <section className="space-y-4">
        {entries.map((entry) => (
          <article key={entry.version} className="glass-panel rounded-[1.75rem] p-6 md:p-8">
            <div className="flex flex-col gap-1 md:flex-row md:items-end md:justify-between">
              <h2 className="text-2xl font-semibold tracking-tight">{entry.version}</h2>
              <p className="text-sm text-muted">{entry.date}</p>
            </div>
            <ul className="mt-5 space-y-3 text-sm leading-7 text-muted md:text-base">
              {entry.notes.map((note) => (
                <li key={note} className="rounded-2xl border border-border bg-white/80 px-4 py-3">
                  {note}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>
    </div>
  );
}
