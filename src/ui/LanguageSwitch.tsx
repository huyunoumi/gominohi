// 言語の切り替え（frontend-components.md、BR1.3）。ブラウザ標準の select にし、見た目では隠した label を結ぶ。
// 選択肢の名前は、表示の言語にかかわらずその言語の書き方で出す（lang 属性を付ける：NFR4.11）。
import { useId, type ChangeEvent } from 'react';
import { LANGUAGES, messageText, type Language } from '../i18n/messages';

interface LanguageSwitchProps {
  language: Language;
  onChange: (language: Language) => void;
}

function isLanguage(value: string): value is Language {
  return (LANGUAGES as readonly string[]).includes(value);
}

export function LanguageSwitch({ language, onChange }: LanguageSwitchProps) {
  const id = useId();

  function change(event: ChangeEvent<HTMLSelectElement>): void {
    const { value } = event.target;
    if (isLanguage(value)) onChange(value);
  }

  return (
    <div className="language-switch">
      <label htmlFor={id} className="visually-hidden">
        {messageText(language, 'language.label')}
      </label>
      <select
        id={id}
        className="language-switch__control"
        value={language}
        onChange={change}
        data-testid="language-switch"
      >
        {LANGUAGES.map((option) => (
          <option key={option} value={option} lang={option}>
            {messageText(option, `language.name.${option}`)}
          </option>
        ))}
      </select>
    </div>
  );
}
