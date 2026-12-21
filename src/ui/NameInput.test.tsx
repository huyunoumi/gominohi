import { fireEvent, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { NameInput } from './NameInput';

function Harness({ initial = '', errorMessage = null }: { initial?: string; errorMessage?: string | null }) {
  const [value, setValue] = useState(initial);
  return <NameInput value={value} onChange={setValue} label="名前" errorMessage={errorMessage} />;
}

function input(): HTMLInputElement {
  return screen.getByTestId('name-input');
}

describe('NameInput（名前の欄）', () => {
  it('右に「n/20」を見た目の文字数で出す', async () => {
    render(<Harness initial="🧑‍🍳ごみ" />);
    expect(screen.getByTestId('name-count')).toHaveTextContent('3/20');
    await userEvent.setup().type(input(), 'ab');
    expect(screen.getByTestId('name-count')).toHaveTextContent('5/20');
  });

  it('21文字目は入らない', async () => {
    render(<Harness initial={'あ'.repeat(20)} />);
    await userEvent.setup().type(input(), 'い');
    expect(input().value).toBe('あ'.repeat(20));
  });

  it('貼り付けは先頭の20文字だけを入れる', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(input());
    await user.paste('x'.repeat(25));
    expect(input().value).toBe('x'.repeat(20));
  });

  it('変換中は切り詰めず、確定したときに20文字で切る', () => {
    render(<Harness initial={'あ'.repeat(19)} />);
    fireEvent.compositionStart(input());
    fireEvent.change(input(), { target: { value: `${'あ'.repeat(19)}かんじ` } });
    expect(input().value).toBe(`${'あ'.repeat(19)}かんじ`);
    fireEvent.compositionEnd(input(), { data: '漢字' });
    fireEvent.change(input(), { target: { value: `${'あ'.repeat(19)}漢字` } });
    expect(input().value).toBe(`${'あ'.repeat(19)}漢`);
  });

  it('Chrome の順（確定の input が compositionend より先）でも、変換が終わった時点で20文字に切る', () => {
    render(<Harness />);
    fireEvent.compositionStart(input());
    fireEvent.change(input(), { target: { value: `${'あ'.repeat(19)}漢字` } });
    expect(input().value).toBe(`${'あ'.repeat(19)}漢字`);
    fireEvent.compositionEnd(input(), { data: '漢字' });
    expect(input().value).toBe(`${'あ'.repeat(19)}漢`);
  });

  it('改行を取り除く', () => {
    render(<Harness />);
    fireEvent.change(input(), { target: { value: 'び\nん\r' } });
    expect(input().value).toBe('びん');
  });

  it('maxlength を使わない', () => {
    render(<Harness />);
    expect(input()).not.toHaveAttribute('maxlength');
  });

  it('理由があれば欄の下に出し、aria-invalid と aria-describedby でつなぐ', () => {
    render(<Harness errorMessage="名前を入力してください" />);
    const error = screen.getByTestId('name-error');
    expect(error).toHaveTextContent('名前を入力してください');
    expect(input()).toHaveAttribute('aria-invalid', 'true');
    expect(input().getAttribute('aria-describedby')).toContain(error.id);
  });
});
