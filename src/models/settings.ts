import * as z from "zod/mini";

import { NextDirectionSchema } from "./next-direction";

export const DEFAULT_SKIP_SECONDS = 65;

// localStorage 값은 예전 버전이 남긴 것일 수 있어, 필드마다 잘못되면 기본값으로 되돌린다
export const SettingsSchema = z.object({
  skipSeconds: z.catch(z.number().check(z.positive()), DEFAULT_SKIP_SECONDS),
  hideExtras: z.catch(z.boolean(), true),
  nextDirection: z.catch(NextDirectionSchema, "newer"),
});

export type Settings = z.infer<typeof SettingsSchema>;

export const DEFAULT_SETTINGS: Settings = {
  skipSeconds: DEFAULT_SKIP_SECONDS,
  hideExtras: true,
  nextDirection: "newer",
};

export const parseSettings = (raw: unknown): Settings => {
  return SettingsSchema.safeParse(raw).data ?? DEFAULT_SETTINGS;
};

/** 영상별 아웃트로 시점(초). SKIP_OFF 면 그 영상은 건너뛰지 않는다 */
export const SKIP_OFF = -1;

export const SkipOverridesSchema = z.record(z.string(), z.number());

export type SkipOverrides = z.infer<typeof SkipOverridesSchema>;

export const parseSkipOverrides = (raw: unknown): SkipOverrides => {
  return SkipOverridesSchema.safeParse(raw).data ?? {};
};

export const parseWatchedIds = (raw: unknown): string[] => {
  return z.array(z.string()).safeParse(raw).data ?? [];
};
