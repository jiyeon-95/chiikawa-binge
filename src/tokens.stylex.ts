import * as stylex from "@stylexjs/stylex";

const DARK = "@media (prefers-color-scheme: dark)";

// backdrop · fg 는 src/global.css 의 body 배경·글자색과 같은 값이다. 바꿀 때 함께 바꾼다
export const colors = stylex.defineVars({
  backdrop: { default: "#f5f5f6", [DARK]: "#0e0e10" },
  bg: { default: "#ffffff", [DARK]: "#18181b" },
  soft: { default: "#f3f3f5", [DARK]: "#27272b" },
  hover: { default: "#f8f8f9", [DARK]: "#1f1f23" },
  placeholder: { default: "#e4e4e8", [DARK]: "#34343a" },
  fg: { default: "#1c1c1f", [DARK]: "#f4f4f5" },
  inverse: { default: "#ffffff", [DARK]: "#1c1c1f" },
  muted: { default: "#6c6c74", [DARK]: "#a5a5ae" },
  line: { default: "#eaeaed", [DARK]: "#2c2c31" },
  accent: { default: "#1f74c4", [DARK]: "#6db3f2" },
  error: { default: "#d93025", [DARK]: "#ff8a80" },
});

export const radii = stylex.defineVars({
  sm: "10px",
  md: "14px",
  lg: "18px",
  full: "999px",
});
