export const PLAYLIST_ID = "PLsmaUhkCwW3q5q46uc9So2b4D-pZqVZOV";

export const VIDEOS_URL = `${import.meta.env.BASE_URL}videos.json`;

export const STORAGE_KEYS = {
  // 예전 키(yl.settings)에는 사용자가 고르지 않은 기본값(60초)도 저장되어 있어 읽지 않는다
  settings: "yl.userSettings",
  sortOrder: "yl.sortOrder",
  overrides: `yl.skipOverrides.${PLAYLIST_ID}`,
  watched: `yl.watched.${PLAYLIST_ID}`,
} as const;
