import { describe, expect, it } from 'vitest';
import { EMOJI_CHARS } from './emoji';
import { EMOJI_ICON_CODES } from './types';

// NFR1.3：決めた30個（すべて Unicode 11.0 まで）。表が知らないうちに変わったことを見つけるため、ここに書いて比べる。
const EXPECTED = [
  '🔥',
  '🗑️',
  '♻️',
  '📰',
  '🧴',
  '🥫',
  '🍾',
  '📦',
  '🔋',
  '💡',
  '👕',
  '🌿',
  '⚠️',
  '🧹',
  '🛢️',
  '🌱',
  '🥤',
  '🍶',
  '🧻',
  '🧽',
  '🧺',
  '👟',
  '🧸',
  '📺',
  '💻',
  '📱',
  '🛋️',
  '🛏️',
  '🍳',
  '🌳',
];

// Unicode 12.0 以降の絵文字の例（古い端末で □ になりうる）。
const NEWER_THAN_11 = ['🪴', '🪣', '🪑', '🧇', '🦺', '🪒'];

describe('絵文字の表（emoji）', () => {
  it('表の鍵は絵文字の記号30個と同じ', () => {
    expect(Object.keys(EMOJI_CHARS).sort()).toEqual([...EMOJI_ICON_CODES].sort());
  });

  it('記号の順に並べると、決めた30個の文字と一致する', () => {
    expect(EMOJI_ICON_CODES.map((code) => EMOJI_CHARS[code])).toEqual(EXPECTED);
  });

  it('どれも空でなく、重なりがない', () => {
    const chars = Object.values(EMOJI_CHARS);
    for (const char of chars) expect(char.length).toBeGreaterThan(0);
    expect(new Set(chars).size).toBe(30);
  });

  it('Unicode 11.0 より新しい絵文字を含まない', () => {
    const chars = Object.values(EMOJI_CHARS);
    for (const newer of NEWER_THAN_11) expect(chars).not.toContain(newer);
  });
});
