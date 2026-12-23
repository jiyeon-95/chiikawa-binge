import { SKIP_OFF, type SkipOverrides } from "../models/settings";
import type { NextDirection } from "../models/next-direction";
import { isEpisode, type Video } from "../models/video";

export const getPlayableVideos = ({ videos, hideExtras }: { videos: Video[]; hideExtras: boolean }): Video[] => {
  return hideExtras ? videos.filter(isEpisode) : videos;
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
