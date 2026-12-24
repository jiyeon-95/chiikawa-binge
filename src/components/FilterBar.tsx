import * as stylex from "@stylexjs/stylex";

import { getOppositeSortOrder, SORT_ORDER_LABELS, type SortOrder } from "../models/sort-order";
import { colors, radii } from "../tokens.stylex";
import { CheckboxIcon, SortIcon } from "./icons";

const styles = stylex.create({
  bar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexShrink: 0,
    paddingTop: 4,
    // 버튼 안쪽 여백 8px 를 더해 아이콘과 글자가 다른 영역의 18px 여백에 맞는다
    paddingInline: 10,
  },
  button: {
    display: "flex",
    alignItems: "center",
    gap: 5,
    minHeight: 44,
    paddingBlock: 0,
    paddingInline: 8,
    borderWidth: 0,
    borderRadius: radii.sm,
    fontSize: 14,
    backgroundColor: "transparent",
    color: colors.muted,
    cursor: "pointer",
    outline: { default: "none", ":focus-visible": `2px solid ${colors.accent}` },
    outlineOffset: -2,
  },
  active: {
    color: colors.fg,
    fontWeight: 600,
  },
});

interface Props {
  sortOrder: SortOrder;
  unwatchedOnly: boolean;
  onSortOrderChange: (sortOrder: SortOrder) => void;
  onUnwatchedOnlyChange: (unwatchedOnly: boolean) => void;
}

export const FilterBar = ({ sortOrder, unwatchedOnly, onSortOrderChange, onUnwatchedOnlyChange }: Props) => {
  const oppositeSortOrder = getOppositeSortOrder(sortOrder);

  const handleSortOrderClick = () => {
    onSortOrderChange(oppositeSortOrder);
  };

  const handleUnwatchedOnlyClick = () => {
    onUnwatchedOnlyChange(!unwatchedOnly);
  };

  return (
    <div role="group" aria-label="목록 순서와 필터" {...stylex.props(styles.bar)}>
      <button
        type="button"
        aria-label={`${SORT_ORDER_LABELS[sortOrder]}, 누르면 ${SORT_ORDER_LABELS[oppositeSortOrder]}으로 바꾸기`}
        onClick={handleSortOrderClick}
        {...stylex.props(styles.button, styles.active)}
      >
        <SortIcon />
        {SORT_ORDER_LABELS[sortOrder]}
      </button>
      <button
        type="button"
        role="checkbox"
        aria-checked={unwatchedOnly}
        onClick={handleUnwatchedOnlyClick}
        {...stylex.props(styles.button, unwatchedOnly && styles.active)}
      >
        <CheckboxIcon checked={unwatchedOnly} />안 본 것만
      </button>
    </div>
  );
};
