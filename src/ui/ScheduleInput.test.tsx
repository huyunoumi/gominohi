import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { createAddDraft, setFrequency, toggleWeekday, type EditorDraft } from '../domain/editorDraft';
import { ScheduleInput } from './ScheduleInput';

function renderInput(draft: EditorDraft, errors: { weekday?: string; week?: string } = {}) {
  const handlers = { onToggleWeekday: vi.fn(), onToggleWeek: vi.fn(), onFrequency: vi.fn() };
  render(
    <ScheduleInput
      draft={draft}
      language="ja"
      weekdayError={errors.weekday ?? null}
      weekError={errors.week ?? null}
      {...handlers}
    />,
  );
  return handlers;
}

const everyFri = toggleWeekday(createAddDraft(), 'fri');
const nthFri: EditorDraft = { ...setFrequency(everyFri, 'nth'), weeks: [2, 4] };

describe('ScheduleInput（収集日の入力）', () => {
  it('「毎週／第N週」の2択のラジオを fieldset でまとめる', () => {
    renderInput(everyFri);
    expect(screen.getByRole('group', { name: '出す週' })).toBeInTheDocument();
    expect(screen.getByTestId('frequency-every')).toBeChecked();
    expect(screen.getByTestId('frequency-nth')).not.toBeChecked();
  });

  it('第N週のときだけ第1〜第5週のボタンを出し、選んでいるかを aria-pressed で伝える', () => {
    renderInput(everyFri);
    expect(screen.queryByTestId('week-1')).toBeNull();
    document.body.innerHTML = '';
    renderInput(nthFri);
    expect(screen.getByTestId('week-2')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('week-3')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getAllByRole('button', { name: /^第\d週$/ })).toHaveLength(5);
  });

  it('押すとそれぞれの知らせを呼ぶ', async () => {
    const user = userEvent.setup();
    const handlers = renderInput(nthFri);
    await user.click(screen.getByTestId('frequency-every'));
    await user.click(screen.getByTestId('week-5'));
    await user.click(screen.getByTestId('weekday-toggle-mon'));
    expect(handlers.onFrequency).toHaveBeenCalledWith('every');
    expect(handlers.onToggleWeek).toHaveBeenCalledWith(5);
    expect(handlers.onToggleWeekday).toHaveBeenCalledWith('mon');
  });

  it('曜日のボタンは月〜日の7つで、選んでいるかを読み上げで分かるようにする', () => {
    renderInput(everyFri);
    expect(screen.getByTestId('weekday-toggle-fri')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: '月曜日' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('確認の文を aria-live で出す（第N週・未選択）', () => {
    renderInput(nthFri);
    const preview = screen.getByTestId('rule-preview');
    expect(preview).toHaveAttribute('aria-live', 'polite');
    expect(preview).toHaveTextContent('確認：[第2・4週] 金曜日');
    document.body.innerHTML = '';
    renderInput({ ...nthFri, weeks: [] });
    expect(screen.getByTestId('rule-preview')).toHaveTextContent('確認：まだ選ばれていません');
  });

  it('週の理由は週の欄の下に、曜日の理由は曜日の欄の下に出し、欄に aria-invalid を付ける', () => {
    renderInput(
      { ...nthFri, weeks: [], weekdays: [] },
      { week: '第N週の週を1つ以上選んでください', weekday: '曜日を選んでください' },
    );
    expect(screen.getByTestId('week-error')).toHaveTextContent('第N週の週を1つ以上選んでください');
    const weeks = screen.getByRole('group', { name: '収集する週' });
    expect(weeks).toHaveAttribute('aria-invalid', 'true');
    expect(weeks.getAttribute('aria-describedby')).toBe(screen.getByTestId('week-error').id);
    const weekdays = screen.getByRole('group', { name: '収集する曜日' });
    expect(weekdays).toHaveAttribute('aria-invalid', 'true');
  });
});
