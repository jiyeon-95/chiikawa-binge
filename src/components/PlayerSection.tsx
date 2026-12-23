import * as stylex from "@stylexjs/stylex";
import { useEffect, useRef, useState } from "react";

import { useYouTubePlayer } from "../hooks/useYouTubePlayer";
import type { Video } from "../models/video";
import { Button } from "./Button";
import { MoreIcon, NextIcon, PreviousIcon } from "./icons";
import { InfoRow } from "./InfoRow";
import { VideoMenuDialog } from "./VideoMenuDialog";

const styles = stylex.create({
  section: {
    flexShrink: 0,
  },
  hidden: {
    display: "none",
  },
  playerWrap: {
    // YT.Player 가 끼워 넣는 iframe 이 flex 아이템이 되어 width/height 100% 로 꽉 찬다
    display: "flex",
    width: "100%",
    aspectRatio: "16 / 9",
    backgroundColor: "#000",
  },
});

interface MenuState {
  videoId: string;
  openedAt: number | null;
}

interface Props {
  video: Video | null;
  previousVideo: Video | null;
  nextVideo: Video | null;
  skipAt: number | null;
  hasOverride: boolean;
  watched: boolean;
  onPlay: (id: string) => void;
  onOutroReach: () => void;
  onEnd: () => void;
  onSkipAtChange: (seconds: number) => void;
  onSkipOff: () => void;
  onSkipReset: () => void;
  onWatchedToggle: (id: string) => void;
}

export const PlayerSection = ({
  video,
  previousVideo,
  nextVideo,
  skipAt,
  hasOverride,
  watched,
  onPlay,
  onOutroReach,
  onEnd,
  onSkipAtChange,
  onSkipOff,
  onSkipReset,
  onWatchedToggle,
}: Props) => {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState<MenuState | null>(null);
  const videoId = video?.id ?? null;
  const { getCurrentTime, suppressSkip, allowSkip } = useYouTubePlayer({
    containerRef,
    videoId,
    skipAt,
    onOutroReach,
    onEnd,
  });

  // 가로로 돌린 휴대폰처럼 화면이 낮으면 페이지 전체가 스크롤되므로, 영상을 고르면 플레이어로 올라간다
  useEffect(() => {
    if (videoId) {
      sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [videoId]);

  const handlePreviousClick = () => {
    if (previousVideo) {
      onPlay(previousVideo.id);
    }
  };

  const handleNextClick = () => {
    if (nextVideo) {
      onPlay(nextVideo.id);
    }
  };

  const handleMoreClick = () => {
    if (videoId) {
      setMenu({ videoId, openedAt: getCurrentTime() });
    }
  };

  const handleMenuClose = () => {
    setMenu(null);
  };

  const handleSkipHereClick = () => {
    if (!menu || menu.openedAt === null) {
      return;
    }
    // 지금 위치를 아웃트로 시작으로 저장하면 곧바로 넘어가 버리므로, 이 영상에서는 넘기지 않는다
    suppressSkip();
    onSkipAtChange(Math.floor(menu.openedAt));
    setMenu(null);
  };

  const handleSkipOffClick = () => {
    allowSkip();
    onSkipOff();
    setMenu(null);
  };

  const handleSkipResetClick = () => {
    allowSkip();
    onSkipReset();
    setMenu(null);
  };

  const handleWatchedToggleClick = () => {
    if (videoId) {
      onWatchedToggle(videoId);
    }
    setMenu(null);
  };

  // 플레이어 iframe 을 유지하려고 영상이 없을 때도 요소는 남겨 두고 숨기기만 한다
  return (
    <section ref={sectionRef} aria-label="재생" {...stylex.props(styles.section, !video && styles.hidden)}>
      <div ref={containerRef} {...stylex.props(styles.playerWrap)} />
      {video && (
        <InfoRow
          title={video.displayTitle}
          sub={nextVideo ? `다음: ${nextVideo.displayTitle}` : "마지막 영상이에요"}
        >
          <Button variant="icon" aria-label="이전 영상" disabled={!previousVideo} onClick={handlePreviousClick}>
            <PreviousIcon />
          </Button>
          <Button variant="icon" aria-label="다음 영상" disabled={!nextVideo} onClick={handleNextClick}>
            <NextIcon />
          </Button>
          <Button variant="icon" aria-label="더보기" onClick={handleMoreClick}>
            <MoreIcon />
          </Button>
        </InfoRow>
      )}
      {/* 메뉴를 열어 둔 사이 다음 영상으로 넘어가면, 앞 영상의 재생 위치가 쓰이지 않도록 메뉴를 닫는다 */}
      {video && menu?.videoId === video.id && (
        <VideoMenuDialog
          video={video}
          openedAt={menu.openedAt}
          skipAt={skipAt}
          hasOverride={hasOverride}
          watched={watched}
          onSkipHereClick={handleSkipHereClick}
          onSkipOffClick={handleSkipOffClick}
          onSkipResetClick={handleSkipResetClick}
          onWatchedToggleClick={handleWatchedToggleClick}
          onClose={handleMenuClose}
        />
      )}
    </section>
  );
};
