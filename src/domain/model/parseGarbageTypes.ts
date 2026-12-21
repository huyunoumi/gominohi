// 保存データの種類の区分（C2 の garbageTypes）を読み取って確かめる（BR1.1〜BR1.6、BR4.3）。
// 型が合わなければ SHAPE_INVALID、決まりに合わなければ CONTENT_INVALID（detail に確かめの記号）。
import { draftCodes, normalizeName } from './validateDraft';
import {
  NAME_RAW_MAX_UTF16,
  MAX_TYPES,
  PER_WEEKDAY_MAX,
  WEEKDAYS,
  fail,
  isWeekday,
  ok,
  sortWeekdays,
  type ColorCode,
  type GarbageType,
  type IconCode,
  type Result,
  type Rule,
  type Weekday,
} from './types';

interface RawRule {
  weekdays: string[];
  frequency: string;
  weeks?: number[];
}

interface RawType {
  id: string;
  name: string;
  icon: string;
  color: string;
  rule: RawRule;
  addedOrder: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isRawRule(value: unknown): value is RawRule {
  if (!isRecord(value)) return false;
  const weeksOk =
    value.weeks === undefined || (Array.isArray(value.weeks) && value.weeks.every((w) => typeof w === 'number'));
  return isStringArray(value.weekdays) && typeof value.frequency === 'string' && weeksOk;
}

function isRawType(value: unknown): value is RawType {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.icon === 'string' &&
    typeof value.color === 'string' &&
    typeof value.addedOrder === 'number' &&
    Number.isInteger(value.addedOrder) &&
    isRawRule(value.rule)
  );
}

/** 1つの種類の中の決まりを確かめ、合わなければ記録用の記号を返す。 */
function itemProblem(raw: RawType): string | null {
  // 書き換えた保存データの長い名前で数える処理が重くならないよう、書記素を数える前に粗く止める（NFR7.4）。
  if (raw.name.length > NAME_RAW_MAX_UTF16) return 'NAME_RAW_TOO_LONG';
  if (/[\r\n]/.test(raw.name)) return 'NAME_NEWLINE';
  if (!raw.rule.weekdays.every(isWeekday)) return 'WEEKDAY_UNKNOWN';
  if (raw.addedOrder < 0) return 'ORDER_OUT_OF_RANGE';
  const [first] = draftCodes({
    name: raw.name,
    icon: raw.icon as IconCode,
    color: raw.color as ColorCode,
    rule: raw.rule as unknown as Rule,
  });
  return first ?? null;
}

function hasDuplicates(values: readonly (string | number)[]): boolean {
  return new Set(values).size !== values.length;
}

function setProblem(types: readonly RawType[]): string | null {
  if (hasDuplicates(types.map((t) => t.id))) return 'DUPLICATE_ID';
  if (hasDuplicates(types.map((t) => t.addedOrder))) return 'DUPLICATE_ORDER';
  const overfull = WEEKDAYS.some(
    (weekday) => types.filter((t) => t.rule.weekdays.includes(weekday)).length > PER_WEEKDAY_MAX,
  );
  return overfull ? 'WEEKDAY_FULL' : null;
}

function toGarbageType(raw: RawType): GarbageType {
  const weekdays = sortWeekdays(raw.rule.weekdays as Weekday[]);
  const rule: Rule =
    raw.rule.frequency === 'nth'
      ? { weekdays, frequency: 'nth', weeks: [...new Set(raw.rule.weeks ?? [])].sort((a, b) => a - b) }
      : { weekdays, frequency: 'every' };
  return {
    id: raw.id,
    name: normalizeName(raw.name),
    icon: raw.icon as IconCode,
    color: raw.color as ColorCode,
    rule,
    addedOrder: raw.addedOrder,
  };
}

export function parseGarbageTypes(value: unknown): Result<GarbageType[]> {
  if (!Array.isArray(value)) return fail('SHAPE_INVALID');
  const items: unknown[] = value;
  if (!items.every(isRawType)) return fail('SHAPE_INVALID');
  const raws = items as RawType[];
  if (raws.length > MAX_TYPES) return fail('CONTENT_INVALID', { detail: 'TYPE_LIMIT' });

  for (const raw of raws) {
    const problem = itemProblem(raw);
    if (problem !== null) return fail('CONTENT_INVALID', { detail: problem });
  }
  const problem = setProblem(raws);
  if (problem !== null) return fail('CONTENT_INVALID', { detail: problem });

  return ok(raws.map(toGarbageType).sort((a, b) => a.addedOrder - b.addedOrder));
}
