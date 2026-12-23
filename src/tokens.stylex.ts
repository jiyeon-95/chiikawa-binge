import * as stylex from "@stylexjs/stylex";

const DARK = "@media (prefers-color-scheme: dark)";

// src/global.css 의 body 배경·글자색과 같은 값이다. 바꿀 때 함께 바꾼다
export const colors = stylex.defineVars({
  bg: { default: "#fafafa", [DARK]: "#141414" },
  fg: { default: "#1a1a1a", [DARK]: "#ececec" },
  muted: { default: "#6b6b6b", [DARK]: "#9a9a9a" },
  card: { default: "#ffffff", [DARK]: "#1f1f1f" },
  line: { default: "#e3e3e3", [DARK]: "#333333" },
  accent: "#e0457b",
  error: "#d93025",
});

export const radii = stylex.defineVars({
  sm: "8px",
  md: "12px",
});
