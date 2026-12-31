import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AddTypeButton } from './AddTypeButton';

describe('AddTypeButton（ゴミの種類を追加するボタン：GOM-1）', () => {
  it('「＋」の記号と「ゴミの種類を追加」の文字を出し、読み上げの名前は文字だけ（FR1.3・NFR2）', () => {
    render(<AddTypeButton language="ja" disabled={false} onAdd={vi.fn()} />);
    const button = screen.getByTestId('add-type');
    expect(button).toHaveTextContent('＋');
    expect(button).toHaveTextContent('ゴミの種類を追加');
    expect(button).toHaveAccessibleName('ゴミの種類を追加');
    expect(button).toBeEnabled();
    expect(button).not.toHaveAttribute('aria-describedby');
  });

  it('英語では "Add garbage type"（FR1.3）', () => {
    render(<AddTypeButton language="en" disabled={false} onAdd={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Add garbage type' })).toHaveAttribute('data-testid', 'add-type');
  });

  it('押すと onAdd を呼ぶ（FR2.1）', async () => {
    const onAdd = vi.fn();
    render(<AddTypeButton language="ja" disabled={false} onAdd={onAdd} />);
    await userEvent.setup().click(screen.getByTestId('add-type'));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it('disabled のときは押せず、理由「種類は20までです」を見える文字で添えて読み上げにもつなぐ（FR3.1・NFR2）', async () => {
    const onAdd = vi.fn();
    render(<AddTypeButton language="ja" disabled onAdd={onAdd} />);
    const button = screen.getByTestId('add-type');
    expect(button).toBeDisabled();
    const reason = screen.getByText('種類は20までです');
    expect(button.getAttribute('aria-describedby')).toBe(reason.id);
    expect(button).toHaveAccessibleDescription('種類は20までです');
    await userEvent.setup().click(button);
    expect(onAdd).not.toHaveBeenCalled();
  });
});
