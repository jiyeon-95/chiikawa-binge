import * as z from "zod/mini";

export const VideoRecordSchema = z.object({
  id: z.string(),
  title: z.string(),
  publishedAt: z.string(),
});

/** scripts/fetch-playlist.mjs 가 만드는 public/videos.json 의 모양 */
export const VideosFileSchema = z.object({
  lastNewVideoAt: z.nullable(z.string()),
  videos: z.array(VideoRecordSchema),
});

export type VideoRecord = z.infer<typeof VideoRecordSchema>;
export type VideosFile = z.infer<typeof VideosFileSchema>;

export interface Video extends VideoRecord {
  /** 제목의 "N화" 에서 뽑은 번호. 본편이 아니면 null */
  episode: number | null;
  /** 목록에 보여 줄 짧은 제목. 본편이면 "267화 샘솟는 곳 3", 아니면 원래 제목 */
  displayTitle: string;
}

export const getEpisodeNumber = (title: string): number | null => {
  const match = title.match(/(\d+)화/);
  return match ? Number(match[1]) : null;
};

// 본편 제목은 모두 "[전편공개]먼작귀(먼가 작고 귀여운 녀석) 267화_샘솟는 곳 3" 모양이라 앞부분을 뺀다
export const getDisplayTitle = (title: string): string => {
  const match = title.match(/(\d+)화[_\s]*(.*)$/);
  return match ? `${match[1]}화 ${match[2]}`.trim() : title;
};

export const toVideo = (record: VideoRecord): Video => {
  return { ...record, episode: getEpisodeNumber(record.title), displayTitle: getDisplayTitle(record.title) };
};

export const getYear = (video: Video): string => {
  return video.publishedAt.slice(0, 4);
};

export const isEpisode = (video: Video): boolean => {
  return video.episode !== null;
};

// 같은 날 여러 화가 함께 올라온 경우(1~11화 등)가 있어, 날짜가 같으면 화 번호로 정렬한다
export const compareNewestFirst = (a: Video, b: Video): number => {
  const dayA = a.publishedAt.slice(0, 10);
  const dayB = b.publishedAt.slice(0, 10);
  if (dayA !== dayB) {
    return dayA < dayB ? 1 : -1;
  }
  const episodeA = a.episode ?? -1;
  const episodeB = b.episode ?? -1;
  if (episodeA !== episodeB) {
    return episodeB - episodeA;
  }
  return a.publishedAt < b.publishedAt ? 1 : -1;
};
