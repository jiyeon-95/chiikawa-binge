import * as stylex from "@stylexjs/stylex";
import type { ComponentPropsWithoutRef } from "react";

import { colors, radii } from "../tokens.stylex";

const styles = stylex.create({
  base: {
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: { default: colors.line, ":hover": colors.accent },
    backgroundColor: colors.card,
    color: colors.fg,
    borderRadius: radii.sm,
    paddingBlock: 6,
    paddingInline: 10,
    cursor: "pointer",
  },
  small: {
    fontSize: 12,
    paddingBlock: 4,
    paddingInline: 8,
  },
});

interface Props extends Omit<ComponentPropsWithoutRef<"button">, "className" | "style"> {
  size?: "md" | "sm";
}

export const Button = ({ size = "md", type = "button", ...rest }: Props) => {
  return <button type={type} {...rest} {...stylex.props(styles.base, size === "sm" && styles.small)} />;
};
