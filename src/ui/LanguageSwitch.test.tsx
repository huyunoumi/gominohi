import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LanguageSwitch } from './LanguageSwitch';

describe('LanguageSwitch（言語の切り替え：BR1.3・NFR4.11）', () => {
  it('日本語の表示ではラベル「表示の言語」で select が取れ、今の言語が選ばれている', () => {
    render(<LanguageSwitch language="ja" onChange={vi.fn()} />);
    const select = screen.getByLabelText('表示の言語');
    expect(select.tagName).toBe('SELECT');
    expect(select).toHaveValue('ja');
    expect(select).toHaveAttribute('data-testid', 'language-switch');
  });

  it('英語の表示ではラベル「Language」で取れる', () => {
    render(<LanguageSwitch language="en" onChange={vi.fn()} />);
    expect(screen.getByLabelText('Language')).toHaveValue('en');
  });

  it('選択肢は「日本語」（lang="ja"）と「English」（lang="en"）で、表示の言語にかかわらず同じ書き方', () => {
    for (const language of ['ja', 'en'] as const) {
      const { unmount } = render(<LanguageSwitch language={language} onChange={vi.fn()} />);
      const options = within(screen.getByTestId('language-switch')).getAllByRole('option');
      expect(options.map((option) => [option.textContent, option.getAttribute('lang')])).toEqual([
        ['日本語', 'ja'],
        ['English', 'en'],
      ]);
      unmount();
    }
  });

  it('ラベルは aria-label ではなく、見た目では隠した label 要素', () => {
    render(<LanguageSwitch language="ja" onChange={vi.fn()} />);
    const select = screen.getByTestId('language-switch');
    expect(select).not.toHaveAttribute('aria-label');
    const label = document.querySelector(`label[for="${select.id}"]`);
    expect(label).toHaveTextContent('表示の言語');
    expect(label).toHaveClass('visually-hidden');
  });

  it('選ぶと onChange が選んだ言語で呼ばれる', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<LanguageSwitch language="ja" onChange={onChange} />);
    await user.selectOptions(screen.getByTestId('language-switch'), 'en');
    expect(onChange).toHaveBeenCalledWith('en');
  });
});
