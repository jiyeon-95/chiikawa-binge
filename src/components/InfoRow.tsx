import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";

import { colors } from "../tokens.stylex";

const styles = stylex.create({
  row: {
    display: "flex",
    alignItems: "center",
    height: 72,
    paddingLeft: 18,
    paddingRight: 10,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: colors.line,
  },
  text: {
    flex: 1,
    minWidth: 0,
    marginRight: 8,
  },
  line: {
    display: "block",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  title: {
    fontSize: 17,
    fontWeight: 600,
  },
  sub: {
    marginTop: 2,
    fontSize: 13,
    color: colors.muted,
  },
});

interface Props {
  title: string;
  sub: string;
  children?: ReactNode;
}

/** 플레이어 아래 정보 줄. 재생 전 · 재생 중 · 영상이 바뀔 때 목록이 밀리지 않도록 높이를 고정한다 */
export const InfoRow = ({ title, sub, children }: Props) => {
  return (
    <div {...stylex.props(styles.row)}>
      <div {...stylex.props(styles.text)}>
        <strong {...stylex.props(styles.line, styles.title)}>{title}</strong>
        <span {...stylex.props(styles.line, styles.sub)}>{sub}</span>
      </div>
      {children}
    </div>
  );
};
