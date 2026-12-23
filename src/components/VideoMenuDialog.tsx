import * as stylex from "@stylexjs/stylex";

import { PLAYLIST_ID } from "../constants/playlist";
import type { Video } from "../models/video";
import { formatSeconds } from "../utils/format";
import { colors, radii } from "../tokens.stylex";
import { Button } from "./Button";
import { Dialog } from "./Dialog";

const styles = stylex.create({
  info: {
    margin: 0,
    fontSize: 13,
    color: colors.muted,
  },
  link: {
    display: "grid",
    placeItems: "center",
    minHeight: 44,
    borderRadius: radii.md,
    backgroundColor: colors.soft,
    color: colors.fg,
    textDecoration: "none",
  },
});

interface Props {
  video: Video;
  /** 메뉴를 연 순간의 재생 위치(초). 플레이어가 준비되지 않았으면 null */
  openedAt: number | null;
  skipAt: number | null;
  hasOverride: boolean;
  watched: boolean;
  onSkipHereClick: () => void;
  onSkipOffClick: () => void;
  onSkipResetClick: () => void;
  onWatchedToggleClick: () => void;
  onClose: () => void;
}

export const VideoMenuDialog = ({
  video,
  openedAt,
  skipAt,
  hasOverride,
  watched,
  onSkipHereClick,
  onSkipOffClick,
  onSkipResetClick,
  onWatchedToggleClick,
  onClose,
}: Props) => {
  const skipInfo =
    skipAt === null
      ? "아웃트로를 건너뛰지 않음"
      : `아웃트로 시작 ${formatSeconds(skipAt)}${hasOverride ? " (이 영상만 따로 설정)" : ""}`;

  return (
    <Dialog title={video.displayTitle} onClose={onClose}>
      <p {...stylex.props(styles.info)}>{skipInfo}</p>
      {/* 0초로 저장하면 영상이 시작하자마자 넘어가므로 1초부터 보여 준다 */}
      {openedAt !== null && openedAt >= 1 && (
        <Button onClick={onSkipHereClick}>{formatSeconds(openedAt)}부터 아웃트로로 정하기</Button>
      )}
      {skipAt !== null && <Button onClick={onSkipOffClick}>이 영상은 건너뛰지 않기</Button>}
      {hasOverride && <Button onClick={onSkipResetClick}>아웃트로 기본값으로</Button>}
      <Button onClick={onWatchedToggleClick}>{watched ? "안 본 것으로 바꾸기" : "본 것으로 바꾸기"}</Button>
      <a
        href={`https://www.youtube.com/watch?v=${video.id}&list=${PLAYLIST_ID}`}
        target="_blank"
        rel="noopener"
        {...stylex.props(styles.link)}
      >
        유튜브에서 열기
      </a>
      <Button variant="primary" onClick={onClose}>
        닫기
      </Button>
    </Dialog>
  );
};
