import * as stylex from "@stylexjs/stylex";
import type { ComponentPropsWithRef } from "react";

import { colors, radii } from "../tokens.stylex";

const styles = stylex.create({
  base: {
    borderWidth: 0,
    borderRadius: radii.md,
    minHeight: 44,
    paddingBlock: 0,
    paddingInline: 16,
    flexShrink: 0,
    whiteSpace: "nowrap",
    cursor: { default: "pointer", ":disabled": "default" },
    opacity: { default: 1, ":disabled": 0.3 },
    outline: { default: "none", ":focus-visible": `2px solid ${colors.accent}` },
    outlineOffset: -2,
  },
  soft: {
    backgroundColor: colors.soft,
    color: colors.fg,
  },
  primary: {
    backgroundColor: colors.fg,
    color: colors.inverse,
    fontWeight: 600,
  },
  icon: {
    display: "grid",
    placeItems: "center",
    width: 44,
    paddingInline: 0,
    borderRadius: radii.full,
    backgroundColor: { default: "transparent", ":hover:enabled": colors.soft },
    color: colors.fg,
  },
  pill: {
    borderRadius: radii.full,
  },
});

interface Props extends Omit<ComponentPropsWithRef<"button">, "className" | "style"> {
  variant?: "soft" | "primary" | "icon";
  pill?: boolean;
}

export const Button = ({ variant = "soft", pill = false, type = "button", ...rest }: Props) => {
  return <button type={type} {...rest} {...stylex.props(styles.base, styles[variant], pill && styles.pill)} />;
};
