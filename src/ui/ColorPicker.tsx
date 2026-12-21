// 色を選ぶ部品（frontend-components.md、BR1.3）。用意した10色だけ。選んだものに ✓（色だけで示さない）。
import { COLOR_CODES, type ColorCode } from '../domain/model/types';
import { messageText, type Language, type MessageKey } from '../i18n/messages';
import { useRovingRadio } from './useRovingRadio';

interface ColorPickerProps {
  value: ColorCode;
  onChange: (value: ColorCode) => void;
  language: Language;
}

export function ColorPicker({ value, onChange, language }: ColorPickerProps) {
  const roving = useRovingRadio(COLOR_CODES, value, onChange);
  const label = messageText(language, 'editor.colorLabel');
  return (
    <div className="editor-field color-picker">
      <span className="editor-field__label" aria-hidden="true">
        {label}
      </span>
      <div role="radiogroup" aria-label={label} className="color-picker__grid">
        {COLOR_CODES.map((code) => (
          <button
            key={code}
            ref={roving.register(code)}
            type="button"
            role="radio"
            className={`color-choice type-dot--${code}`}
            aria-checked={value === code}
            aria-label={messageText(language, `color.${code}` as MessageKey)}
            tabIndex={roving.tabIndexFor(code)}
            data-testid={`color-${code}`}
            onClick={() => onChange(code)}
            onKeyDown={(event) => roving.onKeyDown(event, code)}
          >
            {value === code && <span aria-hidden="true">✓</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
