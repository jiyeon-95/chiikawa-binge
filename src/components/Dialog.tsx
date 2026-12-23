import * as stylex from "@stylexjs/stylex";
import { type MouseEvent, type ReactNode, useEffect, useId, useRef } from "react";

import { colors } from "../tokens.stylex";

const styles = stylex.create({
  dialog: {
    width: "min(400px, calc(100% - 32px))",
    padding: 0,
    borderWidth: 0,
    borderRadius: 24,
    backgroundColor: colors.bg,
    color: colors.fg,
    "::backdrop": {
      backgroundColor: "rgba(0, 0, 0, 0.5)",
    },
  },
  body: {
    display: "grid",
    gap: 10,
    padding: 22,
  },
  title: {
    fontSize: 18,
    margin: 0,
  },
});

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** 화면에 그려지는 동안 열려 있는 모달. 닫으려면 onClose 에서 렌더링을 멈춘다 */
export const Dialog = ({ title, onClose, children }: Props) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => {
      dialog?.close();
    };
  }, []);

  // 안쪽 내용은 body 가 덮고 있어, dialog 자체가 눌렸으면 바깥(backdrop)을 누른 것이다
  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={onClose}
      onClick={handleBackdropClick}
      {...stylex.props(styles.dialog)}
    >
      <div {...stylex.props(styles.body)}>
        <h2 id={titleId} {...stylex.props(styles.title)}>
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
};
