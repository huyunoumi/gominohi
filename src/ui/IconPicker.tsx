// アイコンを選ぶ部品（frontend-components.md、BR1.2）。「用意したアイコン」「絵文字」の2つのタブ。
// 線画の絵と絵文字は飾りとして扱い、絵柄の名前を読み上げる。
import { useId, useRef, useState } from 'react';
import { EMOJI_CHARS } from '../domain/model/emoji';
import { ICON_COMPONENTS } from '../domain/model/icons';
import { EMOJI_ICON_CODES, LINE_ICON_CODES, isEmojiIconCode, type IconCode } from '../domain/model/types';
import { messageText, type Language, type MessageKey } from '../i18n/messages';
import { useRovingRadio } from './useRovingRadio';

type Tab = 'prepared' | 'emoji';
const TABS: readonly Tab[] = ['prepared', 'emoji'];

interface IconPickerProps {
  value: IconCode;
  onChange: (value: IconCode) => void;
  language: Language;
}

function iconLabel(language: Language, code: IconCode): string {
  if (isEmojiIconCode(code)) return messageText(language, 'icon.emojiLabel', { char: EMOJI_CHARS[code] });
  return messageText(language, `icon.line.${code}` as MessageKey);
}

function IconGlyph({ code }: { code: IconCode }) {
  if (isEmojiIconCode(code)) {
    return (
      <span aria-hidden="true" className="icon-choice__emoji">
        {EMOJI_CHARS[code]}
      </span>
    );
  }
  const Icon = ICON_COMPONENTS[code];
  return <Icon aria-hidden="true" focusable="false" size={24} stroke={2} />;
}

export function IconPicker({ value, onChange, language }: IconPickerProps) {
  const baseId = useId();
  const [tab, setTab] = useState<Tab>(() => (isEmojiIconCode(value) ? 'emoji' : 'prepared'));
  const tabRefs = useRef(new Map<Tab, HTMLButtonElement>());
  const items: readonly IconCode[] = tab === 'emoji' ? EMOJI_ICON_CODES : LINE_ICON_CODES;
  const roving = useRovingRadio(items, value, onChange);
  const tabLabel = (t: Tab) => messageText(language, t === 'emoji' ? 'icon.tabEmoji' : 'icon.tabPrepared');

  function onTabKey(event: React.KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = TABS[(TABS.indexOf(tab) + step + TABS.length) % TABS.length] ?? 'prepared';
    setTab(next);
    tabRefs.current.get(next)?.focus();
  }

  return (
    <div className="editor-field icon-picker">
      <span className="editor-field__label" id={`${baseId}-label`}>
        {messageText(language, 'editor.iconLabel')}
      </span>
      <div role="tablist" className="icon-picker__tabs" aria-labelledby={`${baseId}-label`}>
        {TABS.map((t) => (
          <button
            key={t}
            ref={(element) => {
              if (element === null) tabRefs.current.delete(t);
              else tabRefs.current.set(t, element);
            }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${t}`}
            className="icon-picker__tab"
            aria-selected={tab === t}
            aria-controls={`${baseId}-panel`}
            tabIndex={tab === t ? 0 : -1}
            data-testid={`icon-tab-${t}`}
            onClick={() => setTab(t)}
            onKeyDown={onTabKey}
          >
            {tabLabel(t)}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-tab-${tab}`}>
        <div role="radiogroup" aria-label={tabLabel(tab)} className="icon-picker__grid">
          {items.map((code) => (
            <button
              key={code}
              ref={roving.register(code)}
              type="button"
              role="radio"
              className="icon-choice"
              aria-checked={value === code}
              aria-label={iconLabel(language, code)}
              tabIndex={roving.tabIndexFor(code)}
              data-testid={`icon-${code}`}
              onClick={() => onChange(code)}
              onKeyDown={(event) => roving.onKeyDown(event, code)}
            >
              <IconGlyph code={code} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
