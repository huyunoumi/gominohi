import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { TitleInput } from './TitleInput';

function Harness({
  onChange = vi.fn(),
  initial = '',
}: {
  onChange?: (value: string, composing: boolean) => void;
  initial?: string;
}) {
  const [value, setValue] = useState(initial);
  return (
    <TitleInput
      value={value}
      language="ja"
      onChange={(next, composing) => {
        setValue(next);
        onChange(next, composing);
      }}
      onBlur={() => undefined}
    />
  );
}

describe('TitleInput（タイトルの欄、BR1.1・NFR4.9・NFR5.7）', () => {
  it('ラベル「タイトル（任意・30文字まで）」で取れ、文字数が説明として結び付く', () => {
    render(<Harness initial="〇〇町" />);
    const input = screen.getByLabelText('タイトル（任意・30文字まで）');
    expect(input).toBe(screen.getByTestId('title-input'));
    const count = screen.getByTestId('title-count');
    expect(count).toHaveTextContent('3/30');
    expect(input.getAttribute('aria-describedby')).toBe(count.id);
  });

  it('ブラウザの自動入力・スペルチェックを止め、name を持たない', () => {
    render(<Harness />);
    const input = screen.getByTestId('title-input');
    expect(input).toHaveAttribute('type', 'text');
    expect(input).toHaveAttribute('autocomplete', 'off');
    expect(input).toHaveAttribute('spellcheck', 'false');
    expect(input).toHaveAttribute('autocapitalize', 'off');
    expect(input).toHaveAttribute('autocorrect', 'off');
    expect(input).not.toHaveAttribute('name');
    expect(input).toHaveAttribute('placeholder', '例：〇〇町のゴミの日');
  });

  it('31文字目は入らず、貼り付けは先頭30文字、改行は取り除く', () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const input = screen.getByTestId('title-input');
    fireEvent.change(input, { target: { value: `${'あ'.repeat(29)}\nいう` } });
    expect(input).toHaveValue(`${'あ'.repeat(29)}い`);
    expect(onChange).toHaveBeenLastCalledWith(`${'あ'.repeat(29)}い`, false);
  });

  it('変換中は切らず、確定で切る（Chrome の順番：input のあとに compositionend）', () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const input = screen.getByTestId('title-input');
    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: 'あ'.repeat(32) } });
    expect(input).toHaveValue('あ'.repeat(32));
    expect(onChange).toHaveBeenLastCalledWith('あ'.repeat(32), true);
    fireEvent.compositionEnd(input);
    expect(input).toHaveValue('あ'.repeat(30));
    expect(onChange).toHaveBeenLastCalledWith('あ'.repeat(30), false);
  });

  it('1文字入れた直後に文字数が変わる（NFR3.8）', () => {
    render(<Harness />);
    fireEvent.change(screen.getByTestId('title-input'), { target: { value: '燃' } });
    expect(screen.getByTestId('title-count')).toHaveTextContent('1/30');
  });

  it('英語の画面では英語のラベルになる', () => {
    render(<TitleInput value="" language="en" onChange={vi.fn()} onBlur={vi.fn()} />);
    expect(screen.getByLabelText('Title (optional, up to 30 characters)')).toBeInTheDocument();
  });
});
