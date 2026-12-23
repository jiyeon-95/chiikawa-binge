import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef } from "react";

const CHECK_INTERVAL_MS = 300;
// 아웃트로 시점보다 영상이 이만큼도 길지 않으면 건너뛰지 않는다 (짧은 예고편 등 보호)
const MIN_MARGIN_SECONDS = 3;

let apiPromise: Promise<void> | null = null;

// IFrame API 는 전역 콜백(onYouTubeIframeAPIReady)으로 준비를 알리므로 한 번만 불러 Promise 로 감싼다
const loadIframeApi = (): Promise<void> => {
  if (apiPromise) {
    return apiPromise;
  }
  apiPromise = new Promise((resolve) => {
    if (window.YT?.Player) {
      resolve();
      return;
    }
    window.onYouTubeIframeAPIReady = () => {
      resolve();
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    document.head.append(script);
  });
  return apiPromise;
};

declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface Options {
  containerRef: RefObject<HTMLDivElement | null>;
  videoId: string | null;
  /** 아웃트로 시작 시점(초). null 이면 건너뛰지 않는다 */
  skipAt: number | null;
  /** 아웃트로에 닿았을 때 호출한다. 다음 영상으로 넘어가지 않았으면 false 를 돌려주고, 그러면 재생을 멈춘다 */
  onOutroReach: () => boolean;
  onEnd: () => void;
}

export const useYouTubePlayer = ({ containerRef, videoId, skipAt, onOutroReach, onEnd }: Options) => {
  const playerRef = useRef<YT.Player | null>(null);
  const readyRef = useRef(false);
  // 같은 영상에서 아웃트로 넘기기를 한 번만 하도록, 이미 처리했거나 막아 둔 영상 id 를 기억한다
  const handledIdRef = useRef<string | null>(null);

  // interval · 플레이어 이벤트 안에서 최신 값을 읽기 위해 ref 로 둔다
  const latestRef = useRef({ videoId, skipAt, onOutroReach, onEnd });
  useLayoutEffect(() => {
    latestRef.current = { videoId, skipAt, onOutroReach, onEnd };
  });

  useEffect(() => {
    if (!videoId) {
      return;
    }
    handledIdRef.current = null;
    if (playerRef.current && readyRef.current) {
      playerRef.current.loadVideoById(videoId);
      return;
    }
    if (playerRef.current) {
      return;
    }
    let cancelled = false;
    loadIframeApi().then(() => {
      const container = containerRef.current;
      if (cancelled || !container || playerRef.current) {
        return;
      }
      // YT.Player 는 넘긴 요소를 iframe 으로 바꿔 끼우므로, React 가 관리하지 않는 자식 요소를 만들어 넘긴다
      const target = document.createElement("div");
      container.append(target);
      playerRef.current = new YT.Player(target, {
        videoId: latestRef.current.videoId ?? videoId,
        width: "100%",
        height: "100%",
        playerVars: { autoplay: 1, playsinline: 1, rel: 0, origin: window.location.origin },
        events: {
          onReady: (event) => {
            readyRef.current = true;
            const latestId = latestRef.current.videoId;
            // API 를 불러오는 사이에 다른 영상을 골랐으면 그 영상으로 바꾼다
            if (latestId && latestId !== videoId) {
              event.target.loadVideoById(latestId);
              return;
            }
            event.target.playVideo();
          },
          onStateChange: (event) => {
            if (event.data === YT.PlayerState.ENDED) {
              latestRef.current.onEnd();
            }
          },
        },
      });
    });
    return () => {
      cancelled = true;
    };
  }, [containerRef, videoId]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const player = playerRef.current;
      const { videoId: currentId, skipAt: currentSkipAt } = latestRef.current;
      if (!player || !readyRef.current || !currentId || currentSkipAt === null) {
        return;
      }
      if (handledIdRef.current === currentId || player.getPlayerState() !== YT.PlayerState.PLAYING) {
        return;
      }
      const duration = player.getDuration();
      if (duration && duration < currentSkipAt + MIN_MARGIN_SECONDS) {
        return;
      }
      if (player.getCurrentTime() >= currentSkipAt) {
        handledIdRef.current = currentId;
        const moved = latestRef.current.onOutroReach();
        if (!moved) {
          player.pauseVideo();
        }
      }
    }, CHECK_INTERVAL_MS);
    return () => {
      window.clearInterval(timer);
    };
  }, []);

  const getCurrentTime = useCallback((): number | null => {
    return readyRef.current && playerRef.current ? playerRef.current.getCurrentTime() : null;
  }, []);

  /** 지금 영상에서는 아웃트로 넘기기를 하지 않는다 (「지금 위치부터 아웃트로」로 시점을 정한 직후 등) */
  const suppressSkip = useCallback(() => {
    handledIdRef.current = latestRef.current.videoId;
  }, []);

  /** 지금 영상에서 아웃트로 넘기기를 다시 켠다 */
  const allowSkip = useCallback(() => {
    handledIdRef.current = null;
  }, []);

  return { getCurrentTime, suppressSkip, allowSkip };
};
