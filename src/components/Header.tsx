import * as stylex from "@stylexjs/stylex";

import { Button } from "./Button";

const styles = stylex.create({
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  title: {
    fontSize: 20,
    margin: 0,
  },
  actions: {
    display: "flex",
    gap: 6,
  },
});

interface Props {
  onRefreshClick: () => void;
  onSettingsClick: () => void;
}

export const Header = ({ onRefreshClick, onSettingsClick }: Props) => {
  return (
    <header {...stylex.props(styles.header)}>
      <h1 {...stylex.props(styles.title)}>먼작귀 최신순</h1>
      <div {...stylex.props(styles.actions)}>
        <Button onClick={onRefreshClick}>새로고침</Button>
        <Button onClick={onSettingsClick}>설정</Button>
      </div>
    </header>
  );
};
