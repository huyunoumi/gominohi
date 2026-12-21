import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { NoticeCard } from './NoticeCard';

describe('NoticeCard（お知らせのカード：BR3.1・NFR4.10）', () => {
  it('案内（info）は role="status" で、表示の言語の文言', () => {
    render(<NoticeCard kind="info" language="ja" onDismiss={vi.fn()} />);
    const card = screen.getByRole('status');
    expect(card).toHaveAttribute('data-testid', 'notice-info');
    expect(card).toHaveTextContent('収集日は例です。お住まいの地域に合わせて直してください。');
  });

  it.each([
    ['warning-storage', "Settings can't be saved in this browser"],
    ['warning-load', "Your saved settings couldn't be read"],
    ['warning-newer', 'Your settings were saved by a newer version'],
  ] as const)('警告 %s は role="alert" で、英語の表示なら英語の文言', (kind, text) => {
    render(<NoticeCard kind={kind} language="en" onDismiss={vi.fn()} />);
    const card = screen.getByRole('alert');
    expect(card).toHaveAttribute('data-testid', `notice-${kind}`);
    expect(card).toHaveTextContent(text);
  });

  it('閉じるボタンの名前は「お知らせを閉じる」／「Close notice」で、押すと onDismiss', async () => {
    const onDismiss = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(<NoticeCard kind="warning-load" language="ja" onDismiss={onDismiss} />);
    const button = screen.getByRole('button', { name: 'お知らせを閉じる' });
    expect(button).toHaveAttribute('data-testid', 'notice-dismiss-warning-load');
    await user.click(button);
    expect(onDismiss).toHaveBeenCalledTimes(1);
    rerender(<NoticeCard kind="warning-load" language="en" onDismiss={onDismiss} />);
    expect(screen.getByRole('button', { name: 'Close notice' })).toBeInTheDocument();
  });

  it('出てもフォーカスを動かさない', () => {
    const { rerender } = render(
      <>
        <button type="button">before</button>
        <NoticeCard kind="info" language="ja" hidden onDismiss={vi.fn()} />
      </>,
    );
    const before = screen.getByRole('button', { name: 'before' });
    before.focus();
    rerender(
      <>
        <button type="button">before</button>
        <NoticeCard kind="info" language="ja" onDismiss={vi.fn()} />
      </>,
    );
    expect(screen.getByTestId('notice-info')).toBeVisible();
    expect(document.activeElement).toBe(before);
  });

  it('hidden のときは見えず、読み上げの対象にもならない', () => {
    render(<NoticeCard kind="warning-storage" language="ja" hidden onDismiss={vi.fn()} />);
    expect(screen.getByTestId('notice-warning-storage')).not.toBeVisible();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
