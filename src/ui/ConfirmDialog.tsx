// 確認の小窓（frontend-components.md）。削除・保存せずに閉じる・（U3）最初の状態に戻すで使う。
// 開いたら「やめる」を指し、Escape と外側を押すのは「やめる」と同じ。閉じたら開く前の場所に戻す。
import { useEffect, useId, useRef } from 'react';
import { ModalFrame } from './ModalFrame';

interface ConfirmDialogProps {
  /** 文。種類の名前を含むときも文字として出す。 */
  message: string;
  okLabel: string;
  cancelLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  message,
  okLabel,
  cancelLabel,
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const messageId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  return (
    <ModalFrame
      role="alertdialog"
      labelledBy={messageId}
      onEscape={onCancel}
      onBackdrop={onCancel}
      restoreFocus
      className="confirm"
      backdropClassName="modal-backdrop confirm-backdrop"
      testId="confirm-dialog"
      backdropTestId="confirm-backdrop"
    >
      <p id={messageId} className="confirm__message">
        {message}
      </p>
      <div className="confirm__actions">
        <button ref={cancelRef} type="button" className="button" data-testid="confirm-cancel" onClick={onCancel}>
          {cancelLabel}
        </button>
        <button
          type="button"
          className={danger ? 'button button--danger' : 'button button--primary'}
          data-testid="confirm-ok"
          onClick={onConfirm}
        >
          {okLabel}
        </button>
      </div>
    </ModalFrame>
  );
}
