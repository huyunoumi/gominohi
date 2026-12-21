// 一覧表のタイトルの欄（BR1.1、NFR4.9・NFR5.7）。1行で改行は取り除き、見た目の30文字を超える分は入れない。
// maxlength は使わない（絵文字を2文字以上と数えるため）。日本語の変換中は切り詰めず、確定してから切る。
import { useId, useRef } from 'react';
import { countGraphemes, truncateGraphemes } from '../domain/model/graphemes';
import { TITLE_MAX_LENGTH } from '../domain/model/types';
import { messageText, type Language } from '../i18n/messages';

interface TitleInputProps {
  value: string;
  language: Language;
  /** composing が true の間は変換中（保存の時計をかけない）。 */
  onChange: (value: string, composing: boolean) => void;
  onBlur: () => void;
}

function clean(text: string): string {
  return truncateGraphemes(text.replace(/[\r\n]/g, ''), TITLE_MAX_LENGTH);
}

export function TitleInput({ value, language, onChange, onBlur }: TitleInputProps) {
  const inputId = useId();
  const countId = useId();
  const composing = useRef(false);

  return (
    <div className="title-input">
      <label htmlFor={inputId} className="title-input__label">
        {messageText(language, 'print.titleLabel')}
      </label>
      <input
        id={inputId}
        type="text"
        className="title-input__control"
        data-testid="title-input"
        autoComplete="off"
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        placeholder={messageText(language, 'print.titlePlaceholder')}
        aria-describedby={countId}
        value={value}
        onCompositionStart={() => {
          composing.current = true;
        }}
        onCompositionEnd={(event) => {
          composing.current = false;
          // Chrome では確定の input が compositionend より先に来るため、ここで切って、保存の時計をかけてもらう。
          onChange(clean(event.currentTarget.value), false);
        }}
        onChange={(event) => {
          const next = event.target.value;
          onChange(composing.current ? next : clean(next), composing.current);
        }}
        onBlur={onBlur}
      />
      <span id={countId} className="title-input__count" data-testid="title-count">
        {messageText(language, 'print.titleCount', { count: countGraphemes(value) })}
      </span>
    </div>
  );
}
