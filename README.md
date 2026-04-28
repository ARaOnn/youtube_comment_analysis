# YouTube Comment Insight

YouTube URL을 입력하면 브라우저에서 YouTube Data API로 top-level 댓글을 수집하고, 로컬 LM Studio OpenAI-compatible API 또는 규칙 기반 fallback으로 한국어 코치톤 리포트를 보여주는 정적 Next.js 앱입니다.

## 환경 설정

`.env.example`을 참고해 `.env.local`을 만듭니다.

```bash
NEXT_PUBLIC_YOUTUBE_API_KEY=your_browser_key
NEXT_PUBLIC_LM_STUDIO_BASE_URL=http://localhost:1234/v1
NEXT_PUBLIC_LM_STUDIO_MODEL=your_loaded_model_id
```

`NEXT_PUBLIC_YOUTUBE_API_KEY`는 브라우저에 노출되는 공개 키입니다. Google Cloud에서 HTTP referrer 제한을 설정하세요.

## LM Studio

LM Studio에서 Local Server를 실행하고 OpenAI-compatible endpoint가 `http://localhost:1234/v1`로 열려 있는지 확인합니다. 모델명이 비어 있거나 LM Studio가 응답하지 않으면 앱은 기본 분석 리포트를 표시합니다.

브라우저에서 이 앱이 LM Studio에 직접 요청하므로 CORS 허용이 필요합니다. CLI로 서버를 띄울 때는 다음처럼 실행합니다.

```bash
lms server start --port 1234 --cors
```

`--cors`는 로컬 개발 중에만 사용하세요. 켜져 있는 동안 방문한 웹사이트가 로컬 LM Studio 서버에 접근할 수 있습니다.

## 개발 실행

```bash
npm install
npm run dev
```

## 검증과 정적 빌드

```bash
npm run lint
npm run test
npm run build
```

이 프로젝트는 `next.config.mjs`의 `output: "export"`를 유지하며 API Route나 서버 저장소를 사용하지 않습니다.
