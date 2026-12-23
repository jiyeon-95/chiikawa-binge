import * as stylex from "@stylexjs/stylex";

import type { Video } from "../models/video";
import { formatDate } from "../utils/format";
import { colors, radii } from "../tokens.stylex";
import { CheckIcon } from "./icons";

const LOW_SCREEN = "@media (max-height: 500px)";

const styles = stylex.create({
  list: {
    flex: 1,
    minHeight: 0,
    overflowY: { default: "auto", [LOW_SCREEN]: "visible" },
    listStyle: "none",
    margin: 0,
    paddingTop: 0,
    paddingBottom: 20,
    paddingInline: 10,
  },
  row: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    width: "100%",
    padding: 8,
    borderWidth: 0,
    borderRadius: 16,
    textAlign: "left",
    backgroundColor: { default: "transparent", ":hover": colors.hover },
    color: colors.fg,
    cursor: "pointer",
    outline: { default: "none", ":focus-visible": `2px solid ${colors.accent}` },
    outlineOffset: -2,
  },
  currentRow: {
    backgroundColor: colors.soft,
  },
  thumbnail: {
    width: 116,
    aspectRatio: "16 / 9",
    objectFit: "cover",
    borderRadius: radii.sm,
    flexShrink: 0,
    backgroundColor: colors.placeholder,
  },
  watchedThumbnail: {
    opacity: 0.55,
  },
  text: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    display: "block",
    fontSize: 16,
    fontWeight: 600,
  },
  currentTitle: {
    color: colors.accent,
  },
  watchedTitle: {
    color: colors.muted,
    fontWeight: 500,
  },
  meta: {
    display: "block",
    marginTop: 2,
    fontSize: 13,
    color: colors.muted,
  },
  check: {
    display: "flex",
    flexShrink: 0,
    marginRight: 4,
    color: colors.muted,
  },
  empty: {
    paddingBlock: 34,
    textAlign: "center",
    color: colors.muted,
  },
});

interface Props {
  videos: Video[];
  currentId: string | null;
  watchedIds: ReadonlySet<string>;
  onPlay: (id: string) => void;
}

export const VideoList = ({ videos, currentId, watchedIds, onPlay }: Props) => {
  const handlePlayClick = (id: string) => () => {
    onPlay(id);
  };

  return (
    <ul {...stylex.props(styles.list)}>
      {videos.length === 0 && <li {...stylex.props(styles.empty)}>안 본 영상이 없어요</li>}
      {videos.map((video) => {
        const current = video.id === currentId;
        const watched = watchedIds.has(video.id) && !current;
        return (
          <li key={video.id}>
            <button
              type="button"
              aria-current={current || undefined}
              onClick={handlePlayClick(video.id)}
              {...stylex.props(styles.row, current && styles.currentRow)}
            >
              <img
                loading="lazy"
                alt=""
                src={`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`}
                {...stylex.props(styles.thumbnail, watched && styles.watchedThumbnail)}
              />
              <span {...stylex.props(styles.text)}>
                <span
                  {...stylex.props(styles.title, current && styles.currentTitle, watched && styles.watchedTitle)}
                >
                  {video.displayTitle}
                </span>
                <span {...stylex.props(styles.meta)}>
                  {formatDate(video.publishedAt)}
                  {current && " · 재생 중"}
                  {watched && " · 봤음"}
                </span>
              </span>
              {watched && (
                <span {...stylex.props(styles.check)}>
                  <CheckIcon />
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
};
