# chiikawa-binge

먼작귀 재생목록을 최신순으로 보고, 본편 아웃트로에 닿으면 다음 화로 넘겨 주는 페이지.

- React + TypeScript + StyleX, Vite 로 빌드
- 영상은 유튜브 공식 플레이어로 재생한다. 레포에는 재생목록 정보(`public/videos.json`)만 저장한다

## 개발

```sh
npm install
npm run dev
```

목록을 로컬에서 받으려면 API 키가 필요하다.

```sh
YOUTUBE_API_KEY=... npm run fetch-playlist
```

## 자동화

| 워크플로우 | 하는 일 |
|---|---|
| `재생목록 갱신` | 목요일 09:30 ~ 금요일 23:30(KST) 1시간마다 재생목록을 받는다. 이번 주 새 영상 2편을 받으면 그 주에는 API 를 더 부르지 않는다. 바뀐 게 있으면 커밋하고 `배포`를 부른다 |
| `배포` | 테스트 · 빌드 후 GitHub Pages 에 배포한다. main 에 푸시할 때도 실행된다 |

### 처음 설정

1. Settings → Secrets and variables → Actions 에 `YOUTUBE_API_KEY` 추가
2. Settings → Pages → Source 를 **GitHub Actions** 로 설정
3. Actions → `재생목록 갱신` → Run workflow 로 첫 목록 만들기
