// 印刷の操作の領域（BR1.3・BR1.6・BR2.5・BR5.1・BR6.3）。曜日カレンダーとは別の領域にする。
// タイトルは入力が止まって0.5秒・欄を離れたとき・印刷の前に保存する。印刷は押した操作の中で同期に行う。
import { useEffect, useRef, useState } from 'react';
import type { Result } from '../domain/model/types';
import { messageText, type Language } from '../i18n/messages';
import { MobilePrintHint } from './MobilePrintHint';
import { TitleInput } from './TitleInput';

export const TITLE_SAVE_DELAY_MS = 500;

export interface SaveTitleOutcome {
  result: Result;
  /** 保存のあとのタイトルの変更の番号。自分の保存を外からの変更と取り違えないために覚える。 */
  revision: number;
}

interface PrintPanelProps {
  language: Language;
  /** 保存できたタイトル（持ち主は PrintSheetModel）。 */
  title: string;
  titleRevision: number;
  /** 同期。Promise にしない（印刷の流れを押した操作の中で終えるため）。 */
  onSaveTitle: (title: string) => SaveTitleOutcome;
  onPrint: () => void;
}

/** 入力欄の文字と保存の状態（entities.md の TitleDraft）。 */
interface TitleDraft {
  text: string;
  pendingSave: boolean;
  lastSavedValue: string;
  /** 前回の保存が失敗した（同じ値でも次のきっかけで保存し直す、NFR7.9）。 */
  lastFailed: boolean;
  /** 知っているいちばん新しいタイトルの変更の番号（BR1.6）。 */
  seenRevision: number;
}

export function PrintPanel({ language, title, titleRevision, onSaveTitle, onPrint }: PrintPanelProps) {
  const [draft, setDraft] = useState<TitleDraft>(() => ({
    text: title,
    pendingSave: false,
    lastSavedValue: title,
    lastFailed: false,
    seenRevision: titleRevision,
  }));
  // 外からタイトルが変わった（読み込み・最初の状態に戻す）ら、欄を置き換えて未保存の印を取り消す。
  // 番号は増えるだけなので、自分の保存で覚えた番号より大きいときだけを外からの変更とみなす。
  let current = draft;
  if (titleRevision > draft.seenRevision) {
    current = {
      text: title,
      pendingSave: false,
      lastSavedValue: title,
      lastFailed: false,
      seenRevision: titleRevision,
    };
    setDraft(current);
  }

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(current);
  useEffect(() => {
    latest.current = current;
  });

  function stopTimer(): void {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }

  useEffect(() => stopTimer, []);

  /** 未保存なら保存する。外からの変更で取り消されていれば書かない。 */
  function saveNow(state: TitleDraft): void {
    stopTimer();
    if (!state.pendingSave) return;
    if (state.text === state.lastSavedValue && !state.lastFailed) {
      setDraft({ ...state, pendingSave: false });
      return;
    }
    const outcome = onSaveTitle(state.text);
    const next: TitleDraft = outcome.result.ok
      ? {
          text: state.text,
          pendingSave: false,
          lastSavedValue: state.text,
          lastFailed: false,
          seenRevision: outcome.revision,
        }
      : { ...state, pendingSave: true, lastFailed: true, seenRevision: outcome.revision };
    latest.current = next;
    setDraft(next);
  }

  function changeText(text: string, composing: boolean): void {
    const next = { ...current, text, pendingSave: true };
    latest.current = next;
    setDraft(next);
    stopTimer();
    if (!composing) {
      timer.current = setTimeout(() => {
        timer.current = null;
        saveNow(latest.current);
      }, TITLE_SAVE_DELAY_MS);
    }
  }

  function print(): void {
    saveNow(latest.current);
    onPrint();
  }

  return (
    <section className="card print-panel" aria-labelledby="print-heading">
      <h2 id="print-heading">{messageText(language, 'print.heading')}</h2>
      <TitleInput
        value={current.text}
        language={language}
        labelledBy="print-heading"
        onChange={changeText}
        onBlur={() => saveNow(latest.current)}
      />
      <button type="button" className="button button--primary" data-testid="print-button" onClick={print}>
        {messageText(language, 'print.button')}
      </button>
      <MobilePrintHint language={language} />
    </section>
  );
}
