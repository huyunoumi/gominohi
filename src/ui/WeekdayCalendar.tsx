// 曜日カレンダー：月〜日の7曜日（BR3.1、BR6.1）。幅 768px での並びの切り替えはスタイルで行う。
import { weekdayLong, weekdayShort } from '../domain/WeeklyArrangement';
import type { GarbageType, Weekday, WeekdayColumn } from '../domain/model/types';
import { messageText, type Language } from '../i18n/messages';
import { TypeBadge } from './TypeBadge';

interface WeekdayCalendarProps {
  columns: WeekdayColumn[];
  language: Language;
  /** 読み上げ用の週を引くための種類の一覧（なければ週の印から読み上げない）。 */
  types?: readonly GarbageType[];
  onEdit: (typeId: string, weekday: Weekday) => void;
  /** 各曜日の［＋］を押したとき（BR2.1）。渡さなければ［＋］を出さない。 */
  onAdd?: (weekday: Weekday) => void;
  /** 曜日ごとに追加できるか（ok・20種類・その曜日に5種類。BR2.4）。 */
  addState?: (weekday: Weekday) => AddState;
}

export type AddState = 'ok' | 'limit' | 'full';

function AddButton({
  weekday,
  language,
  state,
  onAdd,
}: {
  weekday: Weekday;
  language: Language;
  state: AddState;
  onAdd: (weekday: Weekday) => void;
}) {
  const reasonId = `add-reason-${weekday}`;
  const reason =
    state === 'ok' ? null : messageText(language, state === 'limit' ? 'calendar.addLimit' : 'calendar.addFull');
  return (
    <div className="calendar-column__add">
      <button
        type="button"
        className="add-button"
        disabled={state !== 'ok'}
        aria-label={messageText(language, 'calendar.add', { weekday: weekdayLong(language, weekday) })}
        {...(reason === null ? {} : { 'aria-describedby': reasonId })}
        data-testid={`add-${weekday}`}
        onClick={() => onAdd(weekday)}
      >
        <span aria-hidden="true">＋</span>
      </button>
      {reason !== null && (
        <span id={reasonId} className="add-button__reason">
          {reason}
        </span>
      )}
    </div>
  );
}

function weeksOf(types: readonly GarbageType[] | undefined, typeId: string): number[] {
  const rule = types?.find((type) => type.id === typeId)?.rule;
  return rule?.frequency === 'nth' ? rule.weeks : [];
}

export function WeekdayCalendar({ columns, language, types, onEdit, onAdd, addState }: WeekdayCalendarProps) {
  return (
    <section className="card calendar" aria-labelledby="calendar-heading" data-testid="weekday-calendar">
      <h2 id="calendar-heading">{messageText(language, 'calendar.heading')}</h2>
      <div className="calendar-grid">
        {columns.map((column) => (
          <div
            key={column.weekday}
            className="calendar-column"
            data-testid={`calendar-column-${column.weekday}`}
            role="group"
            aria-labelledby={`calendar-day-${column.weekday}`}
          >
            <h3 id={`calendar-day-${column.weekday}`} className="calendar-column__day">
              {weekdayShort(language, column.weekday)}
            </h3>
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
            {onAdd !== undefined && (
              <AddButton
                weekday={column.weekday}
                language={language}
                state={addState?.(column.weekday) ?? 'ok'}
                onAdd={onAdd}
              />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
