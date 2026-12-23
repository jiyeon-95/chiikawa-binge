import { useCallback, useEffect, useState } from "react";

import { VIDEOS_URL } from "../constants/playlist";
import { compareNewestFirst, toVideo, type Video, VideosFileSchema } from "../models/video";

type VideosState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; videos: Video[]; lastNewVideoAt: string | null };

const MISSING_FILE_MESSAGE =
  "목록 파일(videos.json)이 아직 없습니다. GitHub Actions 「재생목록 갱신」을 한 번 실행해 주세요.";

const fetchVideos = async (): Promise<VideosState> => {
  const response = await fetch(VIDEOS_URL, { cache: "no-cache" });
  if (!response.ok) {
    return { status: "error", message: MISSING_FILE_MESSAGE };
  }
  const parsed = VideosFileSchema.safeParse(await response.json());
  if (!parsed.success) {
    return { status: "error", message: "목록 파일(videos.json) 형식이 올바르지 않습니다." };
  }
  const videos = parsed.data.videos.map(toVideo).sort(compareNewestFirst);
  return { status: "success", videos, lastNewVideoAt: parsed.data.lastNewVideoAt };
};

export const useVideos = () => {
  const [state, setState] = useState<VideosState>({ status: "loading" });

  const reload = useCallback(async () => {
    setState({ status: "loading" });
    try {
      setState(await fetchVideos());
    } catch {
      setState({ status: "error", message: MISSING_FILE_MESSAGE });
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { state, reload };
};
