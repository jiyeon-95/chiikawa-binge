// 재생목록을 YouTube Data API 로 받아 public/videos.json 으로 저장한다.
// GitHub Actions 에서 매주 목요일 09:30(KST)부터 금요일 23:30 까지 1시간마다 실행된다.
// 이번 주에 새 영상을 EXPECTED_PER_WEEK 개 이상 받았으면 API 를 부르지 않고 끝난다.
// (주는 목요일 0시 KST 를 기준으로 나눈다. 호출 시각과는 별개다)
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const PLAYLIST_ID = "PLsmaUhkCwW3q5q46uc9So2b4D-pZqVZOV";
// Vite 가 public/ 의 파일을 빌드 결과에 그대로 복사한다
const OUTPUT_PATH = "public/videos.json";
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const RELEASE_WEEKDAY = 4; // 목요일
// 매주 2편씩 올라온다. 2편이 시간 차를 두고 올라와도 둘 다 받을 때까지 확인을 이어 간다
const EXPECTED_PER_WEEK = 2;

const readPrevious = async () => {
  try {
    return JSON.parse(await readFile(OUTPUT_PATH, "utf8"));
  } catch {
    return null;
  }
};

// now 기준으로 가장 최근 목요일 0시(KST)를 UTC ms 로 돌려준다
export const getReleaseWindowStart = (now) => {
  const kst = new Date(now + KST_OFFSET_MS);
  const daysSinceRelease = (kst.getUTCDay() - RELEASE_WEEKDAY + 7) % 7;
  const kstMidnight = Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate() - daysSinceRelease);
  return kstMidnight - KST_OFFSET_MS;
};

const fetchPlaylist = async (apiKey) => {
  const items = [];
  let pageToken = "";
  do {
    const params = new URLSearchParams({
      part: "snippet,contentDetails",
      playlistId: PLAYLIST_ID,
      maxResults: "50",
      key: apiKey,
      fields: "nextPageToken,items(snippet/title,contentDetails(videoId,videoPublishedAt))",
    });
    if (pageToken) {
      params.set("pageToken", pageToken);
    }
    const response = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?${params}`);
    const body = await response.json();
    if (!response.ok) {
      throw new Error(`YouTube API 오류 (${response.status}): ${body?.error?.message ?? "알 수 없음"}`);
    }
    items.push(...body.items);
    pageToken = body.nextPageToken ?? "";
  } while (pageToken);

  // 비공개·삭제된 영상은 videoPublishedAt 이 없다
  return items
    .filter((item) => {
      return Boolean(item.contentDetails.videoPublishedAt);
    })
    .map((item) => {
      return {
        id: item.contentDetails.videoId,
        title: item.snippet.title,
        publishedAt: item.contentDetails.videoPublishedAt,
      };
    });
};

const main = async () => {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error("YOUTUBE_API_KEY 가 없습니다. 레포 Settings > Secrets 에 넣어 주세요. 로컬에서는 YOUTUBE_API_KEY=... npm run fetch-playlist 로 실행합니다.");
  }
  const force = process.env.FORCE === "true";
  const now = Date.now();
  const previous = await readPrevious();
  const windowStart = getReleaseWindowStart(now);

  const windowStartIso = new Date(windowStart).toISOString();
  const foundBefore = previous?.releaseWeek?.start === windowStartIso ? previous.releaseWeek.found : 0;
  if (foundBefore >= EXPECTED_PER_WEEK && !force) {
    console.log(`이번 주 새 영상 ${foundBefore}개를 이미 받았습니다. API 를 부르지 않고 끝냅니다.`);
    return;
  }

  const videos = await fetchPlaylist(apiKey);
  const previousIds = new Set((previous?.videos ?? []).map((video) => {
    return video.id;
  }));
  const newVideos = previous ? videos.filter((video) => {
    return !previousIds.has(video.id);
  }) : [];

  const lastNewVideoAt = newVideos.length > 0 ? new Date(now).toISOString() : previous?.lastNewVideoAt ?? null;
  const releaseWeek = { start: windowStartIso, found: foundBefore + newVideos.length };
  // public/ 은 비어 있으면 git 에 올라가지 않아 처음 실행할 때 없을 수 있다
  await mkdir(dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, `${JSON.stringify({ lastNewVideoAt, releaseWeek, videos }, null, 2)}\n`);

  if (newVideos.length > 0) {
    console.log(`새 영상 ${newVideos.length}개: ${newVideos.map((video) => {
      return video.title;
    }).join(" / ")}`);
  }
  console.log(`이번 주 새 영상 ${releaseWeek.found}/${EXPECTED_PER_WEEK}개. 전체 ${videos.length}개를 저장했습니다.`);
};

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
