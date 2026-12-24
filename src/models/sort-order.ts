import * as z from "zod/mini";

/** 목록 순서. newest 는 최신순, oldest 는 올린순(1화부터) */
export const SORT_ORDER_VALUES = ["newest", "oldest"] as const;

export type SortOrder = (typeof SORT_ORDER_VALUES)[number];

export const DEFAULT_SORT_ORDER: SortOrder = "newest";

export const SORT_ORDER_LABELS: Record<SortOrder, string> = {
  newest: "최신순",
  oldest: "올린순",
};

export const getOppositeSortOrder = (sortOrder: SortOrder): SortOrder => {
  return sortOrder === "newest" ? "oldest" : "newest";
};

export const SortOrderSchema = z.enum(SORT_ORDER_VALUES);

export const parseSortOrder = (raw: unknown): SortOrder => {
  return SortOrderSchema.safeParse(raw).data ?? DEFAULT_SORT_ORDER;
};
