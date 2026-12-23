export const PLAYLIST_ID = "PLsmaUhkCwW3q5q46uc9So2b4D-pZqVZOV";

export const VIDEOS_URL = `${import.meta.env.BASE_URL}videos.json`;

export const STORAGE_KEYS = {
  settings: "yl.settings",
  overrides: `yl.skipOverrides.${PLAYLIST_ID}`,
  watched: `yl.watched.${PLAYLIST_ID}`,
} as const;
