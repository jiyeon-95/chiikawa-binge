import { SKIP_OFF, type SkipOverrides } from "../models/settings";
import type { NextDirection } from "../models/next-direction";
import type { SortOrder } from "../models/sort-order";
import { isEpisode, type Video } from "../models/video";

// 매주 2편씩 올라온다. 시청 기록이 없으면 가장 최근에 올라온 만큼만 새 영상으로 본다
const FIRST_VISIT_COUNT = 2;

export const getPlayableVideos = ({ videos, hideExtras }: { videos: Video[]; hideExtras: boolean }): Video[] => {
  return hideExtras ? videos.filter(isEpisode) : videos;
};

/** 최신순 목록을 고른 순서로 바꾼다 */
export const sortVideos = ({ videos, sortOrder }: { videos: Video[]; sortOrder: SortOrder }): Video[] => {
  return sortOrder === "oldest" ? [...videos].reverse() : videos;
};

export const getVisibleVideos = ({
  playable,
  watchedIds,
  unwatchedOnly,
  currentId,
}: {
  playable: Video[];
  watchedIds: ReadonlySet<string>;
  unwatchedOnly: boolean;
  currentId: string | null;
}): Video[] => {
  if (!unwatchedOnly) {
    return playable;
  }
  // 지금 보는 영상은 봤음 처리돼도 목록에서 사라지지 않게 둔다
  return playable.filter((video) => {
    return !watchedIds.has(video.id) || video.id === currentId;
  });
};

export interface ResumePoint {
  /** 이어보기를 시작할 영상 */
  video: Video;
  /** 이어 볼 영상 수 */
  count: number;
}

/**
 * 이어보기를 시작할 지점. 이어 볼 영상이 없으면 null
 * - 최신순: 본 영상 중 가장 최신 화의 다음 화
 * - 올린순: 안 본 영상 중 가장 먼저 올라온 화
 */
export const findResumePoint = ({
  playable,
  watchedIds,
  sortOrder,
}: {
  playable: Video[];
  watchedIds: ReadonlySet<string>;
  sortOrder: SortOrder;
}): ResumePoint | null => {
  if (sortOrder === "oldest") {
    const unwatched = playable.filter((video) => {
      return !watchedIds.has(video.id);
    });
    const oldestUnwatched = unwatched.at(-1);
    return oldestUnwatched ? { video: oldestUnwatched, count: unwatched.length } : null;
  }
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
