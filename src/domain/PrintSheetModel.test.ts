import { describe, expect, it, vi } from 'vitest';
import { createPrintSheet } from './PrintSheetModel';

describe('PrintSheetModel（C1 の PrintSheet、C4 の clearTitle、BR1.6）', () => {
  it('最初はタイトルが空で、変更の番号は0', () => {
    const sheet = createPrintSheet(vi.fn());
    expect(sheet.title()).toBe('');
    expect(sheet.revision()).toBe(0);
  });

  it('setTitle は整えた値を持ち、変更の番号を1上げる', () => {
    const sheet = createPrintSheet(vi.fn());
    expect(sheet.setTitle(`  ${'あ'.repeat(30)}\n`)).toEqual({ ok: true, value: undefined });
    expect(sheet.title()).toBe('あ'.repeat(30));
    expect(sheet.revision()).toBe(1);
  });

  it('setTitle の31文字は TITLE_TOO_LONG で、値も番号も変えない', () => {
    const sheet = createPrintSheet(vi.fn());
    sheet.setTitle('〇〇町');
    expect(sheet.setTitle('あ'.repeat(31))).toEqual({ ok: false, code: 'TITLE_TOO_LONG' });
    expect(sheet.title()).toBe('〇〇町');
    expect(sheet.revision()).toBe(1);
  });

  it('clearTitle は空にして番号を上げ、いつも ok（保存は呼ばない）', () => {
    const printFn = vi.fn();
    const sheet = createPrintSheet(printFn);
    sheet.setTitle('〇〇町');
    expect(sheet.clearTitle()).toEqual({ ok: true, value: undefined });
    expect(sheet.title()).toBe('');
    expect(sheet.revision()).toBe(2);
    expect(sheet.clearTitle().ok).toBe(true);
    expect(sheet.revision()).toBe(3);
    expect(printFn).not.toHaveBeenCalled();
  });

  it('loadSection(undefined) は空で ok', () => {
    const sheet = createPrintSheet(vi.fn());
    sheet.setTitle('前の値');
    expect(sheet.loadSection(undefined)).toEqual({ ok: true, value: undefined });
    expect(sheet.title()).toBe('');
  });

  it('loadSection は文字列を整えて持つ', () => {
    const sheet = createPrintSheet(vi.fn());
    expect(sheet.loadSection(' 〇〇町\nのゴミの日 ').ok).toBe(true);
    expect(sheet.title()).toBe('〇〇町のゴミの日');
  });

  it('loadSection の null・数値は SHAPE_INVALID、31文字は TITLE_TOO_LONG で、どれも空になる', () => {
    const sheet = createPrintSheet(vi.fn());
    for (const [value, code] of [
      [null, 'SHAPE_INVALID'],
      [3, 'SHAPE_INVALID'],
      ['い'.repeat(31), 'TITLE_TOO_LONG'],
    ] as const) {
      sheet.setTitle('前の値');
      expect(sheet.loadSection(value)).toEqual({ ok: false, code });
      expect(sheet.title()).toBe('');
    }
  });

  it('loadSection はどの場合も番号を上げる（入力欄が外からの変更に気づけるように）', () => {
    const sheet = createPrintSheet(vi.fn());
    sheet.loadSection('a');
    sheet.loadSection(undefined);
    sheet.loadSection(3);
    expect(sheet.revision()).toBe(3);
  });

  it('print は渡した関数を1回呼ぶ', () => {
    const printFn = vi.fn();
    createPrintSheet(printFn).print();
    expect(printFn).toHaveBeenCalledTimes(1);
  });
});
