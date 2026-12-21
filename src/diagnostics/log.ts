// 記録（コンソール）を出す1か所（security-design.md 3、NFR7.2）。
// 決まった項目だけを受け取り、記号の形をしていない値は捨てる。例外の文と保存データの中身は出さない。
// 記録はこの端末のブラウザの中だけに残り、外へは送らない（NFR5）。
import type { ReasonCode } from '../domain/model/types';

export type LogEvent = 'load' | 'section' | 'save' | 'render' | 'uncaught' | 'unhandled-rejection' | 'capability';
export type LogSection = 'garbageTypes' | 'language' | 'printTitle' | 'notices';

export interface LogEntry {
  event: LogEvent;
  code?: ReasonCode;
  section?: LogSection;
  /** 確かめの記号（例：WEEK_OUT_OF_RANGE）。英大文字と _ だけ。 */
  detail?: string;
  /** 不具合の種類の名前（例：TypeError）。英字だけ。 */
  errorName?: string;
}

const CODE_PATTERN = /^[A-Z][A-Z_]*$/;
const ERROR_NAME_PATTERN = /^[A-Za-z]+$/;
const SECTIONS: readonly LogSection[] = ['garbageTypes', 'language', 'printTitle', 'notices'];

function sanitize(entry: LogEntry): LogEntry {
  const clean: LogEntry = { event: entry.event };
  if (typeof entry.code === 'string' && CODE_PATTERN.test(entry.code)) clean.code = entry.code;
  if (entry.section !== undefined && SECTIONS.includes(entry.section)) clean.section = entry.section;
  if (typeof entry.detail === 'string' && CODE_PATTERN.test(entry.detail)) clean.detail = entry.detail;
  if (typeof entry.errorName === 'string' && ERROR_NAME_PATTERN.test(entry.errorName)) {
    clean.errorName = entry.errorName;
  }
  return clean;
}

/** うまくいかなかったことを記録に出す。 */
export function logProblem(entry: LogEntry): void {
  console.warn('[gominohi]', sanitize(entry));
}

/** 例外から、不具合の種類の名前だけを取り出す（文は使わない）。 */
export function errorNameOf(error: unknown): string | undefined {
  if (error instanceof Error || error instanceof DOMException) return error.name;
  return undefined;
}
