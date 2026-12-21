// ブラウザの好みの言語を読む（entities.md の BrowserLanguages、performance-design.md 1）。
// 読んだ値は detectLanguage に渡すだけで、保存にも記録にも画面にも出さない（NFR5.10）。

export interface BrowserLanguageSource {
  readonly languages?: readonly string[] | undefined;
  readonly language?: string | undefined;
}

function currentNavigator(): BrowserLanguageSource | null {
  return typeof navigator === 'undefined' ? null : navigator;
}

/** navigator.languages、なければ [navigator.language]、どちらもなければ []。null は「navigator がない」。 */
export function readBrowserLanguages(source: BrowserLanguageSource | null = currentNavigator()): readonly string[] {
  if (source === null) return [];
  const { languages, language } = source;
  if (Array.isArray(languages) && languages.length > 0) return [...languages];
  return typeof language === 'string' && language !== '' ? [language] : [];
}
