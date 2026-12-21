// 入力の確かめ（BR1.1〜BR1.7）。記号は C1 の order_of_codes の順に並べる。
import { countGraphemes } from './graphemes';
import {
  MAX_TYPES,
  MAX_WEEK,
  MIN_WEEK,
  NAME_MAX_LENGTH,
  NAME_RAW_MAX_UTF16,
  PER_WEEKDAY_MAX,
  VALIDATION_ORDER,
  fail,
  isColorCode,
  isIconCode,
  ok,
  sortWeekdays,
  type GarbageType,
  type GarbageTypeDraft,
  type Result,
  type ValidationCode,
  type Weekday,
} from './types';

export interface ValidationContext {
  existing: readonly GarbageType[];
  /** 編集中の種類の id。ないときは「追加」として種類の上限も確かめる。 */
  editingId?: string | undefined;
}

/** 名前の前後の空白（全角空白を含む）を除く。 */
export function normalizeName(name: string): string {
  return name.trim();
}

/** 曜日 weekday に出る種類の数。excludeId の種類は数えない（BR1.2）。 */
export function countOn(existing: readonly GarbageType[], weekday: Weekday, excludeId?: string): number {
  return existing.filter((type) => type.id !== excludeId && type.rule.weekdays.includes(weekday)).length;
}

function ruleCodes(rule: GarbageTypeDraft['rule']): ValidationCode[] {
  const codes: ValidationCode[] = [];
  const loose = rule as { frequency: unknown; weeks?: unknown };
  if (rule.weekdays.length === 0) codes.push('WEEKDAY_NONE');
  if (loose.frequency === 'every') {
    if (loose.weeks !== undefined) codes.push('RULE_MIXED');
    return codes;
  }
  if (loose.frequency !== 'nth' || !Array.isArray(loose.weeks)) {
    codes.push('RULE_MIXED');
    return codes;
  }
  const weeks: unknown[] = loose.weeks;
  if (weeks.length === 0) codes.push('WEEK_NONE');
  const outOfRange = weeks.some(
    (week) => typeof week !== 'number' || !Number.isInteger(week) || week < MIN_WEEK || week > MAX_WEEK,
  );
  if (outOfRange) codes.push('WEEK_OUT_OF_RANGE');
  return codes;
}

/** 1つの種類の中だけで分かる不正（種類の上限と曜日のいっぱいは含まない）。 */
export function draftCodes(draft: GarbageTypeDraft): ValidationCode[] {
  const codes: ValidationCode[] = [];
  const name = normalizeName(draft.name);
  if (name.length === 0) codes.push('NAME_EMPTY');
  else if (name.length > NAME_RAW_MAX_UTF16 || countGraphemes(name) > NAME_MAX_LENGTH) codes.push('NAME_TOO_LONG');
  if (!isIconCode(draft.icon)) codes.push('ICON_UNKNOWN');
  if (!isColorCode(draft.color)) codes.push('COLOR_UNKNOWN');
  return [...codes, ...ruleCodes(draft.rule)];
}

function fullWeekdays(draft: GarbageTypeDraft, context: ValidationContext): Weekday[] {
  return sortWeekdays(draft.rule.weekdays).filter(
    (weekday) => countOn(context.existing, weekday, context.editingId) >= PER_WEEKDAY_MAX,
  );
}

/** 下書きを確かめる。不正があれば最初の記号を code、すべてを codes に入れる（BR1.7）。 */
export function validateDraft(draft: GarbageTypeDraft, context: ValidationContext): Result {
  const found = new Set<ValidationCode>(draftCodes(draft));
  if (context.editingId === undefined && context.existing.length >= MAX_TYPES) {
    found.add('TYPE_LIMIT');
  }
  const full = fullWeekdays(draft, context);
  if (full.length > 0) found.add('WEEKDAY_FULL');

  const codes = VALIDATION_ORDER.filter((code) => found.has(code));
  const [first] = codes;
  if (first === undefined) return ok();
  return fail(first, { codes, ...(full.length > 0 ? { params: { weekdays: full } } : {}) });
}
