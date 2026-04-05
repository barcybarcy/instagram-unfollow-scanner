# WhoLeft

Instagram 데이터를 우리 서버에 올리지 않고, 사용자의 `instagram.com` 세션 안에서 로컬로 분석하는 MVP입니다.

## Workspace

- `apps/site`: 랜딩 사이트
- `apps/extension`: Chromium 확장프로그램
- `packages/shared-types`: 공통 타입
- `packages/core`: 비교, CSV, 저장 스키마
- `packages/instagram-parser`: DOM 파서와 레거시 export 파서

## Scripts

```bash
npm run dev:site
npm run dev:extension
npm run build
npm run lint
npm run test
```
