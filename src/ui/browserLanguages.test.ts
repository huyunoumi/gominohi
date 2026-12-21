import { describe, expect, it } from 'vitest';
import { readBrowserLanguages } from './browserLanguages';

describe('readBrowserLanguages（ブラウザの言語の読み取り：entities.md の BrowserLanguages）', () => {
  it('navigator.languages があればその並び', () => {
    expect(readBrowserLanguages({ languages: ['en-US', 'ja'], language: 'en-US' })).toEqual(['en-US', 'ja']);
  });

  it('languages が空なら navigator.language の1つだけ', () => {
    expect(readBrowserLanguages({ languages: [], language: 'ja-JP' })).toEqual(['ja-JP']);
  });

  it('どちらもなければ空', () => {
    expect(readBrowserLanguages({ languages: [], language: '' })).toEqual([]);
    expect(readBrowserLanguages({})).toEqual([]);
    expect(readBrowserLanguages(null)).toEqual([]);
  });

  it('引数を渡さなければ、ブラウザの navigator を読む（テストの準備で ja-JP に固定）', () => {
    expect(readBrowserLanguages()).toEqual(['ja-JP']);
  });
});
