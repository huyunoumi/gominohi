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

describe('WeekdayCalendar — 各曜日の［＋］', () => {
  function renderWithAdd(availability: Partial<Record<string, 'ok' | 'limit' | 'full'>> = {}) {
    const onAdd = vi.fn();
    const addState = (weekday: string) => availability[weekday] ?? 'ok';
    render(
      <WeekdayCalendar
        columns={arrange(defaultTypesForTest(), 'ja')}
        language="ja"
        onEdit={vi.fn()}
        onAdd={onAdd}
        addState={addState as (weekday: Weekday) => 'ok' | 'limit' | 'full'}
      />,
    );
    return { onAdd };
  }

  it('各曜日に「<曜日>にゴミを追加」のボタンを1つずつ出す（ゴミのボタンとは別）', () => {
    renderWithAdd();
    expect(screen.getAllByRole('button', { name: /にゴミを追加/ })).toHaveLength(7);
    expect(screen.getByTestId('add-fri')).toHaveAccessibleName('金曜日にゴミを追加');
    expect(screen.getByTestId('add-fri').closest('[data-testid^="type-badge-"]')).toBeNull();
  });

  it('押すと onAdd に曜日を渡す', async () => {
    const { onAdd } = renderWithAdd();
    await userEvent.setup().click(screen.getByTestId('add-sun'));
    expect(onAdd).toHaveBeenCalledWith('sun');
  });

  it('その曜日に5種類あるときは押せず、理由を見える文字で添えて読み上げにもつなぐ', () => {
    renderWithAdd({ fri: 'full' });
    const add = screen.getByTestId('add-fri');
    expect(add).toBeDisabled();
    const reason = within(screen.getByTestId('calendar-column-fri')).getByText('この曜日は5種類です');
    expect(add.getAttribute('aria-describedby')).toBe(reason.id);
  });

  it('20種類あるときはどの曜日も押せず、理由を添える', () => {
    renderWithAdd(Object.fromEntries(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((w) => [w, 'limit'])));
    for (const weekday of ['mon', 'sun']) {
      expect(screen.getByTestId(`add-${weekday}`)).toBeDisabled();
    }
    expect(screen.getAllByText('種類は20までです')).toHaveLength(7);
  });
});
