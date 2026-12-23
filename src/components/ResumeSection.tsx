import * as stylex from "@stylexjs/stylex";

import type { NextDirection } from "../models/next-direction";
import type { Video } from "../models/video";
import type { ResumePoint } from "../utils/playlist";
import { colors } from "../tokens.stylex";
import { Button } from "./Button";
import { PlayIcon } from "./icons";
import { InfoRow } from "./InfoRow";

const styles = stylex.create({
  section: {
    flexShrink: 0,
  },
  // PlayerSection 의 플레이어와 같은 크기
  poster: {
    display: "block",
    position: "relative",
    width: "100%",
    aspectRatio: "16 / 9",
    padding: 0,
    borderWidth: 0,
    backgroundColor: colors.placeholder,
    cursor: "pointer",
    outline: { default: "none", ":focus-visible": `3px solid ${colors.accent}` },
    outlineOffset: -3,
  },
  image: {
    display: "block",
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  playMark: {
    position: "absolute",
    inset: 0,
    margin: "auto",
    display: "grid",
    placeItems: "center",
    width: 60,
    height: 60,
    borderRadius: "50%",
    backgroundColor: "rgba(28, 28, 31, 0.85)",
    color: "#ffffff",
  },
});

interface StartInfo {
  video: Video;
  title: string;
  sub: string;
  action: string;
}

const getStartInfo = ({
  latestVideo,
  resumePoint,
  direction,
}: {
  latestVideo: Video;
  resumePoint: ResumePoint | null;
  direction: NextDirection;
}): StartInfo => {
  // 이어보기는 안 본 화부터 최신 화까지 보는 기능이라, 이전 화 방향으로 넘길 때는 최신 화부터 시작한다
  if (direction === "older") {
    return { video: latestVideo, title: "최신 화부터 거꾸로 보기", sub: latestVideo.displayTitle, action: "재생" };
  }
  if (!resumePoint) {
    return { video: latestVideo, title: "최신 화까지 다 봤어요", sub: "새 영상은 목요일에 올라와요", action: "다시 보기" };
  }
  const { video, count } = resumePoint;
  return {
    video,
    title: `새 영상 ${count}편`,
    sub: video.episode === null ? video.displayTitle : `${video.episode}화부터 볼 차례예요`,
    action: "이어보기",
  };
};

interface Props {
  /** 목록을 불러오는 중이면 null. 자리만 잡아 둔다 */
  latestVideo: Video | null;
  resumePoint: ResumePoint | null;
  direction: NextDirection;
  onPlay: (id: string) => void;
}

/** 재생 전 화면. 재생을 시작해도 목록이 밀리지 않도록 PlayerSection 과 같은 높이를 차지한다 */
export const ResumeSection = ({ latestVideo, resumePoint, direction, onPlay }: Props) => {
  if (!latestVideo) {
    return (
      <section {...stylex.props(styles.section)}>
        <div {...stylex.props(styles.poster)} />
        <InfoRow title="불러오는 중..." sub="" />
      </section>
    );
  }

  const { video, title, sub, action } = getStartInfo({ latestVideo, resumePoint, direction });

  const handlePlayClick = () => {
    onPlay(video.id);
  };

  return (
    <section aria-label="이어보기" {...stylex.props(styles.section)}>
      <button
        type="button"
        aria-label={`${video.displayTitle} 재생`}
        onClick={handlePlayClick}
        {...stylex.props(styles.poster)}
      >
        <img alt="" src={`https://i.ytimg.com/vi/${video.id}/hq720.jpg`} {...stylex.props(styles.image)} />
        <span {...stylex.props(styles.playMark)}>
          <PlayIcon />
        </span>
      </button>
      <InfoRow title={title} sub={sub}>
        <Button variant="primary" pill onClick={handlePlayClick}>
          {action}
        </Button>
      </InfoRow>
    </section>
  );
};
