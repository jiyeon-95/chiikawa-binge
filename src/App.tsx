import * as stylex from "@stylexjs/stylex";
import { type ChangeEvent, useMemo, useState } from "react";

import { Header } from "./components/Header";
import { PlayerSection } from "./components/PlayerSection";
import { SettingsPanel } from "./components/SettingsPanel";
import { VideoList } from "./components/VideoList";
import { STORAGE_KEYS } from "./constants/playlist";
import { useStoredState } from "./hooks/useStoredState";
import { useVideos } from "./hooks/useVideos";
import { parseSettings, parseSkipOverrides, parseWatchedIds, type Settings, SKIP_OFF } from "./models/settings";
import { findNextVideo, getPlayableVideos, getSkipSeconds, getVisibleVideos } from "./utils/playlist";
import { colors } from "./tokens.stylex";

const styles = stylex.create({
  page: {
    marginInline: "auto",
    maxWidth: 860,
    padding: 16,
  },
  status: {
    fontSize: 13,
    color: colors.muted,
    minHeight: "1.2em",
  },
  error: {
    color: colors.error,
  },
  toolbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: 13,
    color: colors.muted,
    marginBlock: 8,
  },
  toolbarLabel: {
    display: "flex",
    alignItems: "center",
    gap: 4,
  },
});

export const App = () => {
  const { state, reload } = useVideos();
  const [settings, setSettings] = useStoredState(STORAGE_KEYS.settings, parseSettings);
  const [overrides, setOverrides] = useStoredState(STORAGE_KEYS.overrides, parseSkipOverrides);
  const [watchedList, setWatchedList] = useStoredState(STORAGE_KEYS.watched, parseWatchedIds);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [unwatchedOnly, setUnwatchedOnly] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const videos = useMemo(() => {
    return state.status === "success" ? state.videos : [];
  }, [state]);
  const watchedIds = useMemo(() => {
    return new Set(watchedList);
  }, [watchedList]);
  const playable = useMemo(() => {
    return getPlayableVideos({ videos, hideExtras: settings.hideExtras });
  }, [videos, settings.hideExtras]);
  const visible = getVisibleVideos({ playable, watchedIds, unwatchedOnly, currentId });

  const currentVideo =
    videos.find((video) => {
      return video.id === currentId;
    }) ?? null;
  const skipAt = currentVideo
    ? getSkipSeconds({ video: currentVideo, overrides, defaultSkipSeconds: settings.skipSeconds })
    : null;
  const hasOverride = currentId !== null && overrides[currentId] !== undefined;

  const markWatched = (id: string) => {
    setWatchedList((prev) => {
      return prev.includes(id) ? prev : [...prev, id];
    });
  };

  /** 다음 영상으로 넘어갔으면 true */
  const playNext = (): boolean => {
    const next = findNextVideo({ list: playable, currentId, direction: settings.nextDirection });
    if (!next) {
      setNotice("더 넘어갈 영상이 없습니다.");
      return false;
    }
    setCurrentId(next.id);
    return true;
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

  const handleRefreshClick = () => {
    setNotice(null);
    reload();
  };

  const handleSettingsClick = () => {
    setSettingsOpen((prev) => {
      return !prev;
    });
  };

  const handleSettingsSave = (next: Settings) => {
    setSettings(next);
    setSettingsOpen(false);
    setNotice("설정을 저장했습니다.");
  };

  const handleUnwatchedOnlyChange = (event: ChangeEvent<HTMLInputElement>) => {
    setUnwatchedOnly(event.target.checked);
  };

  const handlePlay = (id: string) => {
    setNotice(null);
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

  const handleOutroReach = (): boolean => {
    if (currentId !== null) {
      markWatched(currentId);
    }
    return playNext();
  };

  const handleEnd = () => {
    if (currentId !== null) {
      markWatched(currentId);
    }
    playNext();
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

  const isError = notice === null && state.status === "error";
  const statusText = (() => {
    if (notice !== null) {
      return notice;
    }
    if (state.status === "loading") {
      return "불러오는 중...";
    }
    if (state.status === "error") {
      return state.message;
    }
    return state.lastNewVideoAt
      ? `마지막 새 영상 확인: ${new Date(state.lastNewVideoAt).toLocaleString("ko-KR")}`
      : "";
  })();

  return (
    <main {...stylex.props(styles.page)}>
      <Header onRefreshClick={handleRefreshClick} onSettingsClick={handleSettingsClick} />
      {settingsOpen && <SettingsPanel settings={settings} onSave={handleSettingsSave} />}
      <p {...stylex.props(styles.status, isError && styles.error)}>{statusText}</p>
      <PlayerSection
        video={currentVideo}
        skipAt={skipAt}
        hasOverride={hasOverride}
        onOutroReach={handleOutroReach}
        onEnd={handleEnd}
        onSkipAtChange={handleSkipAtChange}
        onSkipOff={handleSkipOff}
        onSkipReset={handleSkipReset}
      />
      <div {...stylex.props(styles.toolbar)}>
        <label {...stylex.props(styles.toolbarLabel)}>
          <input type="checkbox" checked={unwatchedOnly} onChange={handleUnwatchedOnlyChange} /> 안 본 것만
        </label>
        <span>{visible.length}개</span>
      </div>
      <VideoList
        videos={visible}
        currentId={currentId}
        watchedIds={watchedIds}
        onPlay={handlePlay}
        onWatchedToggle={handleWatchedToggle}
      />
    </main>
  );
};
