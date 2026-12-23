import * as stylex from "@stylexjs/stylex";
import { useEffect, useRef } from "react";

import { PLAYLIST_ID } from "../constants/playlist";
import { useYouTubePlayer } from "../hooks/useYouTubePlayer";
import type { Video } from "../models/video";
import { formatSeconds } from "../utils/format";
import { colors, radii } from "../tokens.stylex";
import { Button } from "./Button";

const styles = stylex.create({
  section: {
    marginBottom: 16,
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
    borderRadius: radii.md,
    overflow: "hidden",
  },
  nowPlaying: {
    marginTop: 8,
    display: "grid",
    gap: 6,
  },
  title: {
    fontSize: 15,
  },
  skipRow: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
    fontSize: 13,
  },
  skipInfo: {
    color: colors.muted,
    marginRight: 4,
  },
  link: {
    fontSize: 13,
    color: colors.accent,
  },
});

interface Props {
  video: Video | null;
  skipAt: number | null;
  hasOverride: boolean;
  onOutroReach: () => boolean;
  onEnd: () => void;
  onSkipAtChange: (seconds: number) => void;
  onSkipOff: () => void;
  onSkipReset: () => void;
}

export const PlayerSection = ({
  video,
  skipAt,
  hasOverride,
  onOutroReach,
  onEnd,
  onSkipAtChange,
  onSkipOff,
  onSkipReset,
}: Props) => {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoId = video?.id ?? null;
  const { getCurrentTime, suppressSkip, allowSkip } = useYouTubePlayer({
    containerRef,
    videoId,
    skipAt,
    onOutroReach,
    onEnd,
  });

  useEffect(() => {
    if (videoId) {
      sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [videoId]);

  const handleSkipHereClick = () => {
    const currentTime = getCurrentTime();
    if (currentTime === null) {
      return;
    }
    // 지금 위치를 아웃트로 시작으로 저장하면 곧바로 넘어가 버리므로, 이 영상에서는 넘기지 않는다
    suppressSkip();
    onSkipAtChange(Math.floor(currentTime));
  };

  const handleSkipOffClick = () => {
    allowSkip();
    onSkipOff();
  };

  const handleSkipResetClick = () => {
    allowSkip();
    onSkipReset();
  };

  const skipInfo =
    skipAt === null
      ? "건너뛰지 않음"
      : `${formatSeconds(skipAt)}에 다음 영상으로${hasOverride ? " (이 영상만 따로 설정)" : ""}`;

  // 플레이어 iframe 을 유지하려고 영상이 없을 때도 요소는 남겨 두고 숨기기만 한다
  return (
    <section ref={sectionRef} {...stylex.props(styles.section, !video && styles.hidden)}>
      <div ref={containerRef} {...stylex.props(styles.playerWrap)} />
      {video && (
        <div {...stylex.props(styles.nowPlaying)}>
          <strong {...stylex.props(styles.title)}>{video.title}</strong>
          <div {...stylex.props(styles.skipRow)}>
            <span {...stylex.props(styles.skipInfo)}>{skipInfo}</span>
            <Button size="sm" onClick={handleSkipHereClick}>
              지금 위치부터 아웃트로
            </Button>
            <Button size="sm" onClick={handleSkipOffClick}>
              이 영상은 건너뛰지 않기
            </Button>
            {hasOverride && (
              <Button size="sm" onClick={handleSkipResetClick}>
                기본값으로
              </Button>
            )}
          </div>
          <a
            href={`https://www.youtube.com/watch?v=${video.id}&list=${PLAYLIST_ID}`}
            target="_blank"
            rel="noopener"
            {...stylex.props(styles.link)}
          >
            유튜브 앱에서 열기 ↗
          </a>
        </div>
      )}
    </section>
  );
};
