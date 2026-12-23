import { SKIP_OFF, type SkipOverrides } from "../models/settings";
import type { NextDirection } from "../models/next-direction";
import { getYear, isEpisode, type Video } from "../models/video";

// 매주 2편씩 올라온다. 시청 기록이 없으면 가장 최근에 올라온 만큼만 새 영상으로 본다
const FIRST_VISIT_COUNT = 2;

export const getPlayableVideos = ({ videos, hideExtras }: { videos: Video[]; hideExtras: boolean }): Video[] => {
  return hideExtras ? videos.filter(isEpisode) : videos;
};

export const getVisibleVideos = ({
  playable,
  year,
  watchedIds,
  unwatchedOnly,
  currentId,
}: {
  playable: Video[];
  year: string | null;
  watchedIds: ReadonlySet<string>;
  unwatchedOnly: boolean;
  currentId: string | null;
}): Video[] => {
  const inYear = playable.filter((video) => {
    return year === null || getYear(video) === year;
  });
  if (!unwatchedOnly) {
    return inYear;
  }
  // 지금 보는 영상은 봤음 처리돼도 목록에서 사라지지 않게 둔다
  return inYear.filter((video) => {
    return !watchedIds.has(video.id) || video.id === currentId;
  });
};

/** 목록에 있는 연도. 목록이 최신순이라 최근 연도가 앞에 온다 */
export const getYears = (videos: Video[]): string[] => {
  return [...new Set(videos.map(getYear))];
};

export interface ResumePoint {
  /** 이어보기를 시작할 영상 */
  video: Video;
  /** 시작할 영상부터 최신 화까지의 편 수 */
  count: number;
}

/** 본 영상 중 가장 최신 화의 다음 화. 최신 화까지 봤으면 null */
export const findResumePoint = ({
  playable,
  watchedIds,
}: {
  playable: Video[];
  watchedIds: ReadonlySet<string>;
}): ResumePoint | null => {
  const newestWatchedIndex = playable.findIndex((video) => {
    return watchedIds.has(video.id);
  });
  const count = newestWatchedIndex === -1 ? Math.min(FIRST_VISIT_COUNT, playable.length) : newestWatchedIndex;
  const video = playable[count - 1];
  return video ? { video, count } : null;
};

/** 아웃트로 시작 시점(초). 건너뛰지 않으면 null */
export const getSkipSeconds = ({
  video,
  overrides,
  defaultSkipSeconds,
}: {
  video: Video;
  overrides: SkipOverrides;
  defaultSkipSeconds: number;
}): number | null => {
  const override = overrides[video.id];
  if (override === SKIP_OFF) {
    return null;
  }
  if (override !== undefined) {
    return override;
  }
  return isEpisode(video) ? defaultSkipSeconds : null;
};

export const findNextVideo = ({
  list,
  currentId,
  direction,
}: {
  list: Video[];
  currentId: string | null;
  direction: NextDirection;
}): Video | null => {
  const index = list.findIndex((video) => {
    return video.id === currentId;
  });
  if (index === -1) {
    return null;
  }
  // 목록이 최신순이라 최신 방향은 위쪽(index - 1)이다
  const nextIndex = direction === "newer" ? index - 1 : index + 1;
  return list[nextIndex] ?? null;
};
