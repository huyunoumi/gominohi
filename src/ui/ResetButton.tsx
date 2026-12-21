// 「最初の状態に戻す」（frontend-components.md、BR4.1）。控えめな文字ボタン。押すと確認の小窓（U2 の ConfirmDialog）を出す。
// やめる・Escape・外側を押すと何もしない（NFR7.14）。小窓を閉じるとフォーカスはこのボタンに戻る（ConfirmDialog の restoreFocus）。
import { useEffect, useRef, useState } from 'react';
import { messageText, type Language } from '../i18n/messages';
import { ConfirmDialog } from './ConfirmDialog';

interface ResetButtonProps {
  language: Language;
  onReset: () => void;
}

export function ResetButton({ language, onReset }: ResetButtonProps) {
  const [confirming, setConfirming] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  /** 小窓を閉じたらこのボタンにフォーカスを戻す印。Safari は押してもボタンにフォーカスが移らないため、自分で戻す。 */
  const focusBack = useRef(false);

  useEffect(() => {
    if (confirming || !focusBack.current) return;
    focusBack.current = false;
    buttonRef.current?.focus();
  }, [confirming]);

  function open(): void {
    focusBack.current = true;
    setConfirming(true);
  }

  return (
    <div className="reset">
      <button ref={buttonRef} type="button" className="reset__button" data-testid="reset-button" onClick={open}>
        {messageText(language, 'reset.button')}
      </button>
      {confirming && (
        <ConfirmDialog
          message={messageText(language, 'reset.confirm')}
          okLabel={messageText(language, 'reset.ok')}
          cancelLabel={messageText(language, 'confirm.cancel')}
          danger
          onConfirm={() => {
            setConfirming(false);
            onReset();
          }}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  );
}
