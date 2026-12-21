import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from './ConfirmDialog';

function renderDialog(message = '「燃えるゴミ」を削除しますか？') {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  const user = userEvent.setup();
  render(
    <ConfirmDialog
      message={message}
      okLabel="削除する"
      cancelLabel="やめる"
      danger
      onConfirm={onConfirm}
      onCancel={onCancel}
    />,
  );
  return { onConfirm, onCancel, user };
}

describe('ConfirmDialog（確認の小窓）', () => {
  it('役割は alertdialog で、文を名前として読み、開いたら「やめる」を指す', () => {
    renderDialog();
    const dialog = screen.getByRole('alertdialog', { name: '「燃えるゴミ」を削除しますか？' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByTestId('confirm-cancel')).toHaveFocus();
  });

  it('実行ボタンで onConfirm、「やめる」で onCancel', async () => {
    const { onConfirm, onCancel, user } = renderDialog();
    await user.click(screen.getByTestId('confirm-ok'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await user.click(screen.getByTestId('confirm-cancel'));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('Escape と外側を押すのは「やめる」と同じ', async () => {
    const { onCancel, onConfirm, user } = renderDialog();
    await user.keyboard('{Escape}');
    await user.click(screen.getByTestId('confirm-backdrop'));
    expect(onCancel).toHaveBeenCalledTimes(2);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('赤い実行ボタンにするときは見た目の印を付ける', () => {
    renderDialog();
    expect(screen.getByTestId('confirm-ok')).toHaveClass('button--danger');
  });

  it('名前は文字として出し、HTML として解釈しない', () => {
    renderDialog('「<img src=x onerror=alert(1)>」を削除しますか？');
    expect(screen.getByRole('alertdialog')).toHaveTextContent('「<img src=x onerror=alert(1)>」を削除しますか？');
    expect(document.querySelector('img')).toBeNull();
  });

  it('閉じると開く前の場所を指す', async () => {
    const user = userEvent.setup();
    function Opener() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            開く
          </button>
          {open && (
            <ConfirmDialog
              message="よろしいですか"
              okLabel="はい"
              cancelLabel="やめる"
              onConfirm={() => setOpen(false)}
              onCancel={() => setOpen(false)}
            />
          )}
        </>
      );
    }
    render(<Opener />);
    await user.click(screen.getByRole('button', { name: '開く' }));
    await user.click(screen.getByTestId('confirm-cancel'));
    expect(screen.getByRole('button', { name: '開く' })).toHaveFocus();
  });
});
