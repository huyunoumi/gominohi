import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { arrange } from '../domain/WeeklyArrangement';
import { defaultTypesForTest } from '../domain/model/__fixtures__/garbageTypes';
import { WEEKDAYS, type GarbageType, type Weekday } from '../domain/model/types';
import { createMemoryStore } from '../storage/__fixtures__/stores';
import { PrintSheet } from './PrintSheet';
import { messageText } from '../i18n/messages';
import { renderScreen } from './__fixtures__/screen';

function fullData(): GarbageType[] {
  // 上限のデータ：どの曜日にも5種類、名前は20文字、どれも第N週つき（BR5.4）
  return WEEKDAYS.flatMap((weekday, day) =>
    Array.from({ length: 5 }, (_, i) => ({
      id: `${weekday}-${i}`,
      name: `${'長'.repeat(18)}${day}${i}`,
      icon: 'paper' as const,
      color: 'gray' as const,
      rule: { weekdays: [weekday], frequency: 'nth' as const, weeks: [1, 3, 5] },
      addedOrder: day * 5 + i,
    })),
  );
}

/** 指定した曜日だけに毎週出す種類（名前は id と同じ）。並びは渡した順。 */
function typesOn(spec: readonly (readonly [string, Weekday])[]): GarbageType[] {
  return spec.map(([id, weekday], addedOrder) => ({
    id,
    name: id,
    icon: 'paper' as const,
    color: 'gray' as const,
    rule: { weekdays: [weekday], frequency: 'every' as const },
    addedOrder,
  }));
}

/** 本体（tbody）の各行の、月〜日のセルの文字（なければ空文字）。 */
function bodyRows(): string[][] {
  const body = screen.getByTestId('print-sheet').querySelector('tbody');
  if (body === null) throw new Error('tbody がない');
  return within(body)
    .getAllByRole('row')
    .map((row) =>
      within(row)
        .getAllByRole('cell')
        .map(
          (cell) => cell.querySelector('.type-badge__name, .print-sheet__none')?.textContent ?? cell.textContent ?? '',
        ),
    );
}

describe('PrintSheet — ゴミの順番ごとの行（GOM-2、FR2.3（変更））', () => {
  it('行の数は一番多い曜日のゴミの数で、n 行目には各曜日の n 番目が入り、ない曜日のセルは空', () => {
    const types = typesOn([
      ['火1', 'tue'],
      ['金1', 'fri'],
      ['火2', 'tue'],
      ['金2', 'fri'],
      ['金3', 'fri'],
      ['月1', 'mon'],
    ]);
    render(<PrintSheet columns={arrange(types, 'ja')} title="" siteUrl="" language="ja" />);
    expect(bodyRows()).toEqual([
      ['月1', '火1', 'なし', 'なし', '金1', 'なし', 'なし'],
      ['', '火2', '', '', '金2', '', ''],
      ['', '', '', '', '金3', '', ''],
    ]);
  });

  it('空のセルには何も置かない（「なし」は1行目だけ）', () => {
    render(
      <PrintSheet
        columns={arrange(
          typesOn([
            ['水1', 'wed'],
            ['水2', 'wed'],
          ]),
          'ja',
        )}
        title=""
        siteUrl=""
        language="ja"
      />,
    );
    const body = screen.getByTestId('print-sheet').querySelector('tbody');
    if (body === null) throw new Error('tbody がない');
    const secondRow = within(body).getAllByRole('row')[1];
    if (secondRow === undefined) throw new Error('2行目がない');
    const secondRowCells = within(secondRow).getAllByRole('cell');
    expect(secondRowCells).toHaveLength(7);
    secondRowCells.forEach((cell, index) => {
      if (index === 2) return;
      expect(cell).toBeEmptyDOMElement();
    });
    expect(within(body).getAllByText('なし')).toHaveLength(6);
  });

  it('どの曜日にもゴミがないときは1行で、すべて「なし」', () => {
    render(<PrintSheet columns={arrange([], 'ja')} title="" siteUrl="" language="ja" />);
    expect(bodyRows()).toEqual([['なし', 'なし', 'なし', 'なし', 'なし', 'なし', 'なし']]);
  });

  it('上限のデータ（どの曜日にも5種類）では5行', () => {
    render(<PrintSheet columns={arrange(fullData(), 'ja')} title="" siteUrl="" language="ja" />);
    const rows = bodyRows();
    expect(rows).toHaveLength(5);
    expect(rows.every((row) => row.length === 7 && row.every((text) => text.length > 0))).toBe(true);
  });
});

describe('PrintPanel と PrintSheet', () => {
  it('印刷ボタンでブラウザの印刷機能を呼ぶ', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const { user } = renderScreen(createMemoryStore());
    const region = screen.getByRole('region', { name: 'タイトル（任意・30文字まで）' });
    await user.click(within(region).getByTestId('print-button'));
    expect(print).toHaveBeenCalledTimes(1);
  });

  it('一覧表は月〜日の7列', () => {
    render(<PrintSheet columns={arrange(defaultTypesForTest(), 'ja')} title="" siteUrl="" language="ja" />);
    const sheet = screen.getByTestId('print-sheet');
    const headers = within(sheet).getAllByRole('columnheader');
    expect(headers.map((h) => h.textContent)).toEqual(['月', '火', '水', '木', '金', '土', '日']);
    expect(within(sheet).getAllByRole('cell')).toHaveLength(7);
    expect(within(sheet).getByText('[第2・4週]')).toBeInTheDocument();
  });

  it('タイトルが空なら見出しは「ゴミの日カレンダー」', () => {
    render(<PrintSheet columns={arrange([], 'ja')} title="" siteUrl="" language="ja" />);
    expect(screen.getByTestId('print-title')).toHaveTextContent('ゴミの日カレンダー');
  });

  it('下の行にサービス名と本番のアドレスを出す。アドレスの設定が空なら出さない', () => {
    const { unmount } = render(
      <PrintSheet columns={arrange([], 'ja')} title="" siteUrl="https://gominohi.vercel.app" language="ja" />,
    );
    expect(screen.getByTestId('print-footer')).toHaveTextContent('ゴミの日カレンダー https://gominohi.vercel.app');
    unmount();
    render(<PrintSheet columns={arrange([], 'ja')} title="" siteUrl="" language="ja" />);
    expect(screen.getByTestId('print-footer')).toHaveTextContent(/^ゴミの日カレンダー$/);
  });

  it('上限のデータ（35件・20文字・第N週）でも全件を出す', () => {
    const types = fullData();
    render(<PrintSheet columns={arrange(types, 'ja')} title="" siteUrl="" language="ja" />);
    for (const type of types) {
      expect(screen.getByText(type.name)).toBeInTheDocument();
    }
  });

  it('タイトルがあれば見出しはタイトル、言語が英語で空ならサービス名の英語（BR1.2）', () => {
    const { unmount } = render(
      <PrintSheet columns={arrange([], 'ja')} title="〇〇町のゴミの日" siteUrl="" language="ja" />,
    );
    expect(screen.getByTestId('print-title').textContent).toBe('〇〇町のゴミの日');
    unmount();
    render(<PrintSheet columns={arrange([], 'en')} title="" siteUrl="" language="en" />);
    expect(screen.getByTestId('print-title').textContent).toBe(messageText('en', 'app.title'));
  });

  it('HTML のようなタイトルも文字として出し、要素を作らない（NFR6.6）', () => {
    for (const title of ['<img src=x onerror=alert(1)>', '<b>燃</b>']) {
      const { unmount } = render(<PrintSheet columns={arrange([], 'ja')} title={title} siteUrl="" language="ja" />);
      const heading = screen.getByTestId('print-title');
      expect(heading.textContent).toBe(title);
      expect(heading.querySelector('img, b')).toBeNull();
      unmount();
    }
  });
});
