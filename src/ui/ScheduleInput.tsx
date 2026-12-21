// 収集日の入力（BR1.4・BR5.2）：出す週（毎週／第N週）→ 週（第N週のときだけ）→ 曜日 → 確認の文。
import { useId } from 'react';
import { confirmationText, weekdayLong, weekdayShort } from '../domain/WeeklyArrangement';
import { toGarbageTypeDraft, type EditorDraft } from '../domain/editorDraft';
import { MAX_WEEK, MIN_WEEK, WEEKDAYS, type Frequency, type Weekday } from '../domain/model/types';
import { messageText, type Language, type MessageKey } from '../i18n/messages';

interface ScheduleInputProps {
  draft: EditorDraft;
  language: Language;
  weekdayError: string | null;
  weekError: string | null;
  onToggleWeekday: (weekday: Weekday) => void;
  onToggleWeek: (week: number) => void;
  onFrequency: (frequency: Frequency) => void;
  firstWeekRef?: React.Ref<HTMLButtonElement>;
  firstWeekdayRef?: React.Ref<HTMLButtonElement>;
}

const WEEKS = Array.from({ length: MAX_WEEK - MIN_WEEK + 1 }, (_, i) => MIN_WEEK + i);

function invalidProps(errorId: string, error: string | null) {
  return error === null ? {} : { 'aria-invalid': true, 'aria-describedby': errorId };
}

export function ScheduleInput({
  draft,
  language,
  weekdayError,
  weekError,
  onToggleWeekday,
  onToggleWeek,
  onFrequency,
  firstWeekRef,
  firstWeekdayRef,
}: ScheduleInputProps) {
  const id = useId();
  const weekErrorId = `${id}-week-error`;
  const weekdayErrorId = `${id}-weekday-error`;
  const rule = toGarbageTypeDraft(draft).rule;

  return (
    <div className="schedule-input">
      <fieldset className="editor-field">
        <legend>{messageText(language, 'editor.frequencyLabel')}</legend>
        <div className="frequency-options">
          {(['every', 'nth'] as const).map((frequency) => (
            <label key={frequency} className="frequency-option">
              <input
                type="radio"
                name={`${id}-frequency`}
                value={frequency}
                checked={draft.frequency === frequency}
                data-testid={`frequency-${frequency}`}
                onChange={() => onFrequency(frequency)}
              />
              {messageText(language, frequency === 'every' ? 'editor.frequencyEvery' : 'editor.frequencyNth')}
            </label>
          ))}
        </div>
      </fieldset>

      {draft.frequency === 'nth' && (
        <fieldset className="editor-field" {...invalidProps(weekErrorId, weekError)}>
          <legend>{messageText(language, 'editor.weeksLabel')}</legend>
          <div className="week-toggles">
            {WEEKS.map((week, index) => (
              <button
                key={week}
                ref={index === 0 ? firstWeekRef : undefined}
                type="button"
                className="weekday-toggle"
                aria-pressed={draft.weeks.includes(week)}
                data-testid={`week-${week}`}
                onClick={() => onToggleWeek(week)}
              >
                {messageText(language, 'editor.weekButton', {
                  week: messageText(language, `week.label.${week}` as MessageKey),
                })}
              </button>
            ))}
          </div>
          {weekError !== null && (
            <p id={weekErrorId} className="field-error" data-testid="week-error">
              <span aria-hidden="true">⚠ </span>
              {weekError}
            </p>
          )}
        </fieldset>
      )}

      <fieldset className="editor-field" {...invalidProps(weekdayErrorId, weekdayError)}>
        <legend>{messageText(language, 'editor.weekdaysLabel')}</legend>
        <div className="weekday-toggles">
          {WEEKDAYS.map((weekday, index) => (
            <button
              key={weekday}
              ref={index === 0 ? firstWeekdayRef : undefined}
              type="button"
              className="weekday-toggle"
              aria-pressed={draft.weekdays.includes(weekday)}
              aria-label={weekdayLong(language, weekday)}
              data-testid={`weekday-toggle-${weekday}`}
              onClick={() => onToggleWeekday(weekday)}
            >
              {weekdayShort(language, weekday)}
            </button>
          ))}
        </div>
        {weekdayError !== null && (
          <p id={weekdayErrorId} className="field-error" data-testid="weekday-error">
            <span aria-hidden="true">⚠ </span>
            {weekdayError}
          </p>
        )}
      </fieldset>

      <p className="rule-preview" data-testid="rule-preview" aria-live="polite">
        {confirmationText(rule, language)}
      </p>
    </div>
  );
}
