import * as stylex from "@stylexjs/stylex";

import { Button } from "./Button";

const styles = stylex.create({
  bar: {
    display: "flex",
    flexShrink: 0,
    gap: 6,
    paddingTop: 12,
    paddingBottom: 8,
    paddingInline: 18,
    fontSize: 14,
    overflowX: "auto",
    scrollbarWidth: "none",
    "::-webkit-scrollbar": {
      display: "none",
    },
  },
});

interface Props {
  years: string[];
  year: string | null;
  unwatchedOnly: boolean;
  onYearChange: (year: string) => void;
  onUnwatchedOnlyChange: (unwatchedOnly: boolean) => void;
}

export const FilterBar = ({ years, year, unwatchedOnly, onYearChange, onUnwatchedOnlyChange }: Props) => {
  const handleUnwatchedOnlyClick = () => {
    onUnwatchedOnlyChange(!unwatchedOnly);
  };

  const handleYearClick = (value: string) => () => {
    onYearChange(value);
  };

  return (
    <div role="group" aria-label="목록 필터" {...stylex.props(styles.bar)}>
      <Button
        pill
        variant={unwatchedOnly ? "primary" : "soft"}
        aria-pressed={unwatchedOnly}
        onClick={handleUnwatchedOnlyClick}
      >
        안 본 것만
      </Button>
      {years.map((value) => {
        const selected = value === year;
        return (
          <Button
            key={value}
            pill
            variant={selected ? "primary" : "soft"}
            aria-pressed={selected}
            onClick={handleYearClick(value)}
          >
            {value}년
          </Button>
        );
      })}
    </div>
  );
};
