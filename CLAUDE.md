# travel-planner 저장소

leebs(병섭)의 개인 여행 플래너 저장소. 두 개의 프로젝트가 들어 있다.

## 1) 범용 여행 플래너 웹앱 (저장소 루트)
- `index.html` · `styles.css` · `app.js` — 순수 HTML/CSS/JS, localStorage 저장, 빌드 없음
- 기능: 여행 생성/편집, 날짜별 일정표(Day 자동 생성), 카테고리별 예산·경비 관리, JSON 백업, 다크모드
- 실행: `index.html`을 브라우저에서 열거나 `python3 -m http.server`

## 2) 홋카이도 여행 플래너 (`hokkaido/`)
Claude.ai 모바일 대화에서 이어받은 실제 여행 준비 프로젝트. **작업 전 반드시 `hokkaido/CLAUDE.md`를 먼저 읽을 것** — 여행 스펙(8/18–21 삿포로 3박4일, 성인 3인, 렌터카), 절대 규칙(원화 표기·미검증 정보 금지 등), 이터레이션 히스토리, 데이터 구조가 전부 정리돼 있다.
- `hokkaido/outputs/sapporo_hot_ranking_v2.html` — 현재 최신 산출물: SNS 핫플 랭킹 보드(검증된 33곳) + **동선 엔진**(우선순위 🔥👍📍🤔 → Day별 일정 초안, 요일-휴무 자동 회피, 벤치 스왑)
- `hokkaido/scripts/hotboard_template.html` — 소스 템플릿 (`__THUMBS__` 자리에 썸네일 주입). **출력 파일을 직접 고치지 말고 이 템플릿을 고친 뒤 재생성할 것**
- `hokkaido/scripts/build.js` — 산출물 생성: `cd hokkaido && node scripts/build.js`
- 검증: Playwright(전역 설치 `/opt/node22/lib/node_modules/playwright`, 크로미움 `/opt/pw-browsers/chromium`)로 `outputs/*.html`을 열어 확인

## 개발 규칙
- 지정 브랜치 없음 — `main`에서 작업하고 커밋·푸시
- 커밋 메시지는 한국어로 명확하게
