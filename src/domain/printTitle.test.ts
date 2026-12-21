import { describe, expect, it } from 'vitest';
import { checkTitle, normalizeTitle } from './printTitle';

const LS = String.fromCharCode(0x2028);
const PS = String.fromCharCode(0x2029);
const FAMILY = '👨‍👩‍👧‍👦'; // UTF-16 で11単位、見た目は1文字

describe('タイトルの整え（normalizeTitle、BR1.1）', () => {
  it('改行（\\r・\\n・\\r\\n・\\u2028・\\u2029）を取り除く', () => {
    expect(normalizeTitle(`あ\nい\r\nう\rえ${LS}お${PS}か`)).toBe('あいうえおか');
  });

  it('前後の半角・全角の空白を取り除き、中の空白は残す', () => {
    expect(normalizeTitle(' \u3000〇〇町 の ゴミの日\u3000 ')).toBe('〇〇町 の ゴミの日');
  });

  it('空白だけなら空になる', () => {
    expect(normalizeTitle(' \u3000 \n')).toBe('');
  });
});

describe('タイトルの確かめ（checkTitle、BR1.1・NFR7.8）', () => {
  it('30文字ちょうどは通り、31文字は TITLE_TOO_LONG', () => {
    expect(checkTitle('あ'.repeat(30))).toEqual({ ok: true, value: 'あ'.repeat(30) });
    expect(checkTitle('あ'.repeat(31))).toEqual({ ok: false, code: 'TITLE_TOO_LONG' });
  });

  it('前後に空白のある30文字は、整えた値で通る', () => {
    expect(checkTitle(`  ${'あ'.repeat(30)}\u3000`)).toEqual({ ok: true, value: 'あ'.repeat(30) });
  });

  it('改行を含む値は、改行を除いた値で通る', () => {
    expect(checkTitle('〇〇町\nのゴミの日')).toEqual({ ok: true, value: '〇〇町のゴミの日' });
  });

  it('空白だけは空として通る', () => {
    expect(checkTitle('   ')).toEqual({ ok: true, value: '' });
  });

  it('家族の絵文字30個（330 単位）は見た目の30文字なので通る', () => {
    const title = FAMILY.repeat(30);
    expect(title.length).toBe(330);
    expect(checkTitle(title)).toEqual({ ok: true, value: title });
  });

  it('UTF-16 でちょうど1000は通り、1001は TITLE_TOO_LONG', () => {
    const exactly = `${'あ'.repeat(10)}${' '.repeat(990)}`;
    expect(exactly.length).toBe(1000);
    expect(checkTitle(exactly)).toEqual({ ok: true, value: 'あ'.repeat(10) });
    expect(checkTitle(`${exactly} `)).toEqual({ ok: false, code: 'TITLE_TOO_LONG' });
  });

  it('整える前に UTF-16 の長さで弾く（整えれば1文字になる長い値も TITLE_TOO_LONG）', () => {
    const padded = `${' '.repeat(600)}あ${' '.repeat(600)}`;
    expect(normalizeTitle(padded)).toBe('あ');
    expect(checkTitle(padded)).toEqual({ ok: false, code: 'TITLE_TOO_LONG' });
  });

  it('1MB の文字列は TITLE_TOO_LONG', () => {
    expect(checkTitle('あ'.repeat(1_000_000))).toEqual({ ok: false, code: 'TITLE_TOO_LONG' });
  });

  it('文字列でない値（数値・null・配列・オブジェクト・undefined）は SHAPE_INVALID', () => {
    for (const value of [3, null, ['a'], { title: 'a' }, undefined, true]) {
      expect(checkTitle(value)).toEqual({ ok: false, code: 'SHAPE_INVALID' });
    }
  });
});
