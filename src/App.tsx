// ページの入口：不具合の受け皿で CalendarScreen を包む。保存領域は利用者のブラウザの localStorage だけ。
import { useState } from 'react';
import { getBrowserStore } from './storage/browserStore';
import { CalendarScreen } from './ui/CalendarScreen';
import { ErrorBoundary } from './ui/ErrorBoundary';
import './styles/app.css';

/** 本番のアドレス（公開の設定値 VITE_PUBLIC_SITE_URL。秘密の値ではない）。 */
const SITE_URL = import.meta.env.VITE_PUBLIC_SITE_URL ?? '';

export function App() {
  const [store] = useState(() => getBrowserStore());
  return (
    <ErrorBoundary>
      <CalendarScreen store={store} siteUrl={SITE_URL} />
    </ErrorBoundary>
  );
}
