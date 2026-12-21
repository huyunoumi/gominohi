import { describe, expect, it } from 'vitest';
import { arrange, confirmationText, describeRule, spokenWeeks, weekMark } from './WeeklyArrangement';
import { defaultTypesForTest } from './model/__fixtures__/garbageTypes';
import type { GarbageType, Rule } from './model/types';

function extraType(id: string, addedOrder: number, rule: Rule): GarbageType {
  return { id, name: id, icon: 'paper', color: 'gray', rule, addedOrder };
}

describe('WeeklyArrangement.arrange', () => {
  it('初期値を月〜日の7列に並べる。毎週は印なし、第N週は週の印つき、空の列もある', () => {
    const columns = arrange(defaultTypesForTest(), 'ja');
    expect(columns.map((c) => c.weekday)).toEqual(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);
    expect(columns.map((c) => c.items.map((i) => i.typeId))).toEqual([
      ['burnable'],
      ['recyclable'],
      ['plastic'],
      ['burnable'],
      ['non-burnable'],
      ['paper'],
      [],
    ]);
    expect(columns[0]?.items[0]).toEqual({
      typeId: 'burnable',
      name: 'name-burnable',
      icon: 'burnable',
      color: 'red',
      weekMark: null,
    });
    expect(columns[4]?.items[0]?.weekMark).toBe('[第2・4週]');
    expect(columns[5]?.items[0]?.weekMark).toBe('[第1・3週]');
  });

  it('列の中は追加した順（配列の順ではない）', () => {
    const types = [
      extraType('late', 9, { weekdays: ['sun'], frequency: 'every' }),
      extraType('early', 2, { weekdays: ['sun'], frequency: 'every' }),
    ];
    expect(arrange(types, 'ja')[6]?.items.map((i) => i.typeId)).toEqual(['early', 'late']);
  });

  it('種類が0なら7列とも空', () => {
    expect(arrange([], 'ja').every((c) => c.items.length === 0)).toBe(true);
  });

  it('英語の週の印', () => {
    const columns = arrange(defaultTypesForTest(), 'en');
    expect(columns[4]?.items[0]?.weekMark).toBe('[2nd & 4th]');
  });
});

describe('週の印（毎週／第1〜第5週の境界と異常）', () => {
  it.each([
    [[1], '[第1週]', '[1st]'],
    [[5], '[第5週]', '[5th]'],
    [[2, 4], '[第2・4週]', '[2nd & 4th]'],
    [[1, 3, 5], '[第1・3・5週]', '[1st, 3rd & 5th]'],
    [[1, 2, 3, 4, 5], '[第1・2・3・4・5週]', '[1st, 2nd, 3rd, 4th & 5th]'],
    [[4, 2], '[第2・4週]', '[2nd & 4th]'],
  ])('週 %j は ja %s・en %s', (weeks, ja, en) => {
    expect(weekMark(weeks, 'ja')).toBe(ja);
    expect(weekMark(weeks, 'en')).toBe(en);
  });

  it('毎週（週なし）には印を付けない', () => {
    expect(weekMark([], 'ja')).toBeNull();
  });

  it('1〜5の外の週（0・6・小数）は印に入れず、ほかに週がなければ印なし', () => {
    expect(weekMark([0, 2], 'ja')).toBe('[第2週]');
    expect(weekMark([6], 'ja')).toBeNull();
    expect(weekMark([2.5, 3], 'en')).toBe('[3rd]');
  });

  it('読み上げ用の週は「第2・第4週、」の形。毎週なら空', () => {
    expect(spokenWeeks([2, 4], 'ja')).toBe('第2・第4週、');
    expect(spokenWeeks([2, 4], 'en')).toBe('2nd & 4th week, ');
    expect(spokenWeeks([], 'ja')).toBe('');
  });
});

describe('WeeklyArrangement.describeRule', () => {
  it.each<[Rule, string, string]>([
    [{ weekdays: ['tue'], frequency: 'every' }, '毎週 火曜日', 'Every Tue'],
    [{ weekdays: ['fri', 'mon', 'wed'], frequency: 'every' }, '毎週 月・水・金曜日', 'Every Mon, Wed & Fri'],
    [{ weekdays: ['mon', 'thu'], frequency: 'every' }, '毎週 月・木曜日', 'Every Mon & Thu'],
    [{ weekdays: ['fri'], frequency: 'nth', weeks: [2, 4] }, '[第2・4週] 金曜日', '[2nd & 4th] Fri'],
    [{ weekdays: ['mon', 'thu'], frequency: 'nth', weeks: [1] }, '[第1週] 月・木曜日', '[1st] Mon & Thu'],
  ])('%j は ja「%s」・en「%s」', (rule, ja, en) => {
    expect(describeRule(rule, 'ja')).toBe(ja);
    expect(describeRule(rule, 'en')).toBe(en);
  });

  it('曜日が選ばれていなければ、その旨の文', () => {
    expect(describeRule({ weekdays: [], frequency: 'every' }, 'ja')).toBe('曜日が選ばれていません');
  });
});

describe('WeeklyArrangement — U2 の週の印と確認の文', () => {
  function combinations(): number[][] {
    const result: number[][] = [];
    for (let mask = 1; mask < 32; mask += 1) {
      result.push([1, 2, 3, 4, 5].filter((week) => (mask & (1 << (week - 1))) !== 0));
    }
    return result;
  }

  it('第1〜第5週の31通りすべてに、小さい順で「・」でつないだ週の印が付く', () => {
    const all = combinations();
    expect(all).toHaveLength(31);
    for (const weeks of all) {
      expect(weekMark(weeks, 'ja')).toBe(`[第${weeks.join('・')}週]`);
      expect(weekMark([...weeks].reverse(), 'ja')).toBe(`[第${weeks.join('・')}週]`);
    }
  });

  it('第N週の種類は曜日カレンダーで週の印つき、毎週の種類は印なし', () => {
    const columns = arrange(
      [
        extraType('nth', 0, { weekdays: ['fri'], frequency: 'nth', weeks: [1, 3, 5] }),
        extraType('every', 1, { weekdays: ['fri'], frequency: 'every' }),
      ],
      'ja',
    );
    const friday = columns.find((c) => c.weekday === 'fri');
    expect(friday?.items.map((i) => i.weekMark)).toEqual(['[第1・3・5週]', null]);
  });

  it('確認の文：第N週の1つの曜日', () => {
    expect(confirmationText({ weekdays: ['fri'], frequency: 'nth', weeks: [2, 4] }, 'ja')).toBe(
      '確認：[第2・4週] 金曜日',
    );
  });

  it('確認の文：毎週の複数の曜日', () => {
    expect(confirmationText({ weekdays: ['thu', 'mon'], frequency: 'every' }, 'ja')).toBe('確認：毎週 月・木曜日');
  });

  it('確認の文：曜日が未選択、または第N週で週が未選択なら「まだ選ばれていません」', () => {
    expect(confirmationText({ weekdays: [], frequency: 'every' }, 'ja')).toBe('確認：まだ選ばれていません');
    expect(confirmationText({ weekdays: ['fri'], frequency: 'nth', weeks: [] }, 'ja')).toBe(
      '確認：まだ選ばれていません',
    );
  });

  it('確認の文は英語でも作れる', () => {
    expect(confirmationText({ weekdays: ['fri'], frequency: 'nth', weeks: [2, 4] }, 'en')).toBe(
      'Check: [2nd & 4th] Fri',
    );
  });
});
