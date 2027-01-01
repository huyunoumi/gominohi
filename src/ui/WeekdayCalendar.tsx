// 曜日カレンダー：月〜日の7曜日（BR3.1、BR6.1）。幅 768px での並びの切り替えはスタイルで行う。
// 種類の追加のボタンは列の中に置かず、画面に1つだけ置く（GOM-1：AddTypeButton）。
// 領域の見える見出しは置かず、見えない名前（aria-label）だけを付ける。曜日の見出しは h2（GOM-4）。
import { weekdayShort } from '../domain/WeeklyArrangement';
import type { GarbageType, Weekday, WeekdayColumn } from '../domain/model/types';
import { messageText, type Language } from '../i18n/messages';
import { TypeBadge } from './TypeBadge';

interface WeekdayCalendarProps {
  columns: WeekdayColumn[];
  language: Language;
  /** 読み上げ用の週を引くための種類の一覧（なければ週の印から読み上げない）。 */
  types?: readonly GarbageType[];
  onEdit: (typeId: string, weekday: Weekday) => void;
}

function weeksOf(types: readonly GarbageType[] | undefined, typeId: string): number[] {
  const rule = types?.find((type) => type.id === typeId)?.rule;
  return rule?.frequency === 'nth' ? rule.weeks : [];
}

export function WeekdayCalendar({ columns, language, types, onEdit }: WeekdayCalendarProps) {
  return (
    <section
      className="card calendar"
      aria-label={messageText(language, 'calendar.heading')}
      data-testid="weekday-calendar"
    >
      <div className="calendar-grid">
        {columns.map((column) => (
          <div
            key={column.weekday}
            className="calendar-column"
            data-testid={`calendar-column-${column.weekday}`}
            role="group"
            aria-labelledby={`calendar-day-${column.weekday}`}
          >
            <h2 id={`calendar-day-${column.weekday}`} className="calendar-column__day">
              {weekdayShort(language, column.weekday)}
            </h2>
            {column.items.length === 0 ? (
              <p className="calendar-column__none">{messageText(language, 'calendar.none')}</p>
            ) : (
              <ul className="calendar-column__items">
                {column.items.map((item) => (
                  <li key={item.typeId}>
                    <TypeBadge
                      item={item}
                      weekday={column.weekday}
                      weeks={weeksOf(types, item.typeId)}
                      language={language}
                      onEdit={onEdit}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
