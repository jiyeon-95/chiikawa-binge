# chiikawa-binge 작업 메모

이 파일은 다른 세션·다른 도구(Claude Code, Claude 앱)에서 작업을 이어 가기 위한 맥락이다. 답변은 한국어로 한다.

## 무엇을 만드는가

유튜브 「먼작귀」 재생목록(`PLsmaUhkCwW3q5q46uc9So2b4D-pZqVZOV`)을 최신순으로 보여 주는 개인용 페이지.
유튜브는 재생목록에 새 영상을 맨 뒤에 붙여서, 새 화를 보려면 끝까지 스크롤해야 하는 불편이 있었다.

- 본편은 약 1:31 길이이고 1:00 무렵부터 아웃트로 노래가 나온다. 아웃트로에 닿으면 다음 화로 넘긴다 (기본 65초, 설정·영상별로 바꿀 수 있음. 60초는 너무 빨리 넘어가서 늘렸다)
- 매주 **목요일 오전 9시(KST)에 2편씩** 올라온다
- 공개 주소: `https://<계정>.github.io/chiikawa-binge/` (GitHub Pages). 지금은 개인 계정 레포에 있다

## 정한 것과 이유

- **영상은 유튜브 공식 플레이어(IFrame API)로만 재생한다.** 영상을 내려받아 자르거나 다시 올리지 않는다 (저작권 · 약관). 아웃트로 넘기기는 재생 위치를 보고 다음 영상을 부르는 방식이다. 광고를 건드리거나 플레이어를 가리지 않는다
- **API 키는 브라우저에 두지 않는다.** GitHub Actions 가 레포 Secret(`YOUTUBE_API_KEY`)으로 재생목록을 받아 `public/videos.json` 으로 커밋하고, 페이지는 그 파일만 읽는다. 사용자가 키를 넣을 필요가 없고 할당량 걱정도 없다
- 실시간 조회(브라우저 직접 호출, Cloudflare Worker)는 주 1회 업로드라 이득이 작아 쓰지 않았다
- **React + TypeScript + StyleX, Vite 빌드.** StyleX 는 회사 다른 도메인에서 써서 익히려고 골랐고, StyleX 가 React 중심이라 React 로 맞췄다. Solid + StyleX 도 동작은 확인했지만(`stylex.attrs()` 사용) 어느 쪽도 제대로 쓰는 조합이 아니라 접었다. Solid 는 다음 프로젝트에서 CSS Modules 와 따로 해 볼 수 있다
- 프리미엄 광고 없음은 브라우저가 유튜브 로그인 쿠키를 플레이어에 넘겨 줄 때만 된다 (크롬은 대체로 됨, 사파리는 막힐 수 있음). 코드로 바꿀 수 없어 「유튜브 앱에서 열기」 링크를 둔다
- 개인 프로젝트를 모을 조직 `i-enjoy`는 나중에 만들 수 있다. 같은 이름의 조직을 지운 적이 있어 이름이 90일 동안 예약되어 있다. 레포를 조직으로 옮기면(Transfer) Pages 주소가 바뀌고, 예전 주소에서 새 주소로 넘어가지 않는다

## 구조

```
src/
  App.tsx                    상태 연결 (설정 · 시청 기록 · 영상별 시점은 localStorage)
  components/                Header, ResumeSection(재생 전 이어보기), PlayerSection, InfoRow(그 아래 정보 줄), VideoMenuDialog(⋯ 메뉴), FilterBar(순서 · 안 본 것만), VideoList,
                             SettingsDialog, AdGuide(설정 안의 광고 · 로그인 안내), Dialog(모달 공통), Button, icons
  hooks/useYouTubePlayer.ts  IFrame API 로드, 300ms 마다 재생 위치 확인 → 아웃트로면 다음 영상
  hooks/useVideos.ts         public/videos.json 읽기 (zod 검증)
  hooks/useStoredState.ts    localStorage 상태
  models/                    video(정렬 · 화 번호), settings, next-direction, sort-order (zod 스키마 · 타입 가드)
  utils/playlist.ts          목록 거르기 · 이어보기 지점 · 건너뛰기 시점 · 다음 영상 찾기 (테스트 있음)
  tokens.stylex.ts           색 · 둥글기 토큰 (다크 모드 포함)
  global.css                 StyleX 로 못 하는 전역 기본값. 이 파일이 없으면 StyleX CSS 가 페이지에 연결되지 않는다
scripts/fetch-playlist.mjs   재생목록 → public/videos.json
.github/workflows/
  update-playlist.yml        목 09:30 ~ 금 23:30(KST) 1시간마다. 이번 주 새 영상 2편을 받으면 그 주엔 API 를 더 부르지 않음
  deploy.yml                 테스트 · 빌드 · Pages 배포. main 푸시 때, 그리고 update-playlist 가 커밋 후 직접 호출
```

- 화면: 주로 모바일에서 본다. PC 도 같은 레이아웃을 최대 560px 로 가운데에 둔다. 플레이어는 고정되고 목록만 스크롤되며, 화면 높이가 500px 이하(가로로 돌린 휴대폰)면 페이지 전체가 스크롤된다
- 디자인: 흰 바탕 · 무채색 위주. 파스텔 배경, 노란 포인트 색, 장식용 얼굴 아이콘은 시안에서 써 보고 뺐다. 공식 캐릭터 그림은 저작권 때문에 레포에 넣지 않고 썸네일로만 보여 준다
- 재생 전(ResumeSection)과 재생 중(PlayerSection)은 높이가 같아야 한다. 다르면 재생을 시작할 때 목록이 밀린다
- 이어보기(최신순): 본 영상 중 가장 최신 화의 다음 화부터 시작한다. 시청 기록이 없으면 최근 2편부터
- 최신 화는 넘어갈 영상이 없으므로 아웃트로에서 멈추지 않고 끝까지 재생한다
- 목록 순서: 최신순(기본) · 올린순을 고를 수 있고 `yl.sortOrder` 에 저장한다. 올린순은 처음 정주행하는 사람용이라, 안 본 영상 중 가장 먼저 올라온 화부터 이어 보고, 목록도 그 화 위치부터 보여 준다. 연도 필터는 쓸 일이 적어 뺐다
- 원본 재생목록에 같은 영상이 두 번 들어 있기도 하다 (155 · 156화). `toNewestFirstVideos` 에서 하나만 남긴다
- 정렬: 날짜 내림차순, 같은 날이면 화 번호 내림차순 (1~11화가 같은 날 올라온 적 있음)
- 이번 주 판단: 목요일 0시 KST 를 주의 시작으로 본다. `videos.json` 의 `releaseWeek.found` 로 이번 주에 받은 새 영상 수를 센다
- Actions 기본 토큰으로 푸시한 커밋은 push 이벤트를 일으키지 않는다. 그래서 갱신 워크플로우가 배포 워크플로우를 `workflow_call` 로 부르고, 배포는 `ref: main` 으로 최신 커밋을 받는다
- GitHub cron 은 10~30분 늦거나 가끔 빠질 수 있다. 공개 레포는 60일 활동이 없으면 예약 실행이 꺼진다

## 코드 컨벤션

- 변수에 담는 화살표 함수는 항상 `{}` 본문과 명시적 return
- 이벤트 핸들러는 `handle` + 대상 + 이벤트 (`handleSkipHereClick`). JSX 인라인 화살표 금지, 인자가 필요하면 HOF (`handlePlayClick(id)`)
- 외부 값(`videos.json`, localStorage)은 zod 로 검증. 문자열 유니언은 `models/` 의 타입 가드 · `to*` 함수로 좁히고 `as` 로 캐스팅하지 않는다
- 인자가 2개 이상이면 객체로 받는다. 정책 판단 함수는 `utils/` 에 두고 Given-When-Then 테스트를 붙인다
- 커밋 메시지는 `feat(scope): 내용` 형식. 커밋 · 푸시 · PR 은 각각 따로 사용자에게 묻는다

## 개발

```sh
npm install
npm run dev          # http://localhost:5173/chiikawa-binge/
npm test
npm run build
YOUTUBE_API_KEY=... npm run fetch-playlist   # 로컬에서 목록 받기
```

- 로컬 npm 10.8 은 vitest 설치 중 `Cannot read properties of null (reading 'edgesOut')` 버그가 난다. 의존성을 새로 넣을 때는 `npx npm@11 i ...` 를 쓴다 (CI 는 Node 24 · npm 11)
- 개발 서버에서는 videos.json 이 없으면 안내 문구만 나온다. 위 fetch-playlist 로 받거나 임시 파일을 `public/` 에 둔다 (커밋하지 않는다)

## 남은 일

1. **개인 계정에 레포 만들기** — Public 으로 만들고(무료 계정은 공개 레포여야 Pages 를 쓸 수 있다) README 등은 넣지 않는다. 로컬 origin 은 이미 개인 계정 레포를 가리킨다
2. (선택) 나중에 `i-enjoy` 조직을 만들어 레포 옮기기
3. **커밋 작성자 이메일 정하기** — 공개 레포라 개인 메일 대신 GitHub noreply 주소를 쓸지 결정이 필요하다. 정한 뒤 첫 커밋 · 푸시
4. Secret `YOUTUBE_API_KEY` 등록, Pages Source 를 **GitHub Actions** 로, `재생목록 갱신` 수동 실행 (README 참고)
5. 실제 기기에서 확인: 재생, 1:05 에 다음 화로 넘어가는지, 같은 날 2편 순서, 사파리에서 로그인 상태
6. 이어지는 에피소드 묶어 보기 (「샘솟는 곳 1·2·3」 등) — 첫 디자인 범위에서 뺐다
7. 나중에 해 볼 만한 것: PWA(홈 화면 설치), 제목 검색 · 캐릭터 필터, `?ep=` 공유 링크, Solid 2.0 도구가 안정되면 다른 프로젝트에서 시도
