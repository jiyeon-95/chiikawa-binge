import { describe, expect, it } from "vitest";

import { getDisplayTitle, toNewestFirstVideos } from "./video";

describe("getDisplayTitle", () => {
  it("본편은 화 번호와 에피소드 이름만 남긴다", () => {
    expect(getDisplayTitle("[전편공개]먼작귀(먼가 작고 귀여운 녀석) 267화_샘솟는 곳 3")).toBe("267화 샘솟는 곳 3");
  });

  it("본편이 아니면 원래 제목을 쓴다", () => {
    expect(getDisplayTitle("먼작귀 성우 인터뷰 공개!!")).toBe("먼작귀 성우 인터뷰 공개!!");
  });
});

describe("toNewestFirstVideos", () => {
  it("같은 영상이 두 번 들어 있으면 하나만 남기고 최신순으로 정렬한다", () => {
    // Given
    const episode155 = { id: "a", title: "155화_a", publishedAt: "2025-07-30T00:00:00Z" };
    const episode156 = { id: "b", title: "156화_b", publishedAt: "2025-08-07T00:00:00Z" };
    // When
    const videos = toNewestFirstVideos([episode155, episode156, episode155, episode156]);
    // Then
    expect(videos.map((video) => video.id)).toEqual(["b", "a"]);
  });
});
