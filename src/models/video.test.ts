import { describe, expect, it } from "vitest";

import { getDisplayTitle } from "./video";

describe("getDisplayTitle", () => {
  it("본편은 화 번호와 에피소드 이름만 남긴다", () => {
    expect(getDisplayTitle("[전편공개]먼작귀(먼가 작고 귀여운 녀석) 267화_샘솟는 곳 3")).toBe("267화 샘솟는 곳 3");
  });

  it("본편이 아니면 원래 제목을 쓴다", () => {
    expect(getDisplayTitle("먼작귀 성우 인터뷰 공개!!")).toBe("먼작귀 성우 인터뷰 공개!!");
  });
});
