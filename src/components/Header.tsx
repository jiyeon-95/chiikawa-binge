import * as stylex from "@stylexjs/stylex";

import { Button } from "./Button";
import { SettingsIcon } from "./icons";

const styles = stylex.create({
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBlock: 10,
    paddingLeft: 18,
    paddingRight: 10,
  },
  title: {
    fontFamily: "Jua, sans-serif",
    fontSize: 22,
    fontWeight: 400,
    lineHeight: 1.1,
    margin: 0,
  },
});

interface Props {
  onSettingsClick: () => void;
}

export const Header = ({ onSettingsClick }: Props) => {
  return (
    <header {...stylex.props(styles.header)}>
      <h1 {...stylex.props(styles.title)}>먼작귀 몰아보기</h1>
      <Button variant="icon" aria-label="설정" onClick={onSettingsClick}>
        <SettingsIcon />
      </Button>
    </header>
  );
};
