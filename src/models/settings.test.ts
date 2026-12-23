import { describe, expect, it } from "vitest";

import { DEFAULT_SETTINGS, DEFAULT_SKIP_SECONDS, parseSettings } from "./settings";

describe("parseSettings", () => {
  it("저장된 값이 없으면 기본값을 쓴다", () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
  });

  it("일부 필드만 잘못됐으면 그 필드만 기본값으로 되돌린다", () => {
    // Given
    const raw = { skipSeconds: -5, hideExtras: false, nextDirection: "sideways" };
    // When
    const settings = parseSettings(raw);
    // Then
    expect(settings).toEqual({ skipSeconds: DEFAULT_SKIP_SECONDS, hideExtras: false, nextDirection: "newer" });
  });
});
