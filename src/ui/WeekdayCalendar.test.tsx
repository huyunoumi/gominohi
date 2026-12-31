import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { arrange } from '../domain/WeeklyArrangement';
import { defaultTypesForTest } from '../domain/model/__fixtures__/garbageTypes';
import type { GarbageType, Weekday } from '../domain/model/types';
import { WeekdayCalendar } from './WeekdayCalendar';

function renderCalendar(types: GarbageType[] = defaultTypesForTest(), onEdit = vi.fn()) {
  render(<WeekdayCalendar columns={arrange(types, 'ja')} language="ja" onEdit={onEdit} />);
  return { onEdit, region: screen.getByRole('region', { name: '曜日カレンダー' }) };
}

describe('WeekdayCalendar', () => {
  it('見出し「曜日カレンダー」（h2）の領域を作る', () => {
    const { region } = renderCalendar();
    expect(within(region).getByRole('heading', { level: 2, name: '曜日カレンダー' })).toBeInTheDocument();
  });

  it('月〜日の7列を、曜日の見出し（h3）つきで並べる', () => {
    const { region } = renderCalendar();
    const headings = within(region).getAllByRole('heading', { level: 3 });
    expect(headings.map((h) => h.textContent)).toEqual(['月', '火', '水', '木', '金', '土', '日']);
    expect(within(region).getAllByTestId(/^calendar-column-/)).toHaveLength(7);
  });

  it('種類のない曜日は「なし」', () => {
    renderCalendar([]);
    expect(screen.getAllByText('なし')).toHaveLength(7);
  });

  it('列の中は追加した順に並べる', () => {
    const types = defaultTypesForTest().map((t) =>
      t.id === 'plastic' ? { ...t, rule: { weekdays: ['mon' as const], frequency: 'every' as const } } : t,
    );
    renderCalendar(types);
    const mon = screen.getByTestId('calendar-column-mon');
    expect(
      within(mon)
        .getAllByRole('button')
        .map((b) => b.dataset.testid),
    ).toEqual(['type-badge-burnable', 'type-badge-plastic']);
  });

  it('ゴミを押すと onEdit に種類と曜日を渡す', async () => {
    const { onEdit } = renderCalendar();
    const user = userEvent.setup();
    await user.click(within(screen.getByTestId('calendar-column-thu')).getByTestId('type-badge-burnable'));
    expect(onEdit).toHaveBeenCalledWith('burnable', 'thu');
  });
});

describe('WeekdayCalendar — 曜日の列に追加ボタンを置かない（GOM-1）', () => {
  it('どの曜日の列にも追加のボタンがなく、列の中のボタンはゴミのボタンだけ（FR1.1）', () => {
    renderCalendar();
    for (const weekday of ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as Weekday[]) {
      const buttons = within(screen.getByTestId(`calendar-column-${weekday}`)).queryAllByRole('button');
      for (const button of buttons) expect(button.dataset.testid).toMatch(/^type-badge-/);
    }
    expect(screen.queryByRole('button', { name: /追加/ })).toBeNull();
    expect(screen.queryByTestId(/^add-/)).toBeNull();
  });
});
