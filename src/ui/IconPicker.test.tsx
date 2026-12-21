import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import type { IconCode } from '../domain/model/types';
import { IconPicker } from './IconPicker';

function Harness({ initial }: { initial: IconCode }) {
  const [value, setValue] = useState<IconCode>(initial);
  return (
    <>
      <IconPicker value={value} onChange={setValue} language="ja" />
      <output data-testid="value">{value}</output>
    </>
  );
}

describe('IconPicker（アイコンを選ぶ部品）', () => {
  it('「用意したアイコン」「絵文字」の2つのタブを tablist で出す', () => {
    render(<Harness initial="trash" />);
    const tablist = screen.getByRole('tablist');
    expect(
      within(tablist)
        .getAllByRole('tab')
        .map((t) => t.textContent),
    ).toEqual(['用意したアイコン', '絵文字']);
  });

  it('線画を選んでいれば用意したアイコンのタブで開き、13個を radiogroup に並べる', () => {
    render(<Harness initial="burnable" />);
    expect(screen.getByTestId('icon-tab-prepared')).toHaveAttribute('aria-selected', 'true');
    const group = screen.getByRole('radiogroup', { name: '用意したアイコン' });
    expect(within(group).getAllByRole('radio')).toHaveLength(13);
    expect(screen.getByTestId('icon-burnable')).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'ごみ箱' })).toHaveAttribute('aria-checked', 'false');
  });

  it('絵文字を選んでいれば絵文字のタブで開き、30個を並べる', () => {
    render(<Harness initial="emoji-fire" />);
    expect(screen.getByTestId('icon-tab-emoji')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getAllByRole('radio')).toHaveLength(30);
    expect(screen.getByRole('radio', { name: '絵文字 🔥' })).toHaveAttribute('aria-checked', 'true');
  });

  it('タブは左右の矢印キーで移り、選んだタブだけが Tab で止まる場所になる', async () => {
    const user = userEvent.setup();
    render(<Harness initial="trash" />);
    screen.getByTestId('icon-tab-prepared').focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('icon-tab-emoji')).toHaveFocus();
    expect(screen.getByTestId('icon-tab-emoji')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('icon-tab-emoji')).toHaveAttribute('tabindex', '0');
    expect(screen.getByTestId('icon-tab-prepared')).toHaveAttribute('tabindex', '-1');
  });

  it('押すと選び、矢印キーで次のものを選ぶ', async () => {
    const user = userEvent.setup();
    render(<Harness initial="trash" />);
    await user.click(screen.getByTestId('icon-glass'));
    expect(screen.getByTestId('value')).toHaveTextContent('glass');
    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('value')).toHaveTextContent('non-burnable');
    expect(screen.getByTestId('icon-non-burnable')).toHaveFocus();
  });

  it('アイコンの絵と絵文字は飾りとして読み上げない（名前だけを読む）', () => {
    render(<Harness initial="emoji-fire" />);
    const radio = screen.getByTestId('icon-emoji-fire');
    expect(within(radio).getByText('🔥')).toHaveAttribute('aria-hidden', 'true');
  });
});
