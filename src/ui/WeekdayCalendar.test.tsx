import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { arrange } from '../domain/WeeklyArrangement';
import { defaultTypesForTest } from '../domain/model/__fixtures__/garbageTypes';
import { PER_WEEKDAY_MAX, type GarbageType, type Weekday } from '../domain/model/types';
import appCss from '../styles/app.css?raw';
import { WeekdayCalendar } from './WeekdayCalendar';

function renderCalendar(types: GarbageType[] = defaultTypesForTest(), onEdit = vi.fn()) {
  render(<WeekdayCalendar columns={arrange(types, 'ja')} language="ja" onEdit={onEdit} />);
  return { onEdit, region: screen.getByRole('region', { name: '曜日カレンダー' }) };
}

describe('WeekdayCalendar', () => {
  it('名前「曜日カレンダー」の領域を作り、その見出しも文字も画面に出さない（GOM-4 FR1.1・NFR1）', () => {
    const { region } = renderCalendar();
    expect(region).toHaveAttribute('aria-label', '曜日カレンダー');
    expect(within(region).queryByRole('heading', { name: '曜日カレンダー' })).toBeNull();
    expect(within(region).queryByText('曜日カレンダー')).toBeNull();
    expect(region.querySelector('#calendar-heading')).toBeNull();
  });

  it('英語の画面では、名前 "Weekly calendar" の領域で、その見出しも文字も出さない（GOM-4 FR1.1・NFR1）', () => {
    render(<WeekdayCalendar columns={arrange(defaultTypesForTest(), 'en')} language="en" onEdit={vi.fn()} />);
    const region = screen.getByRole('region', { name: 'Weekly calendar' });
    expect(within(region).queryByRole('heading', { name: 'Weekly calendar' })).toBeNull();
    expect(within(region).queryByText('Weekly calendar')).toBeNull();
  });

  it('月〜日の7列を、曜日の見出し（h2）つきで並べる（GOM-4 NFR2）', () => {
    const { region } = renderCalendar();
    const headings = within(region).getAllByRole('heading', { level: 2 });
    expect(headings.map((h) => h.textContent)).toEqual(['月', '火', '水', '木', '金', '土', '日']);
    expect(within(region).queryAllByRole('heading', { level: 3 })).toHaveLength(0);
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

describe('WeekdayCalendar — 曜日をまたいで行をそろえるスタイル（GOM-2、FR2.3（変更））', () => {
  /** スタイルの中の、ある選択子の指定のかたまり（幅 768px 以上の範囲にある最初のもの）。 */
  function ruleOf(selector: string): string {
    const wide = appCss.slice(appCss.indexOf('@media (min-width: 768px)'));
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`).exec(wide);
    if (match?.[1] === undefined) throw new Error(`${selector} の指定がない`);
    return match[1];
  }

  it('行の数は「曜日の名前の1行＋1つの曜日に置けるゴミの上限（PER_WEEKDAY_MAX）」と同じ', () => {
    expect(ruleOf('.calendar-grid')).toContain(`grid-template-rows: auto repeat(${PER_WEEKDAY_MAX}, auto)`);
    expect(ruleOf('.calendar-column')).toContain(`grid-row: span ${PER_WEEKDAY_MAX + 1}`);
    expect(ruleOf('.calendar-column__items')).toContain(`grid-row: 2 / span ${PER_WEEKDAY_MAX}`);
  });

  it('列と列の中の一覧は、行を subgrid で受け継ぐ', () => {
    expect(ruleOf('.calendar-column')).toContain('grid-template-rows: subgrid');
    expect(ruleOf('.calendar-column__items')).toContain('grid-template-rows: subgrid');
  });
});

describe('WeekdayCalendar — カードの見出しのスタイルを曜日の見出しに効かせない（GOM-4 NFR2・NFR4）', () => {
  it('カードの見出しの指定は、カードの子の h2 だけに効く（.card > h2）', () => {
    expect(appCss).not.toMatch(/\.card h2\b/);
    expect(appCss.match(/\.card > h2\s*\{/g)).toHaveLength(2);
  });
});
