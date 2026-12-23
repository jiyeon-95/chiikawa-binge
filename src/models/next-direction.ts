import * as z from "zod/mini";

/** 아웃트로에 닿았을 때 넘어갈 방향. 목록이 최신순이라 newer 는 위쪽, older 는 아래쪽이다 */
export const NEXT_DIRECTION_VALUES = ["newer", "older"] as const;

export type NextDirection = (typeof NEXT_DIRECTION_VALUES)[number];

export const isNextDirection = (v: unknown): v is NextDirection => {
  return typeof v === "string" && (NEXT_DIRECTION_VALUES as readonly string[]).includes(v);
};

export const toNextDirection = (v: string | null | undefined): NextDirection | null => {
  return isNextDirection(v) ? v : null;
};

export const getOppositeDirection = (direction: NextDirection): NextDirection => {
  return direction === "newer" ? "older" : "newer";
};

export const NextDirectionSchema = z.enum(NEXT_DIRECTION_VALUES);
