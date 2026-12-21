import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { arrange } from '../domain/WeeklyArrangement';
import { defaultTypesForTest } from '../domain/model/__fixtures__/garbageTypes';
import { WEEKDAYS, type GarbageType } from '../domain/model/types';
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

describe('PrintPanel と PrintSheet', () => {
  it('印刷ボタンでブラウザの印刷機能を呼ぶ', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const { user } = renderScreen(createMemoryStore());
    const region = screen.getByRole('region', { name: '印刷' });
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
