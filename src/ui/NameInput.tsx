// 名前の欄（BR1.1）。1行で改行は取り除く。見た目の文字（書記素）で20文字を超える分は入れない。
// maxlength は使わない（絵文字を2文字以上と数えるため）。日本語の変換中は切り詰めず、確定してから切る。
import { useId, useRef } from 'react';
import { countGraphemes, truncateGraphemes } from '../domain/model/graphemes';
import { NAME_MAX_LENGTH } from '../domain/model/types';

interface NameInputProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  errorMessage: string | null;
  inputRef?: React.Ref<HTMLInputElement>;
}

function clean(text: string): string {
  return truncateGraphemes(text.replace(/[\r\n]/g, ''), NAME_MAX_LENGTH);
}

export function NameInput({ value, onChange, label, errorMessage, inputRef }: NameInputProps) {
  const inputId = useId();
  const errorId = useId();
  const countId = useId();
  const composing = useRef(false);

  return (
    <div className="editor-field name-input">
      <label htmlFor={inputId} className="editor-field__label">
        {label}
      </label>
      <div className="name-input__row">
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          className="name-input__control"
          autoComplete="off"
          value={value}
          data-testid="name-input"
          aria-invalid={errorMessage !== null}
          aria-describedby={errorMessage === null ? countId : `${errorId} ${countId}`}
          onCompositionStart={() => {
            composing.current = true;
          }}
          onCompositionEnd={(event) => {
            composing.current = false;
            // Chrome では確定の input が compositionend より先に来るため、ここでも切る。
            const current = event.currentTarget.value;
            const cleaned = clean(current);
            if (cleaned !== current) onChange(cleaned);
          }}
          onChange={(event) => {
            const next = event.target.value;
            onChange(composing.current ? next : clean(next));
          }}
          onBlur={() => {
            const cleaned = clean(value);
            if (cleaned !== value) onChange(cleaned);
          }}
        />
        <span id={countId} className="name-input__count" data-testid="name-count">
          {countGraphemes(value)}/{NAME_MAX_LENGTH}
        </span>
      </div>
      {errorMessage !== null && (
        <p id={errorId} className="field-error" data-testid="name-error">
          <span aria-hidden="true">⚠ </span>
          {errorMessage}
        </p>
      )}
    </div>
  );
}
