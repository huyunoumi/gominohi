// 編集画面の下書き（entities.md の EditorDraft、BR1.4・BR3.3）。画面の道具に頼らない。
// 毎週に切り替えても選んだ週を覚えておき、第N週に戻すとまた出す。
import {
  COLOR_CODES,
  LINE_ICON_CODES,
  sortWeekdays,
  type ColorCode,
  type Frequency,
  type GarbageType,
  type GarbageTypeDraft,
  type IconCode,
  type Weekday,
} from './model/types';
import { normalizeName } from './model/validateDraft';

export interface EditorDraft {
  name: string;
  icon: IconCode;
  color: ColorCode;
  weekdays: Weekday[];
  frequency: Frequency;
  /** 第N週の週。毎週のときも覚えておく。 */
  weeks: number[];
}

const FIRST_ICON: IconCode = LINE_ICON_CODES[0];
const FIRST_COLOR: ColorCode = COLOR_CODES[0];

/** 追加の下書き。曜日は選ばずに始め、利用者が画面で選ぶ（GOM-1 の FR2.1）。 */
export function createAddDraft(): EditorDraft {
  return { name: '', icon: FIRST_ICON, color: FIRST_COLOR, weekdays: [], frequency: 'every', weeks: [] };
}

export function createEditDraft(type: GarbageType): EditorDraft {
  return {
    name: type.name,
    icon: type.icon,
    color: type.color,
    weekdays: [...type.rule.weekdays],
    frequency: type.rule.frequency,
    weeks: type.rule.frequency === 'nth' ? [...type.rule.weeks] : [],
  };
}

export function setFrequency(draft: EditorDraft, frequency: Frequency): EditorDraft {
  return { ...draft, frequency };
}

function toggle<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export function toggleWeek(draft: EditorDraft, week: number): EditorDraft {
  return { ...draft, weeks: toggle(draft.weeks, week) };
}

export function toggleWeekday(draft: EditorDraft, weekday: Weekday): EditorDraft {
  return { ...draft, weekdays: toggle(draft.weekdays, weekday) };
}

function sortedWeeks(weeks: readonly number[]): number[] {
  return [...new Set(weeks)].sort((a, b) => a - b);
}

/** 保存の形にする。名前の前後の空白を除き、曜日は月〜日、週は小さい順にそろえる。 */
export function toGarbageTypeDraft(draft: EditorDraft): GarbageTypeDraft {
  const weekdays = sortWeekdays(draft.weekdays);
  return {
    name: normalizeName(draft.name),
    icon: draft.icon,
    color: draft.color,
    rule:
      draft.frequency === 'nth'
        ? { weekdays, frequency: 'nth', weeks: sortedWeeks(draft.weeks) }
        : { weekdays, frequency: 'every' },
  };
}

/** 変更があるか。曜日と週は集合として比べ、毎週のときの週の覚えは比べない（BR3.3）。 */
export function isDraftDirty(initial: EditorDraft, current: EditorDraft): boolean {
  return JSON.stringify(toGarbageTypeDraft(initial)) !== JSON.stringify(toGarbageTypeDraft(current));
}
