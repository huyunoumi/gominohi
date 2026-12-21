// 種類のバッジ（BR3.4）：週の印（あれば）＋色の丸の上のアイコン＋名前。どれも省かない。
import { spokenWeeks, weekdayLong } from '../domain/WeeklyArrangement';
import type { Weekday, WeekdayItem } from '../domain/model/types';
import { messageText, type Language } from '../i18n/messages';
import { TypeDot } from './TypeDot';

interface TypeBadgeProps {
  item: WeekdayItem;
  weekday: Weekday;
  /** 読み上げ用の週（毎週なら空）。 */
  weeks: readonly number[];
  language: Language;
  variant?: 'screen' | 'print';
  onEdit?: (typeId: string, weekday: Weekday) => void;
}

function BadgeContent({ item }: { item: WeekdayItem }) {
  return (
    <>
      {item.weekMark !== null && <span className="week-mark">{item.weekMark}</span>}
      <span className="type-badge__body">
        <TypeDot icon={item.icon} color={item.color} />
        <span className="type-badge__name">{item.name}</span>
      </span>
    </>
  );
}

export function TypeBadge({ item, weekday, weeks, language, variant = 'screen', onEdit }: TypeBadgeProps) {
  if (variant === 'print' || onEdit === undefined) {
    return (
      <div className="type-badge type-badge--print">
        <BadgeContent item={item} />
      </div>
    );
  }
  const label = messageText(language, 'badge.label', {
    weekday: weekdayLong(language, weekday),
    weeks: spokenWeeks(weeks, language),
    name: item.name,
  });
  return (
    <button
      type="button"
      className="type-badge"
      aria-label={label}
      data-testid={`type-badge-${item.typeId}`}
      data-type-id={item.typeId}
      onClick={() => onEdit(item.typeId, weekday)}
    >
      <BadgeContent item={item} />
    </button>
  );
}
