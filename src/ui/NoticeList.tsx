// お知らせのカードの並び（frontend-components.md、BR3.1）。
// 警告（保存できない → 読み込めなかった → 新しい版）→ 案内の順に縦に並べる。
// 4枚とも常に置いておき、見せないものは hidden にする（出し直しても同じ要素：BR3.4）。
import type { Language } from '../i18n/messages';
import { NOTICE_KINDS, NoticeCard, type NoticeKind } from './NoticeCard';

export type NoticeVisibility = Record<NoticeKind, boolean>;

interface NoticeListProps {
  visible: NoticeVisibility;
  language: Language;
  onDismiss: (kind: NoticeKind) => void;
}

export function NoticeList({ visible, language, onDismiss }: NoticeListProps) {
  return (
    <div className="notice-list" data-testid="notice-list">
      {NOTICE_KINDS.map((kind) => (
        <NoticeCard
          key={kind}
          kind={kind}
          language={language}
          hidden={!visible[kind]}
          onDismiss={() => onDismiss(kind)}
        />
      ))}
    </div>
  );
}
