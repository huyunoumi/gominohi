import { describe, expect, it } from 'vitest';
import { testNames as namesFor } from './__fixtures__/garbageTypes';
import { createDefaultGarbageTypes } from './defaults';
import { parseGarbageTypes } from './parseGarbageTypes';

describe('初期値の5種類（defaults）', () => {
  it('5種類を、決まった id と追加した順で作る', () => {
    const types = createDefaultGarbageTypes(namesFor('n'));
    expect(types.map((t) => t.id)).toEqual(['burnable', 'non-burnable', 'plastic', 'recyclable', 'paper']);
    expect(types.map((t) => t.addedOrder)).toEqual([0, 1, 2, 3, 4]);
  });

  it('収集ルールは entities.md の表のとおり', () => {
    const byId = new Map(createDefaultGarbageTypes(namesFor('n')).map((t) => [t.id, t]));
    expect(byId.get('burnable')?.rule).toEqual({ weekdays: ['mon', 'thu'], frequency: 'every' });
    expect(byId.get('non-burnable')?.rule).toEqual({
      weekdays: ['fri'],
      frequency: 'nth',
      weeks: [2, 4],
    });
    expect(byId.get('plastic')?.rule).toEqual({ weekdays: ['wed'], frequency: 'every' });
    expect(byId.get('recyclable')?.rule).toEqual({ weekdays: ['tue'], frequency: 'every' });
    expect(byId.get('paper')?.rule).toEqual({ weekdays: ['sat'], frequency: 'nth', weeks: [1, 3] });
  });

  it('色とアイコンは entities.md の表のとおり', () => {
    const types = createDefaultGarbageTypes(namesFor('n'));
    expect(types.map((t) => [t.id, t.icon, t.color])).toEqual([
      ['burnable', 'burnable', 'red'],
      ['non-burnable', 'non-burnable', 'gray'],
      ['plastic', 'plastic', 'blue'],
      ['recyclable', 'recyclable', 'teal'],
      ['paper', 'paper', 'brown'],
    ]);
  });

  it('名前は渡した表示の言語の名前を入れる', () => {
    const types = createDefaultGarbageTypes(namesFor('ja'));
    expect(types.find((t) => t.id === 'paper')?.name).toBe('ja-paper');
  });

  it('呼ぶたびに新しい値を作る（呼んだ側が変えても次の初期値に影響しない）', () => {
    const first = createDefaultGarbageTypes(namesFor('n'));
    first[0]?.rule.weekdays.push('sun');
    const second = createDefaultGarbageTypes(namesFor('n'));
    expect(second[0]?.rule.weekdays).toEqual(['mon', 'thu']);
  });

  it('初期値は保存データの読み取りの決まりをすべて満たす', () => {
    const result = parseGarbageTypes(createDefaultGarbageTypes(namesFor('n')));
    expect(result.ok).toBe(true);
  });
});
