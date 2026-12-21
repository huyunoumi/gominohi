// 一覧表のタイトルの整えと確かめ（BR1.1、NFR7.8）。画面の道具に頼らない決まりの層。
import { countGraphemes } from './model/graphemes';
import { TITLE_MAX_LENGTH, TITLE_RAW_MAX_UTF16, fail, ok, type Result } from './model/types';

/** 取り除く改行の文字コード（LF・CR・行区切り U+2028・段落区切り U+2029）。 */
const LINE_BREAK_CODES: ReadonlySet<number> = new Set([0x0a, 0x0d, 0x2028, 0x2029]);

/** 改行を取り除き、前後の空白（全角空白を含む）を取り除く。 */
export function normalizeTitle(raw: string): string {
  let joined = '';
  for (const char of raw) {
    if (!LINE_BREAK_CODES.has(char.charCodeAt(0))) joined += char;
  }
  return joined.trim();
}

/**
 * タイトルの確かめ。順は (1) 文字列か (2) 整える前の UTF-16 の長さ (3) 整える (4) 見た目の30文字。
 * (2) を先にするのは、書き換えた長い値で整える処理と数える処理を動かさないため。
 * 通れば整えた値を返す。
 */
export function checkTitle(value: unknown): Result<string> {
  if (typeof value !== 'string') return fail('SHAPE_INVALID');
  if (value.length > TITLE_RAW_MAX_UTF16) return fail('TITLE_TOO_LONG');
  const normalized = normalizeTitle(value);
  if (countGraphemes(normalized) > TITLE_MAX_LENGTH) return fail('TITLE_TOO_LONG');
  return ok(normalized);
}
