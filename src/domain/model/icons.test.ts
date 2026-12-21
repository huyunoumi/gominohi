import { describe, expect, it } from 'vitest';
import { ICON_COMPONENTS } from './icons';
import { LINE_ICON_CODES } from './types';

describe('線画の記号と絵の対応（icons）', () => {
  it('線画の表の鍵は線画の記号13個と同じ', () => {
    expect(Object.keys(ICON_COMPONENTS).sort()).toEqual([...LINE_ICON_CODES].sort());
  });

  it('どの線画の記号にも部品がある', () => {
    for (const code of LINE_ICON_CODES) {
      expect(ICON_COMPONENTS[code]).toBeDefined();
    }
  });

  it('同じ部品を2つの記号に使い回さない', () => {
    expect(new Set(Object.values(ICON_COMPONENTS)).size).toBe(LINE_ICON_CODES.length);
  });
});
