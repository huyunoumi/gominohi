import { afterEach, describe, expect, it, vi } from 'vitest';

async function load() {
  vi.resetModules();
  return import('./graphemes');
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('書記素の数え方（countGraphemes）', () => {
  it('ふつうの文字は1文字ずつ数える', async () => {
    const { countGraphemes } = await load();
    expect(countGraphemes('燃えるゴミ')).toBe(5);
    expect(countGraphemes('abc')).toBe(3);
  });

  it('空の文字は0', async () => {
    const { countGraphemes } = await load();
    expect(countGraphemes('')).toBe(0);
  });

  it('つないだ絵文字・結合文字・国旗をそれぞれ1文字と数える', async () => {
    const { countGraphemes } = await load();
    expect(countGraphemes('🧑‍🍳')).toBe(1);
    expect(countGraphemes('が')).toBe(1);
    expect(countGraphemes('🇯🇵')).toBe(1);
    expect(countGraphemes('🗑️ごみ')).toBe(3);
  });

  it('読み込んだ時点では Segmenter を作らず、初めて数えるときに作る', async () => {
    const Original = Intl.Segmenter;
    const spy = vi.fn(function (this: unknown, ...args: ConstructorParameters<typeof Intl.Segmenter>) {
      return new Original(...args);
    });
    vi.stubGlobal('Intl', { ...Intl, Segmenter: spy });
    const { countGraphemes } = await load();
    expect(spy).not.toHaveBeenCalled();
    countGraphemes('a');
    countGraphemes('b');
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('Intl.Segmenter がないときは UTF-16 の長さで数え、記録に1回だけ出す', async () => {
    vi.stubGlobal('Intl', { ...Intl, Segmenter: undefined });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { countGraphemes } = await load();
    expect(countGraphemes('🧑‍🍳')).toBe('🧑‍🍳'.length);
    expect(countGraphemes('SECRET-NAME-123')).toBe(15);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(warn.mock.calls)).toContain('SEGMENTER_MISSING');
    expect(JSON.stringify(warn.mock.calls)).not.toContain('SECRET');
  });
});

describe('先頭から切り詰める（truncateGraphemes）', () => {
  it('見た目の文字で数えて先頭から残し、つないだ絵文字を途中で切らない', async () => {
    const { truncateGraphemes } = await load();
    expect(truncateGraphemes('あいうえお', 3)).toBe('あいう');
    expect(truncateGraphemes('🧑‍🍳🧑‍🍳🧑‍🍳', 2)).toBe('🧑‍🍳🧑‍🍳');
    expect(truncateGraphemes('ab', 5)).toBe('ab');
  });

  it('Intl.Segmenter がないときは UTF-16 の長さで切る', async () => {
    vi.stubGlobal('Intl', { ...Intl, Segmenter: undefined });
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { truncateGraphemes } = await load();
    expect(truncateGraphemes('abcdef', 4)).toBe('abcd');
  });
});
