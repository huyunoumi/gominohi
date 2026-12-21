import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { messageText } from '../i18n/messages';
import { MobilePrintHint } from './MobilePrintHint';

describe('MobilePrintHint（スマートフォンの印刷の案内、BR2.6）', () => {
  it('日本語の案内を出す。見せる・隠すは幅のスタイルで切り替える', () => {
    render(<MobilePrintHint language="ja" />);
    const hint = screen.getByTestId('print-mobile-hint');
    expect(hint).toHaveTextContent(messageText('ja', 'print.mobileHint'));
    expect(hint).toHaveClass('print-mobile-hint');
  });

  it('英語の画面では英語の案内になる', () => {
    render(<MobilePrintHint language="en" />);
    expect(screen.getByTestId('print-mobile-hint')).toHaveTextContent(messageText('en', 'print.mobileHint'));
  });
});
