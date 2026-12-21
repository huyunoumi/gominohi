// 文言の取り出し（C1 の Localization、C3）。表示の言語を持ち、切り替える（U3 の BR1.1・BR1.3）。
import { DEFAULT_TYPE_IDS, type DefaultTypeNames } from '../domain/model/defaults';
import { fail, isWeekday, ok, type Result, type ResultParams } from '../domain/model/types';
import { weekdayLong } from '../domain/WeeklyArrangement';
import {
  LANGUAGES,
  isMessageKey,
  joinList,
  messageText,
  type Language,
  type MessageKey,
  type MessageParams,
} from './messages';

export type { Language };

export interface Localization {
  current(): Language;
  setLanguage(language: Language): Result;
  text(key: MessageKey, params?: MessageParams): string;
  messageFor(reasonCode: string, params?: ResultParams): string;
  defaultTypeNames(language: Language): DefaultTypeNames;
  loadSection(value: unknown): Result;
  /** 言語の区分として保存する値（ja・en・null）。読み込んだ値をそのまま残す。 */
  sectionValue(): Language | null;
}

function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value);
}

/** 理由の文に差し込む値を文字にする。weekdays は曜日の名前にしてつなぐ。 */
function toMessageParams(language: Language, params: ResultParams): MessageParams {
  const result: MessageParams = {};
  for (const [name, value] of Object.entries(params)) {
    if (name === 'weekdays' && Array.isArray(value)) {
      result[name] = joinList(
        language,
        value.filter(isWeekday).map((weekday) => weekdayLong(language, weekday)),
      );
    } else {
      result[name] = Array.isArray(value) ? joinList(language, value) : value;
    }
  }
  return result;
}

export interface LocalizationOptions {
  /** 区分の値がないときの表示の言語。ブラウザの言語で決めた値（detectLanguage の結果）。 */
  fallback: Language;
}

export function createLocalization({ fallback }: LocalizationOptions): Localization {
  // 表示の言語は「区分の値 ?? fallback」（U3 の BR1.1）。区分の値は利用者が選んだとき・読み込んだときだけ入る。
  // ブラウザの言語で決めた値は区分に入れない（ADR-006、NFR5.10）。
  let saved: Language | null = null;
  const current = (): Language => saved ?? fallback;

  return {
    current,
    setLanguage(language) {
      if (!isLanguage(language)) return fail('LANGUAGE_UNKNOWN');
      saved = language;
      return ok();
    },
    text: (key, params) => messageText(current(), key, params),
    messageFor(reasonCode, params = {}) {
      const language = current();
      const key = `error.${reasonCode}`;
      if (!isMessageKey(key)) return messageText(language, 'error.generic');
      return messageText(language, key, toMessageParams(language, params));
    },
    defaultTypeNames(language) {
      return Object.fromEntries(
        DEFAULT_TYPE_IDS.map((id) => [id, messageText(language, `defaultType.${id}`)]),
      ) as DefaultTypeNames;
    },
    loadSection(value) {
      if (value === null || value === undefined) {
        saved = null;
        return ok();
      }
      if (!isLanguage(value)) {
        saved = null;
        return fail('LANGUAGE_UNKNOWN');
      }
      saved = value;
      return ok();
    },
    sectionValue: () => saved,
  };
}
