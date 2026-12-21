import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { NoticeList, type NoticeVisibility } from './NoticeList';

const CARD_ID = /^notice-(info|warning-storage|warning-load|warning-newer)$/;

function visibleCardIds(): string[] {
  return screen
    .getAllByTestId(CARD_ID)
    .filter((card) => !card.hidden)
    .map((card) => card.getAttribute('data-testid') ?? '');
}

const ALL: NoticeVisibility = { 'warning-storage': true, 'warning-load': true, 'warning-newer': true, info: true };

describe('NoticeList（カードの並び：BR3.1）', () => {
  it('並び順は 保存できない → 読み込めなかった → 新しい版 → 案内', () => {
    render(<NoticeList visible={ALL} language="ja" onDismiss={vi.fn()} />);
    expect(visibleCardIds()).toEqual([
      'notice-warning-storage',
      'notice-warning-load',
      'notice-warning-newer',
      'notice-info',
    ]);
    expect(screen.getAllByRole('alert')).toHaveLength(3);
    expect(screen.getAllByRole('status')).toHaveLength(1);
  });

  it('見せないカードは出さない（同じ要素を残して隠す）', () => {
    render(
      <NoticeList
        visible={{ 'warning-storage': false, 'warning-load': true, 'warning-newer': false, info: false }}
        language="en"
        onDismiss={vi.fn()}
      />,
    );
    expect(visibleCardIds()).toEqual(['notice-warning-load']);
    expect(screen.getByRole('alert')).toHaveTextContent("Your saved settings couldn't be read");
  });

  it('出し直しても同じ要素のまま（作り直さないので二重に読まれない：BR3.4）', () => {
    const hiddenAll: NoticeVisibility = {
      'warning-storage': false,
      'warning-load': false,
      'warning-newer': false,
      info: false,
    };
    const { rerender } = render(<NoticeList visible={hiddenAll} language="ja" onDismiss={vi.fn()} />);
    const before = screen.getByTestId('notice-warning-storage');
    rerender(<NoticeList visible={{ ...hiddenAll, 'warning-storage': true }} language="ja" onDismiss={vi.fn()} />);
    expect(screen.getByTestId('notice-warning-storage')).toBe(before);
    expect(before).toBeVisible();
  });

  it('閉じるボタンで、そのカードの種類を onDismiss に渡す', async () => {
    const onDismiss = vi.fn();
    const user = userEvent.setup();
    render(<NoticeList visible={ALL} language="ja" onDismiss={onDismiss} />);
    await user.click(screen.getByTestId('notice-dismiss-warning-newer'));
    await user.click(screen.getByTestId('notice-dismiss-info'));
    expect(onDismiss.mock.calls).toEqual([['warning-newer'], ['info']]);
  });
});
