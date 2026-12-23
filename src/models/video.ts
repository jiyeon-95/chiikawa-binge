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
}

export const getEpisodeNumber = (title: string): number | null => {
  const match = title.match(/(\d+)화/);
  return match ? Number(match[1]) : null;
};

export const toVideo = (record: VideoRecord): Video => {
  return { ...record, episode: getEpisodeNumber(record.title) };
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
