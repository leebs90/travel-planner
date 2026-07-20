# travel-planner 저장소

leebs(병섭)의 개인 여행 플래너 저장소. 세 개의 프로젝트가 들어 있다.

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

## 3) 후쿠오카 여행 플래너 (`fukuoka/`)
홋카이도 핫플 보드+동선 엔진을 후쿠오카로 이식한 버전. **작업 전 `fukuoka/CLAUDE.md`를 먼저 읽을 것** — 여행 스펙(2박3일·성인 3인·대중교통 중심), 후쿠오카 클러스터(시내/다자이후·야나가와/이토시마/유후인·벳푸), 실데이터 주입 방법이 정리돼 있다.
- `fukuoka/outputs/fukuoka_hot_board.html` — 최신 산출물: 핫플 보드 + 동선 엔진(우선순위 🔥👍📍🤔 → 2박3일 초안, Day2 근교 자동 선택, 벤치 스왑)
- `fukuoka/scripts/hotboard_template.html` — 소스 템플릿. **출력 파일 직접 수정 금지, 템플릿 고쳐 재생성**
- `fukuoka/scripts/build.js` — 산출물 생성: `cd fukuoka && node scripts/build.js`
- ⚠ 이 빌드 환경은 youtube·google이 egress 차단(403)이라 실썸네일·실조회수·평점을 크롤링하지 못했다. 임의 수치를 넣지 않고 '실시간 확인' 링크로 대체했으며, 유튜브 접근 환경에서 `yt_crawl.py`/`make_thumbs.py`로 실데이터를 주입하면 홋카이도급으로 완성된다. 상세는 `fukuoka/CLAUDE.md`.

## 개발 규칙
- 지정 브랜치 없음 — `main`에서 작업하고 커밋·푸시 (이번 후쿠오카 작업은 `claude/fukuoka-version-daa149` 브랜치)
- 커밋 메시지는 한국어로 명확하게
- 검증: Playwright(전역 `/opt/node22/lib/node_modules/playwright`, 크로미움 `/opt/pw-browsers/chromium`)로 `outputs/*.html`을 열어 확인
