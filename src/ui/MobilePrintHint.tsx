// スマートフォンの印刷の案内（BR2.6）。部品は常に描き、見せるのは幅 767.98px 以下だけ（スタイルで切り替える）。
import { messageText, type Language } from '../i18n/messages';

export function MobilePrintHint({ language }: { language: Language }) {
  return (
    <p className="print-mobile-hint" data-testid="print-mobile-hint">
      {messageText(language, 'print.mobileHint')}
    </p>
  );
}
