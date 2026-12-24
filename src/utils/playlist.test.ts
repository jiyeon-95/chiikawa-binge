import { describe, expect, it } from "vitest";

import { SKIP_OFF } from "../models/settings";
import { compareNewestFirst, toVideo, type Video } from "../models/video";
import {
  findNextVideo,
  findResumePoint,
  getPlayableVideos,
  getSkipSeconds,
  getVisibleVideos,
  sortVideos,
} from "./playlist";

const baseVideo = (overrides: Partial<Video> & { title: string }): Video => {
  return toVideo({ id: overrides.title, publishedAt: "2026-12-24T00:00:00Z", ...overrides });
};

describe("compareNewestFirst", () => {
  it("날짜가 다르면 최근 영상이 앞에 온다", () => {
    // Given
    const older = baseVideo({ title: "1화_a", publishedAt: "2026-12-17T00:00:00Z" });
    const newer = baseVideo({ title: "3화_c", publishedAt: "2026-12-24T00:00:00Z" });
    // When
    const sorted = [older, newer].sort(compareNewestFirst);
    // Then
    expect(sorted.map((video) => video.title)).toEqual(["3화_c", "1화_a"]);
  });

  it("같은 날 올라온 영상은 업로드 시각과 관계없이 화 번호가 큰 쪽이 앞에 온다", () => {
    // Given
    const episode2 = baseVideo({ title: "2화_b", publishedAt: "2026-12-24T00:00:30Z" });
    const episode3 = baseVideo({ title: "3화_c", publishedAt: "2026-12-24T00:00:05Z" });
    // When
    const sorted = [episode2, episode3].sort(compareNewestFirst);
    // Then
    expect(sorted.map((video) => video.title)).toEqual(["3화_c", "2화_b"]);
  });
});

describe("getPlayableVideos", () => {
  it("hideExtras 면 제목에 N화가 없는 영상을 뺀다", () => {
    // Given
    const videos = [baseVideo({ title: "1화_a" }), baseVideo({ title: "혼잣말_1시간 ver." })];
    // When
    const playable = getPlayableVideos({ videos, hideExtras: true });
    // Then
    expect(playable.map((video) => video.title)).toEqual(["1화_a"]);
  });
});

describe("getVisibleVideos", () => {
  it("안 본 것만 볼 때도 지금 재생 중인 영상은 남긴다", () => {
    // Given
    const playable = [baseVideo({ title: "1화_a" }), baseVideo({ title: "2화_b" })];
    const watchedIds = new Set(["1화_a", "2화_b"]);
    // When
    const visible = getVisibleVideos({ playable, watchedIds, unwatchedOnly: true, currentId: "2화_b" });
    // Then
    expect(visible.map((video) => video.title)).toEqual(["2화_b"]);
  });
});

describe("findResumePoint", () => {
  // 최신순 목록: 4화, 3화, 2화, 1화
  const playable = ["4화_d", "3화_c", "2화_b", "1화_a"].map((title) => baseVideo({ title }));

  it("본 영상 중 가장 최신 화의 다음 화부터 이어 본다", () => {
    // Given
    const watchedIds = new Set(["2화_b"]);
    // When
    const point = findResumePoint({ playable, watchedIds, sortOrder: "newest" });
    // Then
    expect(point?.video.title).toBe("3화_c");
    expect(point?.count).toBe(2);
  });

  it("시청 기록이 없으면 최근 2편부터 시작한다", () => {
    // Given
    const watchedIds = new Set<string>();
    // When
    const point = findResumePoint({ playable, watchedIds, sortOrder: "newest" });
    // Then
    expect(point?.video.title).toBe("3화_c");
    expect(point?.count).toBe(2);
  });

  it("최신 화를 봤으면 이어 볼 영상이 없다", () => {
    expect(findResumePoint({ playable, watchedIds: new Set(["4화_d"]), sortOrder: "newest" })).toBeNull();
  });

  it("목록이 비어 있으면 이어 볼 영상이 없다", () => {
    expect(findResumePoint({ playable: [], watchedIds: new Set(), sortOrder: "newest" })).toBeNull();
  });
});

describe("findResumePoint - 올린순", () => {
  // 최신순 목록: 4화, 3화, 2화, 1화
  const playable = ["4화_d", "3화_c", "2화_b", "1화_a"].map((title) => baseVideo({ title }));

  it("시청 기록이 없으면 1화부터 전체를 본다", () => {
    // Given
    const watchedIds = new Set<string>();
    // When
    const point = findResumePoint({ playable, watchedIds, sortOrder: "oldest" });
    // Then
    expect(point?.video.title).toBe("1화_a");
    expect(point?.count).toBe(4);
  });

  it("최신 화를 이미 봤어도 안 본 영상 중 가장 먼저 올라온 화부터 본다", () => {
    // Given
    const watchedIds = new Set(["1화_a", "4화_d"]);
    // When
    const point = findResumePoint({ playable, watchedIds, sortOrder: "oldest" });
    // Then
    expect(point?.video.title).toBe("2화_b");
    expect(point?.count).toBe(2);
  });

  it("모두 봤으면 이어 볼 영상이 없다", () => {
    // Given
    const watchedIds = new Set(playable.map((video) => video.id));
    // When
    const point = findResumePoint({ playable, watchedIds, sortOrder: "oldest" });
    // Then
    expect(point).toBeNull();
  });
});

describe("sortVideos", () => {
  it("올린순이면 원래 목록은 그대로 두고 1화부터 나오는 목록을 만든다", () => {
    // Given
    const videos = [
      baseVideo({ title: "2화_b", publishedAt: "2026-01-01T00:00:00Z" }),
      baseVideo({ title: "1화_a", publishedAt: "2025-12-25T00:00:00Z" }),
    ];
    // When
    const sorted = sortVideos({ videos, sortOrder: "oldest" });
    // Then
    expect(sorted.map((video) => video.title)).toEqual(["1화_a", "2화_b"]);
    expect(videos[0]?.title).toBe("2화_b");
  });
});

describe("getSkipSeconds", () => {
  const episode = baseVideo({ title: "1화_a" });
  const extra = baseVideo({ title: "성우 인터뷰" });

  it("본편은 기본 아웃트로 시점을 쓴다", () => {
    expect(getSkipSeconds({ video: episode, overrides: {}, defaultSkipSeconds: 60 })).toBe(60);
  });

  it("본편이 아니면 건너뛰지 않는다", () => {
    expect(getSkipSeconds({ video: extra, overrides: {}, defaultSkipSeconds: 60 })).toBeNull();
  });

  it("영상별 시점이 있으면 그 값을 쓴다", () => {
    expect(getSkipSeconds({ video: episode, overrides: { [episode.id]: 72 }, defaultSkipSeconds: 60 })).toBe(72);
  });

  it("영상별로 건너뛰지 않기로 했으면 null 이다", () => {
    expect(getSkipSeconds({ video: episode, overrides: { [episode.id]: SKIP_OFF }, defaultSkipSeconds: 60 })).toBeNull();
  });
});

describe("findNextVideo", () => {
  // 최신순 목록: 3화, 2화, 1화
  const list = [baseVideo({ title: "3화_c" }), baseVideo({ title: "2화_b" }), baseVideo({ title: "1화_a" })];

  it("newer 면 목록 위쪽(다음 화)으로 간다", () => {
    expect(findNextVideo({ list, currentId: "2화_b", direction: "newer" })?.title).toBe("3화_c");
  });

  it("older 면 목록 아래쪽(이전 화)으로 간다", () => {
    expect(findNextVideo({ list, currentId: "2화_b", direction: "older" })?.title).toBe("1화_a");
  });

  it("가장 최신 화에서 newer 면 다음 영상이 없다", () => {
    expect(findNextVideo({ list, currentId: "3화_c", direction: "newer" })).toBeNull();
  });
});
