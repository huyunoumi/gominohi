import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import type { ColorCode } from '../domain/model/types';
import { ColorPicker } from './ColorPicker';

function Harness({ initial = 'red' }: { initial?: ColorCode }) {
  const [value, setValue] = useState<ColorCode>(initial);
  return <ColorPicker value={value} onChange={setValue} language="ja" />;
}

describe('ColorPicker（色を選ぶ部品）', () => {
  it('10色を radiogroup に並べ、色の名前を読む', () => {
    render(<Harness />);
    expect(screen.getByRole('radiogroup', { name: '色' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(10);
    expect(screen.getByRole('radio', { name: '赤' })).toHaveAttribute('aria-checked', 'true');
  });

  it('選んだものに ✓ を出す（色だけで示さない）', () => {
    render(<Harness initial="blue" />);
    expect(screen.getByTestId('color-blue')).toHaveTextContent('✓');
    expect(screen.getByTestId('color-red')).not.toHaveTextContent('✓');
  });

  it('押すとすぐ選んだ印が変わる', async () => {
    render(<Harness />);
    await userEvent.setup().click(screen.getByTestId('color-green'));
    expect(screen.getByTestId('color-green')).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('color-green')).toHaveTextContent('✓');
    expect(screen.getByTestId('color-red')).toHaveAttribute('aria-checked', 'false');
  });

  it('矢印キーで選ぶものを移し、端では反対の端へ回る', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    screen.getByTestId('color-red').focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByTestId('color-gray')).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('color-gray')).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('color-red')).toHaveFocus();
  });

  it('自由な色の入力欄はない', () => {
    render(<Harness />);
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(document.querySelector('input[type="color"]')).toBeNull();
  });
});
