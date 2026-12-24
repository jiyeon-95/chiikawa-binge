import * as stylex from "@stylexjs/stylex";
import { useMemo, useState } from "react";

import { Button } from "./components/Button";
import { FilterBar } from "./components/FilterBar";
import { Header } from "./components/Header";
import { PlayerSection } from "./components/PlayerSection";
import { ResumeSection } from "./components/ResumeSection";
import { SettingsDialog } from "./components/SettingsDialog";
import { VideoList } from "./components/VideoList";
import { STORAGE_KEYS } from "./constants/playlist";
import { useStoredState } from "./hooks/useStoredState";
import { useVideos } from "./hooks/useVideos";
import { getOppositeDirection } from "./models/next-direction";
import { parseSettings, parseSkipOverrides, parseWatchedIds, type Settings, SKIP_OFF } from "./models/settings";
import { parseSortOrder } from "./models/sort-order";
import {
  findNextVideo,
  findResumePoint,
  getPlayableVideos,
  getSkipSeconds,
  getVisibleVideos,
  sortVideos,
} from "./utils/playlist";
import { colors } from "./tokens.stylex";

// 화면이 낮으면(가로로 돌린 휴대폰) 고정 플레이어가 목록을 다 가리므로 페이지 전체를 스크롤한다
const LOW_SCREEN = "@media (max-height: 500px)";

const styles = stylex.create({
  page: {
    display: "flex",
    flexDirection: "column",
    maxWidth: 560,
    height: { default: "100dvh", [LOW_SCREEN]: "auto" },
    minHeight: "100%",
    marginInline: "auto",
    backgroundColor: colors.bg,
  },
  status: {
    display: "grid",
    justifyItems: "center",
    gap: 14,
    paddingBlock: 40,
    paddingInline: 18,
    textAlign: "center",
    color: colors.muted,
  },
  message: {
    margin: 0,
  },
  error: {
    color: colors.error,
  },
});

export const App = () => {
  const { state, reload } = useVideos();
  const [settings, setSettings] = useStoredState(STORAGE_KEYS.settings, parseSettings);
  const [sortOrder, setSortOrder] = useStoredState(STORAGE_KEYS.sortOrder, parseSortOrder);
  const [overrides, setOverrides] = useStoredState(STORAGE_KEYS.overrides, parseSkipOverrides);
  const [watchedList, setWatchedList] = useStoredState(STORAGE_KEYS.watched, parseWatchedIds);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [unwatchedOnly, setUnwatchedOnly] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const videos = useMemo(() => {
    return state.status === "success" ? state.videos : [];
  }, [state]);
  const watchedIds = useMemo(() => {
    return new Set(watchedList);
  }, [watchedList]);
  const playable = useMemo(() => {
    return getPlayableVideos({ videos, hideExtras: settings.hideExtras });
  }, [videos, settings.hideExtras]);
  const sorted = useMemo(() => {
    return sortVideos({ videos: playable, sortOrder });
  }, [playable, sortOrder]);
  const resumePoint = findResumePoint({ playable, watchedIds, sortOrder });

  const currentVideo =
    videos.find((video) => {
      return video.id === currentId;
    }) ?? null;
  // 올린순은 이어 볼 화가 목록 한참 아래에 있을 수 있어 그 위치부터 보여 준다
  const listStartId = sortOrder === "oldest" ? (currentId ?? resumePoint?.video.id ?? null) : null;
  const visible = getVisibleVideos({ playable: sorted, watchedIds, unwatchedOnly, currentId });
  const skipAt = currentVideo
    ? getSkipSeconds({ video: currentVideo, overrides, defaultSkipSeconds: settings.skipSeconds })
    : null;
  const nextVideo = findNextVideo({ list: playable, currentId, direction: settings.nextDirection });
  const previousVideo = findNextVideo({
    list: playable,
    currentId,
    direction: getOppositeDirection(settings.nextDirection),
  });
  const showsStart = currentId === null && (state.status === "loading" || playable.length > 0);
  const hasOverride = currentId !== null && overrides[currentId] !== undefined;

  const markWatched = (id: string) => {
    setWatchedList((prev) => {
      return prev.includes(id) ? prev : [...prev, id];
    });
  };

  const setOverride = (value: number | undefined) => {
    if (currentId === null) {
      return;
    }
    setOverrides((prev) => {
      const { [currentId]: _removed, ...rest } = prev;
      return value === undefined ? rest : { ...rest, [currentId]: value };
    });
  };

  const handleSettingsClick = () => {
    setSettingsOpen(true);
  };

  const handleSettingsClose = () => {
    setSettingsOpen(false);
  };

  const handleSettingsSave = (next: Settings) => {
    setSettings(next);
    setSettingsOpen(false);
  };

  const handlePlay = (id: string) => {
    setCurrentId(id);
  };

  const handleWatchedToggle = (id: string) => {
    setWatchedList((prev) => {
      return prev.includes(id)
        ? prev.filter((watchedId) => {
            return watchedId !== id;
          })
        : [...prev, id];
    });
  };

  // 아웃트로에 닿았을 때와 영상이 끝났을 때 같은 일을 한다. 다음 영상이 없으면 아웃트로까지 그대로 재생된다
  const handleVideoFinish = () => {
    if (currentId !== null) {
      markWatched(currentId);
    }
    if (nextVideo) {
      setCurrentId(nextVideo.id);
    }
  };

  const handleSkipAtChange = (seconds: number) => {
    setOverride(seconds);
  };

  const handleSkipOff = () => {
    setOverride(SKIP_OFF);
  };

  const handleSkipReset = () => {
    setOverride(undefined);
  };

  return (
    <main {...stylex.props(styles.page)}>
      <Header onSettingsClick={handleSettingsClick} />
      {showsStart && (
        <ResumeSection
          playable={playable}
          resumePoint={resumePoint}
          sortOrder={sortOrder}
          direction={settings.nextDirection}
          onPlay={handlePlay}
        />
      )}
      <PlayerSection
        video={currentVideo}
        previousVideo={previousVideo}
        nextVideo={nextVideo}
        skipAt={skipAt}
        hasOverride={hasOverride}
        watched={currentId !== null && watchedIds.has(currentId)}
        onPlay={handlePlay}
        onOutroReach={handleVideoFinish}
        onEnd={handleVideoFinish}
        onSkipAtChange={handleSkipAtChange}
        onSkipOff={handleSkipOff}
        onSkipReset={handleSkipReset}
        onWatchedToggle={handleWatchedToggle}
      />
      {state.status === "error" && (
        <div {...stylex.props(styles.status)}>
          <p {...stylex.props(styles.message, styles.error)}>{state.message}</p>
          <Button onClick={reload}>다시 시도</Button>
        </div>
      )}
      {state.status === "success" && (
        <>
          <FilterBar
            sortOrder={sortOrder}
            unwatchedOnly={unwatchedOnly}
            onSortOrderChange={setSortOrder}
            onUnwatchedOnlyChange={setUnwatchedOnly}
          />
          {/* 순서나 필터를 바꾸면 목록을 새로 그려 처음 위치로 되돌린다 */}
          <VideoList
            key={`${sortOrder}-${unwatchedOnly}`}
            videos={visible}
            startId={listStartId}
            currentId={currentId}
            watchedIds={watchedIds}
            onPlay={handlePlay}
          />
        </>
      )}
      {settingsOpen && (
        <SettingsDialog
          settings={settings}
          lastNewVideoAt={state.status === "success" ? state.lastNewVideoAt : null}
          onSave={handleSettingsSave}
          onClose={handleSettingsClose}
        />
      )}
    </main>
  );
};
