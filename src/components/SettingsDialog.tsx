import * as stylex from "@stylexjs/stylex";
import { type ChangeEvent, useState } from "react";

import { toNextDirection } from "../models/next-direction";
import { DEFAULT_SKIP_SECONDS, type Settings } from "../models/settings";
import { colors, radii } from "../tokens.stylex";
import { AdGuide } from "./AdGuide";
import { Button } from "./Button";
import { Dialog } from "./Dialog";

const styles = stylex.create({
  field: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 44,
    fontSize: 15,
  },
  control: {
    height: 44,
    paddingInline: 10,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.line,
    borderRadius: radii.sm,
    backgroundColor: colors.bg,
    color: colors.fg,
    // iOS 는 16px 보다 작은 입력창을 누르면 화면을 확대한다
    fontSize: 16,
  },
  seconds: {
    width: 90,
  },
  checkbox: {
    width: 22,
    height: 22,
    flexShrink: 0,
    accentColor: colors.fg,
  },
  hint: {
    fontSize: 13,
    color: colors.muted,
    margin: 0,
  },
});

interface Props {
  settings: Settings;
  lastNewVideoAt: string | null;
  onSave: (settings: Settings) => void;
  onClose: () => void;
}

export const SettingsDialog = ({ settings, lastNewVideoAt, onSave, onClose }: Props) => {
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
    <Dialog title="설정" onClose={onClose}>
      <label {...stylex.props(styles.field)}>
        아웃트로 시작 시점 (초)
        <input
          type="number"
          min={1}
          step={1}
          value={skipSecondsInput}
          onChange={handleSkipSecondsChange}
          {...stylex.props(styles.control, styles.seconds)}
        />
      </label>
      <label {...stylex.props(styles.field)}>
        아웃트로에 닿으면
        <select value={nextDirection} onChange={handleNextDirectionChange} {...stylex.props(styles.control)}>
          <option value="newer">다음 화로</option>
          <option value="older">이전 화로</option>
        </select>
      </label>
      <label {...stylex.props(styles.field)}>
        본편이 아닌 영상 숨기기
        <input
          type="checkbox"
          checked={hideExtras}
          onChange={handleHideExtrasChange}
          {...stylex.props(styles.checkbox)}
        />
      </label>
      <AdGuide />
      <p {...stylex.props(styles.hint)}>설정과 시청 기록은 이 브라우저에만 저장됩니다.</p>
      {lastNewVideoAt && (
        <p {...stylex.props(styles.hint)}>마지막 새 영상 확인: {new Date(lastNewVideoAt).toLocaleString("ko-KR")}</p>
      )}
      <Button variant="primary" onClick={handleSaveClick}>
        저장
      </Button>
    </Dialog>
  );
};
