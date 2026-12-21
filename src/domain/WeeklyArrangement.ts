// 並びと表示文（C1 の WeeklyArrangement、BR3.1〜BR3.3）。画面の道具に頼らない。
import { joinList, messageText, type Language, type MessageKey } from '../i18n/messages';
import {
  MAX_WEEK,
  MIN_WEEK,
  WEEKDAYS,
  sortWeekdays,
  type GarbageType,
  type Rule,
  type Weekday,
  type WeekdayColumn,
} from './model/types';

function validWeeks(weeks: readonly number[]): number[] {
  const inRange = weeks.filter((week) => Number.isInteger(week) && week >= MIN_WEEK && week <= MAX_WEEK);
  return [...new Set(inRange)].sort((a, b) => a - b);
}

function weekLabel(language: Language, week: number): string {
  return messageText(language, `week.label.${week}` as MessageKey);
}

export function weekdayShort(language: Language, weekday: Weekday): string {
  return messageText(language, `weekday.short.${weekday}`);
}

export function weekdayLong(language: Language, weekday: Weekday): string {
  return messageText(language, `weekday.long.${weekday}`);
}

/** 週の印（例：[第2・4週]、[2nd & 4th]）。週がなければ（毎週なら）null。1〜5の外の週は入れない。 */
export function weekMark(weeks: readonly number[], language: Language): string | null {
  const labels = validWeeks(weeks).map((week) => weekLabel(language, week));
  if (labels.length === 0) return null;
  const joined = language === 'ja' ? labels.join(messageText(language, 'list.joiner')) : joinList(language, labels);
  return messageText(language, 'weekMark.format', { weeks: joined });
}

/** 読み上げ用の週（例：「第2・第4週、」）。毎週なら空。 */
export function spokenWeeks(weeks: readonly number[], language: Language): string {
  const items = validWeeks(weeks).map((week) =>
    messageText(language, 'weekMark.spokenItem', { week: weekLabel(language, week) }),
  );
  if (items.length === 0) return '';
  return messageText(language, 'weekMark.spoken', { weeks: joinList(language, items) });
}

function ruleWeeks(rule: Rule): number[] {
  return rule.frequency === 'nth' ? rule.weeks : [];
}

/** 曜日を月〜日の7列に並べる。列の中は追加した順（BR3.1）。 */
export function arrange(types: readonly GarbageType[], language: Language): WeekdayColumn[] {
  const ordered = [...types].sort((a, b) => a.addedOrder - b.addedOrder);
  return WEEKDAYS.map((weekday) => ({
    weekday,
    items: ordered
      .filter((type) => type.rule.weekdays.includes(weekday))
      .map((type) => ({
        typeId: type.id,
        name: type.name,
        icon: type.icon,
        color: type.color,
        weekMark: weekMark(ruleWeeks(type.rule), language),
      })),
  }));
}

/** 編集画面の確認の文（BR5.2）。曜日か、第N週の週が未選択なら「まだ選ばれていません」。 */
export function confirmationText(rule: Rule, language: Language): string {
  const incomplete = rule.weekdays.length === 0 || (rule.frequency === 'nth' && validWeeks(rule.weeks).length === 0);
  if (incomplete) return messageText(language, 'editor.confirmNone');
  return messageText(language, 'editor.confirm', { rule: describeRule(rule, language) });
}

/** 1つの種類の収集ルールの表示文（BR3.3）。例：「毎週 月・水・金曜日」「[第2・4週] 金曜日」。 */
export function describeRule(rule: Rule, language: Language): string {
  const weekdays = sortWeekdays(rule.weekdays);
  if (weekdays.length === 0) return messageText(language, 'rule.noneSelected');
  const names = weekdays.map((weekday) => weekdayShort(language, weekday));
  const joinedWeekdays = joinList(language, names);
  const mark = weekMark(ruleWeeks(rule), language);
  if (rule.frequency === 'nth' && mark !== null) {
    return messageText(language, 'rule.nth', { weekMark: mark, weekdays: joinedWeekdays });
  }
  return messageText(language, 'rule.every', { weekdays: joinedWeekdays });
}
