// ブラウザの好みの言語から表示の言語を決める（BR1.1・NFR1.5、performance-design.md 1）。
// 純粋な関数で、navigator には触れない（ブラウザの値は画面の層が読んで渡す）。
import type { Language } from './messages';

/** 並びの先頭が ja か ja- で始まれば（大文字小文字を区別しない）ja、それ以外（空を含む）は en。 */
export function detectLanguage(languages: readonly string[]): Language {
  const first = languages[0]?.toLowerCase() ?? '';
  return first === 'ja' || first.startsWith('ja-') ? 'ja' : 'en';
}
