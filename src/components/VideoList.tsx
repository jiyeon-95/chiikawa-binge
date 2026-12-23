import * as stylex from "@stylexjs/stylex";

import type { Video } from "../models/video";
import { formatDate } from "../utils/format";
import { colors, radii } from "../tokens.stylex";

const styles = stylex.create({
  list: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    display: "grid",
    gap: 8,
  },
  item: {
    display: "flex",
    alignItems: "stretch",
    gap: 4,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.line,
    borderRadius: radii.md,
    overflow: "hidden",
  },
  current: {
    borderColor: colors.accent,
  },
  play: {
    flex: 1,
    display: "flex",
    gap: 10,
    alignItems: "center",
    textAlign: "left",
    borderWidth: 0,
    padding: 6,
    backgroundColor: "transparent",
    color: colors.fg,
    minWidth: 0,
    cursor: "pointer",
  },
  watchedPlay: {
    opacity: 0.55,
  },
  thumbnail: {
    width: 120,
    aspectRatio: "16 / 9",
    objectFit: "cover",
    borderRadius: radii.sm,
    flexShrink: 0,
    backgroundColor: colors.line,
  },
  text: {
    display: "grid",
    gap: 2,
    minWidth: 0,
  },
  title: {
    fontSize: 14,
    overflow: "hidden",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
  },
  meta: {
    fontSize: 12,
    color: colors.muted,
  },
  watchToggle: {
    borderWidth: 0,
    borderLeftWidth: 1,
    borderLeftStyle: "solid",
    borderLeftColor: colors.line,
    backgroundColor: "transparent",
    fontSize: 12,
    color: colors.muted,
    minWidth: 56,
    cursor: "pointer",
  },
  watchedToggle: {
    color: colors.accent,
  },
});

interface Props {
  videos: Video[];
  currentId: string | null;
  watchedIds: ReadonlySet<string>;
  onPlay: (id: string) => void;
  onWatchedToggle: (id: string) => void;
}

export const VideoList = ({ videos, currentId, watchedIds, onPlay, onWatchedToggle }: Props) => {
  const handlePlayClick = (id: string) => () => {
    onPlay(id);
  };

  const handleWatchedToggleClick = (id: string) => () => {
    onWatchedToggle(id);
  };

  return (
    <ul {...stylex.props(styles.list)}>
      {videos.map((video) => {
        const watched = watchedIds.has(video.id);
        return (
          <li key={video.id} {...stylex.props(styles.item, video.id === currentId && styles.current)}>
            <button type="button" onClick={handlePlayClick(video.id)} {...stylex.props(styles.play, watched && styles.watchedPlay)}>
              <img
                loading="lazy"
                alt=""
                src={`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`}
                {...stylex.props(styles.thumbnail)}
              />
              <span {...stylex.props(styles.text)}>
                <span {...stylex.props(styles.title)}>{video.title}</span>
                <span {...stylex.props(styles.meta)}>{formatDate(video.publishedAt)}</span>
              </span>
            </button>
            <button
              type="button"
              onClick={handleWatchedToggleClick(video.id)}
              {...stylex.props(styles.watchToggle, watched && styles.watchedToggle)}
            >
              {watched ? "✓ 봤음" : "안 봄"}
            </button>
          </li>
        );
      })}
    </ul>
  );
};
