import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { TitleInput } from './TitleInput';

const HEADING_ID = 'harness-heading';
const JA_TITLE = 'タイトル（任意・30文字まで）';
const EN_TITLE = 'Title (optional, up to 30 characters)';

// 欄の名前は、まわりの見出しから付ける（GOM-4 FR3.2）。ハーネスにも見出しを置く。
function Harness({
  onChange = vi.fn(),
  initial = '',
}: {
  onChange?: (value: string, composing: boolean) => void;
  initial?: string;
}) {
  const [value, setValue] = useState(initial);
  return (
    <section>
      <h2 id={HEADING_ID}>{JA_TITLE}</h2>
      <TitleInput
        value={value}
        language="ja"
        labelledBy={HEADING_ID}
        onChange={(next, composing) => {
          setValue(next);
          onChange(next, composing);
        }}
        onBlur={() => undefined}
      />
    </section>
  );
}

describe('TitleInput（タイトルの欄、BR1.1・NFR4.9・NFR5.7）', () => {
  it('欄の読み上げ名は、labelledBy で指した見出し「タイトル（任意・30文字まで）」になる（GOM-4 FR3.2）', () => {
    render(<Harness />);
    const input = screen.getByRole('textbox', { name: JA_TITLE });
    expect(input).toBe(screen.getByTestId('title-input'));
    expect(input).toHaveAttribute('aria-labelledby', HEADING_ID);
  });

  it('欄の上のラベルは出さず、「タイトル（任意・30文字まで）」の文字は見出しの1回だけ（GOM-4 FR3.1）', () => {
    const { container } = render(<Harness />);
    expect(container.querySelector('label')).toBeNull();
    expect(screen.getAllByText(JA_TITLE)).toHaveLength(1);
    expect(screen.getByText(JA_TITLE).tagName).toBe('H2');
  });

  it('文字数が説明として結び付く（GOM-4 FR3.3）', () => {
    render(<Harness initial="〇〇町" />);
    const input = screen.getByRole('textbox', { name: JA_TITLE });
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

  it('英語の画面では、英語の見出しから欄の名前が付き、ラベルは出さない', () => {
    const { container } = render(
      <section>
        <h2 id={HEADING_ID}>{EN_TITLE}</h2>
        <TitleInput value="" language="en" labelledBy={HEADING_ID} onChange={vi.fn()} onBlur={vi.fn()} />
      </section>,
    );
    expect(screen.getByRole('textbox', { name: EN_TITLE })).toBe(screen.getByTestId('title-input'));
    expect(screen.getByTestId('title-input')).toHaveAttribute('aria-labelledby', HEADING_ID);
    expect(container.querySelector('label')).toBeNull();
  });
});
