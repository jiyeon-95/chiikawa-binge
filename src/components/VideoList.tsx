import * as stylex from "@stylexjs/stylex";
import { useLayoutEffect, useRef } from "react";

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
  /** 목록을 처음 그릴 때 맨 위에 보여 줄 영상. null 이면 첫 영상부터 보여 준다 */
  startId: string | null;
  currentId: string | null;
  watchedIds: ReadonlySet<string>;
  onPlay: (id: string) => void;
}

export const VideoList = ({ videos, startId, currentId, watchedIds, onPlay }: Props) => {
  const listRef = useRef<HTMLUListElement>(null);
  const startRowRef = useRef<HTMLLIElement>(null);

  // 처음 그릴 때만 옮긴다. 보는 동안 따라 옮기면 목록을 둘러보던 위치를 잃는다
  useLayoutEffect(() => {
    const list = listRef.current;
    const row = startRowRef.current;
    if (list && row) {
      list.scrollTop += row.getBoundingClientRect().top - list.getBoundingClientRect().top;
    }
  }, []);

  const handlePlayClick = (id: string) => () => {
    onPlay(id);
  };

  return (
    <ul ref={listRef} {...stylex.props(styles.list)}>
      {videos.length === 0 && <li {...stylex.props(styles.empty)}>안 본 영상이 없어요</li>}
      {videos.map((video) => {
        const current = video.id === currentId;
        const watched = watchedIds.has(video.id) && !current;
        return (
          <li key={video.id} ref={video.id === startId ? startRowRef : undefined}>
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
