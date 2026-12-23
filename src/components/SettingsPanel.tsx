import * as stylex from "@stylexjs/stylex";
import { type ChangeEvent, useState } from "react";

import { toNextDirection } from "../models/next-direction";
import { DEFAULT_SKIP_SECONDS, type Settings } from "../models/settings";
import { colors, radii } from "../tokens.stylex";
import { Button } from "./Button";

const styles = stylex.create({
  panel: {
    marginTop: 12,
    padding: 12,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.line,
    borderRadius: radii.md,
    backgroundColor: colors.card,
    display: "grid",
    gap: 10,
  },
  field: {
    display: "grid",
    gap: 4,
    fontSize: 14,
  },
  inlineField: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontSize: 14,
  },
  control: {
    paddingBlock: 6,
    paddingInline: 8,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.line,
    borderRadius: radii.sm,
    backgroundColor: colors.bg,
    color: colors.fg,
  },
  hint: {
    fontSize: 12,
    color: colors.muted,
    margin: 0,
  },
});

interface Props {
  settings: Settings;
  onSave: (settings: Settings) => void;
}

export const SettingsPanel = ({ settings, onSave }: Props) => {
  const [skipSecondsInput, setSkipSecondsInput] = useState(String(settings.skipSeconds));
  const [nextDirection, setNextDirection] = useState(settings.nextDirection);
  const [hideExtras, setHideExtras] = useState(settings.hideExtras);

  const handleSkipSecondsChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSkipSecondsInput(event.target.value);
  };

  const handleNextDirectionChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setNextDirection(toNextDirection(event.target.value) ?? "newer");
  };

  const handleHideExtrasChange = (event: ChangeEvent<HTMLInputElement>) => {
    setHideExtras(event.target.checked);
  };

  const handleSaveClick = () => {
    const skipSeconds = Number(skipSecondsInput);
    onSave({
      skipSeconds: Number.isFinite(skipSeconds) && skipSeconds > 0 ? skipSeconds : DEFAULT_SKIP_SECONDS,
      nextDirection,
      hideExtras,
    });
  };

  return (
    <section {...stylex.props(styles.panel)}>
      <label {...stylex.props(styles.field)}>
        본편 아웃트로 시작 시점 (초)
        <input
          type="number"
          min={1}
          step={1}
          value={skipSecondsInput}
          onChange={handleSkipSecondsChange}
          {...stylex.props(styles.control)}
        />
      </label>
      <label {...stylex.props(styles.field)}>
        아웃트로에 닿으면
        <select value={nextDirection} onChange={handleNextDirectionChange} {...stylex.props(styles.control)}>
          <option value="newer">다음 화로 (최신 방향)</option>
          <option value="older">이전 화로 (목록 아래 방향)</option>
        </select>
      </label>
      <label {...stylex.props(styles.inlineField)}>
        <input type="checkbox" checked={hideExtras} onChange={handleHideExtrasChange} />
        본편이 아닌 영상 숨기기 (1시간 버전, 인터뷰 등)
      </label>
      <p {...stylex.props(styles.hint)}>설정과 시청 기록은 이 브라우저에만 저장됩니다.</p>
      <Button onClick={handleSaveClick}>저장</Button>
    </section>
  );
};
