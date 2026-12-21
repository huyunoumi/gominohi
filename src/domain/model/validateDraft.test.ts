import { describe, expect, it } from 'vitest';
import { defaultTypesForTest } from './__fixtures__/garbageTypes';
import { NAME_RAW_MAX_UTF16, type GarbageType, type GarbageTypeDraft } from './types';
import { validateDraft } from './validateDraft';

function defaults(): GarbageType[] {
  return defaultTypesForTest();
}

function draftFrom(type: GarbageType, change: Partial<GarbageTypeDraft> = {}): GarbageTypeDraft {
  return { name: type.name, icon: type.icon, color: type.color, rule: type.rule, ...change };
}

function fillWeekday(existing: GarbageType[], weekday: 'fri' | 'sat', count: number): GarbageType[] {
  const extra = Array.from({ length: count }, (_, i) => ({
    id: `${weekday}-${i}`,
    name: `${weekday} ${i}`,
    icon: 'paper' as const,
    color: 'gray' as const,
    rule: { weekdays: [weekday], frequency: 'every' as const },
    addedOrder: 100 + i + (weekday === 'sat' ? 50 : 0),
  }));
  return [...existing, ...extra];
}

describe('入力の確かめ（validateDraft）', () => {
  it('正しい下書きなら成功', () => {
    const existing = defaults();
    const burnable = existing[0];
    if (burnable === undefined) throw new Error('fixture');
    expect(validateDraft(draftFrom(burnable), { existing, editingId: burnable.id })).toEqual({
      ok: true,
      value: undefined,
    });
  });

  it('不正が複数あれば、決まった順で最初のものを code に、すべてを codes に入れる', () => {
    const existing = defaults();
    const burnable = existing[0];
    if (burnable === undefined) throw new Error('fixture');
    const draft = draftFrom(burnable, {
      name: '',
      color: 'neon' as GarbageTypeDraft['color'],
      rule: { weekdays: [], frequency: 'every' },
    });
    expect(validateDraft(draft, { existing, editingId: burnable.id })).toEqual({
      ok: false,
      code: 'NAME_EMPTY',
      codes: ['NAME_EMPTY', 'COLOR_UNKNOWN', 'WEEKDAY_NONE'],
    });
  });

  it('編集中の種類自身は曜日の数に入れない', () => {
    const existing = fillWeekday(defaults(), 'fri', 4);
    const nonBurnable = existing.find((t) => t.id === 'non-burnable');
    if (nonBurnable === undefined) throw new Error('fixture');
    expect(validateDraft(draftFrom(nonBurnable), { existing, editingId: nonBurnable.id }).ok).toBe(true);
  });

  it('いっぱいの曜日をすべて月〜日の順で params.weekdays に入れる', () => {
    const existing = fillWeekday(fillWeekday(defaults(), 'sat', 4), 'fri', 4);
    const burnable = existing[0];
    if (burnable === undefined) throw new Error('fixture');
    const draft = draftFrom(burnable, { rule: { weekdays: ['sat', 'mon', 'fri'], frequency: 'every' } });
    expect(validateDraft(draft, { existing, editingId: burnable.id })).toEqual({
      ok: false,
      code: 'WEEKDAY_FULL',
      codes: ['WEEKDAY_FULL'],
      params: { weekdays: ['fri', 'sat'] },
    });
  });

  it('追加のとき、種類がすでに20あれば TYPE_LIMIT', () => {
    const existing = Array.from({ length: 20 }, (_, i) => ({
      id: `t${i}`,
      name: `t${i}`,
      icon: 'paper' as const,
      color: 'gray' as const,
      rule: { weekdays: [(['mon', 'tue', 'wed', 'thu'] as const)[i % 4] ?? 'mon'], frequency: 'every' as const },
      addedOrder: i,
    }));
    const draft: GarbageTypeDraft = {
      name: 'new',
      icon: 'paper',
      color: 'red',
      rule: { weekdays: ['sun'], frequency: 'every' },
    };
    const result = validateDraft(draft, { existing });
    expect(result.ok === false && result.code).toBe('TYPE_LIMIT');
  });
});

describe('入力の確かめ（validateDraft）— U2 で足す決まり', () => {
  const base: GarbageTypeDraft = {
    name: 'びん',
    icon: 'glass',
    color: 'teal',
    rule: { weekdays: ['sun'], frequency: 'every' },
  };

  function codesOf(draft: GarbageTypeDraft): string[] {
    const result = validateDraft(draft, { existing: [] });
    return result.ok ? [] : (result.codes ?? [result.code]);
  }

  it('名前は見た目の文字（書記素）で数え、20文字ちょうどは通り、21文字は NAME_TOO_LONG', () => {
    expect(codesOf({ ...base, name: '🧑‍🍳'.repeat(20) })).toEqual([]);
    expect(codesOf({ ...base, name: 'あ'.repeat(21) })).toEqual(['NAME_TOO_LONG']);
  });

  it('空白（全角を含む）だけの名前は NAME_EMPTY', () => {
    expect(codesOf({ ...base, name: ' 　 ' })).toEqual(['NAME_EMPTY']);
  });

  it('線画・絵文字の記号は通り、知らないアイコンは ICON_UNKNOWN', () => {
    expect(codesOf({ ...base, icon: 'hazard' })).toEqual([]);
    expect(codesOf({ ...base, icon: 'emoji-tree' })).toEqual([]);
    expect(codesOf({ ...base, icon: 'emoji-rocket' as GarbageTypeDraft['icon'] })).toEqual(['ICON_UNKNOWN']);
    expect(codesOf({ ...base, icon: '__proto__' as GarbageTypeDraft['icon'] })).toEqual(['ICON_UNKNOWN']);
  });

  it('知らない色は COLOR_UNKNOWN', () => {
    expect(codesOf({ ...base, color: '#ff0000' as GarbageTypeDraft['color'] })).toEqual(['COLOR_UNKNOWN']);
  });

  it('第N週で週がなければ WEEK_NONE、第1〜第5週はどれも通る', () => {
    expect(codesOf({ ...base, rule: { weekdays: ['fri'], frequency: 'nth', weeks: [] } })).toEqual(['WEEK_NONE']);
    expect(codesOf({ ...base, rule: { weekdays: ['fri'], frequency: 'nth', weeks: [1, 2, 3, 4, 5] } })).toEqual([]);
  });

  it('週0・週6は WEEK_OUT_OF_RANGE', () => {
    expect(codesOf({ ...base, rule: { weekdays: ['fri'], frequency: 'nth', weeks: [0] } })).toEqual([
      'WEEK_OUT_OF_RANGE',
    ]);
    expect(codesOf({ ...base, rule: { weekdays: ['fri'], frequency: 'nth', weeks: [6] } })).toEqual([
      'WEEK_OUT_OF_RANGE',
    ]);
  });

  it('毎週なのに週があれば RULE_MIXED', () => {
    const mixed = { weekdays: ['fri'], frequency: 'every', weeks: [2] } as unknown as GarbageTypeDraft['rule'];
    expect(codesOf({ ...base, rule: mixed })).toEqual(['RULE_MIXED']);
  });

  it('不正が重なると、決まった順（名前 → アイコン → 色 → 曜日 → 週）で並ぶ', () => {
    const draft = {
      name: '',
      icon: 'x',
      color: 'y',
      rule: { weekdays: [], frequency: 'nth', weeks: [] },
    } as unknown as GarbageTypeDraft;
    expect(codesOf(draft)).toEqual(['NAME_EMPTY', 'ICON_UNKNOWN', 'COLOR_UNKNOWN', 'WEEKDAY_NONE', 'WEEK_NONE']);
  });
});

describe('名前の UTF-16 の長さの上限（保存と読み込みで同じ値）', () => {
  it('20文字以内でも UTF-16 で上限を超える名前は NAME_TOO_LONG（保存できたのに読めない、を防ぐ）', () => {
    const name = 'a' + '\u0301'.repeat(NAME_RAW_MAX_UTF16);
    const result = validateDraft(
      { name, icon: 'trash', color: 'red', rule: { weekdays: ['mon'], frequency: 'every' } },
      { existing: [] },
    );
    expect(result).toEqual({ ok: false, code: 'NAME_TOO_LONG', codes: ['NAME_TOO_LONG'] });
  });
});
