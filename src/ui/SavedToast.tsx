// 保存の知らせ（BR4.5）。「保存しました」は2秒で消える。書けなかったときは × で閉じるか次に書けるまで出す。
import { useEffect } from 'react';
import { messageText, type Language } from '../i18n/messages';

export type ToastState = { kind: 'saved' | 'failed'; id: number } | null;

export const SAVED_TOAST_MS = 2000;

interface SavedToastProps {
  toast: ToastState;
  language: Language;
  onDismiss: () => void;
}

export function SavedToast({ toast, language, onDismiss }: SavedToastProps) {
  const savedId = toast?.kind === 'saved' ? toast.id : null;

  useEffect(() => {
    if (savedId === null) return undefined;
    const timer = window.setTimeout(onDismiss, SAVED_TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [savedId, onDismiss]);

  if (toast === null) return null;

  if (toast.kind === 'saved') {
    return (
      <div className="toast" role="status" data-testid="saved-toast">
        {messageText(language, 'toast.saved')}
      </div>
    );
  }
  return (
    <div className="toast toast--failed" role="alert" data-testid="save-failed-toast">
      <span>{messageText(language, 'toast.saveFailed')}</span>
      <button
        type="button"
        className="toast__close"
        aria-label={messageText(language, 'toast.close')}
        data-testid="save-failed-toast-close"
        onClick={onDismiss}
      >
        ×
      </button>
    </div>
  );
}
