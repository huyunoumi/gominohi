import { describe, expect, it } from 'vitest';
import { detectLanguage } from './detectLanguage';

describe('detectLanguage（ブラウザの言語での表示の言語：BR1.1・NFR1.5）', () => {
  it('並びが空なら en', () => {
    expect(detectLanguage([])).toBe('en');
  });

  it.each([['ja'], ['ja-JP'], ['JA'], ['Ja-jp']])('先頭が %s なら ja', (first) => {
    expect(detectLanguage([first])).toBe('ja');
  });

  it('先頭が en-US なら en', () => {
    expect(detectLanguage(['en-US'])).toBe('en');
  });

  it('先頭だけを見る（fr が先頭で ja が2番目なら en）', () => {
    expect(detectLanguage(['fr', 'ja'])).toBe('en');
  });

  it('ja か ja- で始まるものだけを日本語にする（jav は en）', () => {
    expect(detectLanguage(['jav'])).toBe('en');
    expect(detectLanguage(['jam-JM'])).toBe('en');
  });

  it('知らない値・空の文字は en', () => {
    expect(detectLanguage([''])).toBe('en');
    expect(detectLanguage(['x'.repeat(1000)])).toBe('en');
  });
});
