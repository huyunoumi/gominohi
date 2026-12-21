// お知らせのカード（frontend-components.md、BR3.1・NFR4.10）。
// 案内は role="status"、警告は role="alert"。文言は固定で、利用者の文字は差し込まない（NFR6.7）。
// 出てもフォーカスは動かさない。隠すときは要素を残して hidden にする（作り直さず、二重に読まれない：BR3.4）。
import { messageText, type Language, type MessageKey } from '../i18n/messages';

export const NOTICE_KINDS = ['warning-storage', 'warning-load', 'warning-newer', 'info'] as const;
export type NoticeKind = (typeof NOTICE_KINDS)[number];

const TEXT_KEYS: Record<NoticeKind, MessageKey> = {
  'warning-storage': 'notice.storageUnavailable',
  'warning-load': 'notice.loadFailed',
  'warning-newer': 'notice.newerVersion',
  info: 'notice.sampleSchedule',
};

interface NoticeCardProps {
  kind: NoticeKind;
  language: Language;
  hidden?: boolean;
  onDismiss: () => void;
}

export function NoticeCard({ kind, language, hidden = false, onDismiss }: NoticeCardProps) {
  const isInfo = kind === 'info';
  return (
    <div
      className={isInfo ? 'notice-card notice-card--info' : 'notice-card notice-card--warning'}
      role={isInfo ? 'status' : 'alert'}
      hidden={hidden}
      data-testid={`notice-${kind}`}
    >
      <p className="notice-card__text">{messageText(language, TEXT_KEYS[kind])}</p>
      <button
        type="button"
        className="notice-card__dismiss"
        aria-label={messageText(language, 'notice.dismiss')}
        data-testid={`notice-dismiss-${kind}`}
        onClick={onDismiss}
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
  );
}
