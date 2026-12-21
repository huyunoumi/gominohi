import { describe, expect, it } from 'vitest';
import { createLocalization } from './Localization';

describe('Localization', () => {
  it('text は表示中の言語の文を返し、差し込みを入れる', () => {
    const localization = createLocalization({ fallback: 'ja' });
    expect(localization.text('app.title')).toBe('ゴミの日カレンダー');
    expect(localization.text('editor.title', { name: '燃えるゴミ' })).toBe('燃えるゴミの編集');
  });

  it('messageFor は理由の記号の文を返す（weekdays は曜日の名前にする）', () => {
    const localization = createLocalization({ fallback: 'ja' });
    expect(localization.messageFor('WEEKDAY_NONE')).toBe('曜日を選んでください');
    expect(localization.messageFor('WEEKDAY_FULL', { weekdays: ['fri'] })).toBe('金曜日はすでに5種類あります');
    expect(localization.messageFor('WEEKDAY_FULL', { weekdays: ['fri', 'sat'] })).toBe(
      '金曜日・土曜日はすでに5種類あります',
    );
  });

  it('知らない記号は汎用の文', () => {
    const localization = createLocalization({ fallback: 'ja' });
    expect(localization.messageFor('SOMETHING_NEW')).toBe(localization.text('error.generic'));
  });

  it('defaultTypeNames は言語ごとの初期値の名前', () => {
    const localization = createLocalization({ fallback: 'ja' });
    expect(localization.defaultTypeNames('ja')).toEqual({
      burnable: '燃えるゴミ',
      'non-burnable': '燃えないゴミ',
      plastic: 'プラスチック',
      recyclable: '資源ゴミ（びん・缶・ペットボトル）',
      paper: '古紙',
    });
    expect(localization.defaultTypeNames('en').recyclable).toBe('Recyclables');
  });

  it('loadSection：null・値なし・ja・en は成功、それ以外は LANGUAGE_UNKNOWN', () => {
    const localization = createLocalization({ fallback: 'ja' });
    expect(localization.loadSection(null)).toEqual({ ok: true, value: undefined });
    expect(localization.loadSection(undefined)).toEqual({ ok: true, value: undefined });
    expect(localization.loadSection('ja').ok).toBe(true);
    expect(localization.loadSection('fr')).toEqual({ ok: false, code: 'LANGUAGE_UNKNOWN' });
    expect(localization.loadSection(3)).toEqual({ ok: false, code: 'LANGUAGE_UNKNOWN' });
  });
});

describe('Localization — U3 の表示の言語（fallback・loadSection・setLanguage：BR1.1・BR1.3）', () => {
  it('createLocalization({ fallback: en }) の表示は en、区分の値は null', () => {
    const localization = createLocalization({ fallback: 'en' });
    expect(localization.current()).toBe('en');
    expect(localization.sectionValue()).toBeNull();
  });

  it('loadSection(ja) で表示も区分も ja', () => {
    const localization = createLocalization({ fallback: 'en' });
    expect(localization.loadSection('ja').ok).toBe(true);
    expect(localization.current()).toBe('ja');
    expect(localization.sectionValue()).toBe('ja');
  });

  it.each([[null], [undefined]])('loadSection(%s) では表示は fallback、区分は null', (value) => {
    const localization = createLocalization({ fallback: 'en' });
    localization.loadSection('ja');
    expect(localization.loadSection(value).ok).toBe(true);
    expect(localization.current()).toBe('en');
    expect(localization.sectionValue()).toBeNull();
  });

  it.each([['fr'], [1], [[]], ['x'.repeat(1000)], ['JA']])(
    'loadSection(%j) は LANGUAGE_UNKNOWN、区分は null、表示は fallback（NFR7.13）',
    (value) => {
      const localization = createLocalization({ fallback: 'ja' });
      localization.loadSection('en');
      expect(localization.loadSection(value)).toEqual({ ok: false, code: 'LANGUAGE_UNKNOWN' });
      expect(localization.sectionValue()).toBeNull();
      expect(localization.current()).toBe('ja');
    },
  );

  it('setLanguage(en) で表示と区分が en になり、text・messageFor が英語を返す', () => {
    const localization = createLocalization({ fallback: 'ja' });
    expect(localization.setLanguage('en')).toEqual({ ok: true, value: undefined });
    expect(localization.current()).toBe('en');
    expect(localization.sectionValue()).toBe('en');
    expect(localization.text('app.title')).toBe('Garbage Day Calendar');
    expect(localization.messageFor('WEEKDAY_FULL', { weekdays: ['fri', 'sat'] })).toBe(
      'Friday & Saturday already has 5 types',
    );
  });

  it('setLanguage は ja・en 以外を LANGUAGE_UNKNOWN で断り、何も変えない', () => {
    const localization = createLocalization({ fallback: 'en' });
    expect(localization.setLanguage('xx' as 'en')).toEqual({ ok: false, code: 'LANGUAGE_UNKNOWN' });
    expect(localization.current()).toBe('en');
    expect(localization.sectionValue()).toBeNull();
    localization.setLanguage('ja');
    expect(localization.setLanguage('fr' as 'ja')).toEqual({ ok: false, code: 'LANGUAGE_UNKNOWN' });
    expect(localization.current()).toBe('ja');
    expect(localization.sectionValue()).toBe('ja');
  });

  it('fallback と同じ言語を setLanguage しても、区分の値は書かれる（null から ja）', () => {
    const localization = createLocalization({ fallback: 'ja' });
    expect(localization.sectionValue()).toBeNull();
    localization.setLanguage('ja');
    expect(localization.sectionValue()).toBe('ja');
  });
});
