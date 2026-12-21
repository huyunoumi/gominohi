import { describe, expect, it } from 'vitest';
import { COLOR_CODES, COLOR_VALUES, UI_COLORS, contrastRatio, isColorCode } from './colors';

const WHITE = '#FFFFFF';
const MIN_CONTRAST = 4.5;

describe('色の表（colors）', () => {
  it('色の記号は10色で、design-system-mapping の並び順', () => {
    expect(COLOR_CODES).toEqual(['red', 'brown', 'ochre', 'green', 'teal', 'blue', 'indigo', 'purple', 'pink', 'gray']);
  });

  it('各色に #RRGGBB の値がある', () => {
    for (const code of COLOR_CODES) {
      expect(COLOR_VALUES[code]).toMatch(/^#[0-9A-F]{6}$/);
    }
  });

  it('明るさの差の計算は WCAG 2.1 の式（白と黒は 21:1、同じ色は 1:1）', () => {
    expect(contrastRatio('#FFFFFF', '#000000')).toBeCloseTo(21, 5);
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#777777', '#777777')).toBeCloseTo(1, 5);
  });

  it('#RRGGBB の形でない色は計算できない（誤りとして知らせる）', () => {
    expect(() => contrastRatio('red', '#FFFFFF')).toThrow('#RRGGBB');
  });

  it.each(COLOR_CODES)('色の丸 %s の上の白いアイコンは 4.5:1 以上（NFR4.1）', (code) => {
    expect(contrastRatio(COLOR_VALUES[code], WHITE)).toBeGreaterThanOrEqual(MIN_CONTRAST);
  });

  it('本文・補助の文字・注意の文字は、白いカードと灰色の背景の上で 4.5:1 以上', () => {
    for (const fg of [UI_COLORS.text, UI_COLORS.subText, UI_COLORS.error]) {
      expect(contrastRatio(fg, UI_COLORS.card)).toBeGreaterThanOrEqual(MIN_CONTRAST);
      expect(contrastRatio(fg, UI_COLORS.background)).toBeGreaterThanOrEqual(MIN_CONTRAST);
    }
    expect(contrastRatio(WHITE, UI_COLORS.primary)).toBeGreaterThanOrEqual(MIN_CONTRAST);
    expect(contrastRatio(UI_COLORS.text, UI_COLORS.weekMark)).toBeGreaterThanOrEqual(MIN_CONTRAST);
  });

  it('お知らせのカードの文字は、案内（淡い黄色）・警告（淡い橙）の背景の上で 10:1 以上（U3 の NFR4.10）', () => {
    expect(contrastRatio(UI_COLORS.text, UI_COLORS.info)).toBeGreaterThanOrEqual(10);
    expect(contrastRatio(UI_COLORS.text, UI_COLORS.info)).toBeCloseTo(11.52, 1);
    expect(contrastRatio(UI_COLORS.text, UI_COLORS.warning)).toBeGreaterThanOrEqual(10);
    expect(contrastRatio(UI_COLORS.text, UI_COLORS.warning)).toBeCloseTo(10.6, 1);
  });

  it('isColorCode は10色以外を受け付けない', () => {
    expect(isColorCode('teal')).toBe(true);
    expect(isColorCode('Teal')).toBe(false);
    expect(isColorCode('#C62828')).toBe(false);
  });
});
