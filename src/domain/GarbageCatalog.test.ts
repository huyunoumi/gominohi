import { describe, expect, it } from 'vitest';
import { createGarbageCatalog } from './GarbageCatalog';
import { testNames } from './model/__fixtures__/garbageTypes';
import type { GarbageTypeDraft, Weekday } from './model/types';

function newCatalog() {
  return createGarbageCatalog({ namesFor: (language) => testNames(language), language: () => 'ja' });
}

function draftOn(weekdays: Weekday[], name = 'new type'): GarbageTypeDraft {
  return { name, icon: 'paper', color: 'red', rule: { weekdays, frequency: 'every' } };
}

describe('GarbageCatalog', () => {
  it('最初は初期値の5種類を、追加した順で list する', () => {
    const catalog = newCatalog();
    expect(catalog.list().map((t) => t.id)).toEqual(['burnable', 'non-burnable', 'plastic', 'recyclable', 'paper']);
    expect(catalog.list()[0]?.name).toBe('ja-burnable');
  });

  it('list は写しを返す（呼んだ側が変えても中身は変わらない）', () => {
    const catalog = newCatalog();
    catalog.list()[0]?.rule.weekdays.push('sun');
    expect(catalog.list()[0]?.rule.weekdays).toEqual(['mon', 'thu']);
  });

  it('limits と countOn（編集中の種類を除く）', () => {
    const catalog = newCatalog();
    const limits = catalog.limits();
    expect(limits).toMatchObject({ typeCount: 5, maxTypes: 20, perWeekdayMax: 5 });
    expect(limits.countOn('mon')).toBe(1);
    expect(limits.countOn('mon', 'burnable')).toBe(0);
    expect(limits.countOn('sun')).toBe(0);
  });

  it('validate：曜日なしは WEEKDAY_NONE', () => {
    const catalog = newCatalog();
    const result = catalog.validate(draftOn([], 'x'), 'burnable');
    expect(result).toMatchObject({ ok: false, code: 'WEEKDAY_NONE' });
  });

  it('validate：選んだ曜日に5種類あれば WEEKDAY_FULL と params.weekdays（月〜日の順）', () => {
    const catalog = newCatalog();
    for (let i = 0; i < 4; i += 1) {
      expect(catalog.add(draftOn(['sat', 'fri'], `extra ${i}`)).ok).toBe(true);
    }
    const result = catalog.validate(draftOn(['sat', 'fri', 'sun']), 'burnable');
    expect(result).toEqual({
      ok: false,
      code: 'WEEKDAY_FULL',
      codes: ['WEEKDAY_FULL'],
      params: { weekdays: ['fri', 'sat'] },
    });
    // 編集中の種類自身は数えない
    expect(catalog.validate(draftOn(['fri']), 'non-burnable').ok).toBe(true);
  });

  it('update：成功すると曜日が変わり、id と追加した順は保つ', () => {
    const catalog = newCatalog();
    expect(catalog.update('burnable', draftOn(['tue', 'fri'], 'ja-burnable'))).toEqual({ ok: true, value: undefined });
    const burnable = catalog.list().find((t) => t.id === 'burnable');
    expect(burnable?.rule.weekdays).toEqual(['tue', 'fri']);
    expect(burnable?.addedOrder).toBe(0);
  });

  it('update：ない種類は TYPE_NOT_FOUND、不正なら変えない', () => {
    const catalog = newCatalog();
    expect(catalog.update('nothing', draftOn(['mon']))).toEqual({ ok: false, code: 'TYPE_NOT_FOUND' });
    expect(catalog.update('burnable', draftOn([])).ok).toBe(false);
    expect(catalog.list()[0]?.rule.weekdays).toEqual(['mon', 'thu']);
  });

  it('第N週の種類の曜日を選び直しても、週と frequency は保つ（BR1.8）', () => {
    const catalog = newCatalog();
    const nonBurnable = catalog.list().find((t) => t.id === 'non-burnable');
    if (nonBurnable === undefined || nonBurnable.rule.frequency !== 'nth') throw new Error('fixture');
    const draft: GarbageTypeDraft = { ...nonBurnable, rule: { ...nonBurnable.rule, weekdays: ['wed'] } };
    expect(catalog.update('non-burnable', draft).ok).toBe(true);
    expect(catalog.list().find((t) => t.id === 'non-burnable')?.rule).toEqual({
      weekdays: ['wed'],
      frequency: 'nth',
      weeks: [2, 4],
    });
  });

  it('canAdd・add・remove の決まり（WEEKDAY_FULL・TYPE_NOT_FOUND）', () => {
    const catalog = newCatalog();
    expect(catalog.canAdd()).toEqual({ ok: true, value: undefined });
    const added = catalog.add(draftOn(['sun']));
    expect(added.ok).toBe(true);
    const addedId = added.ok ? added.value : '';
    expect(catalog.list().at(-1)).toMatchObject({ id: addedId, addedOrder: 5 });

    for (let i = 0; i < 4; i += 1) catalog.add(draftOn(['sun']));
    expect(catalog.add(draftOn(['sun']))).toMatchObject({
      ok: false,
      code: 'WEEKDAY_FULL',
      params: { weekdays: ['sun'] },
    });

    expect(catalog.remove(addedId)).toEqual({ ok: true, value: undefined });
    expect(catalog.remove(addedId)).toEqual({ ok: false, code: 'TYPE_NOT_FOUND' });

    const ids = new Set(catalog.list().map((t) => t.id));
    expect(ids.size).toBe(catalog.list().length);
  });

  it('種類が20あれば canAdd と add は TYPE_LIMIT', () => {
    const catalog = newCatalog();
    const weekdays: Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    let i = 0;
    while (catalog.limits().typeCount < 20) {
      const weekday = weekdays[i % 7] ?? 'sun';
      i += 1;
      catalog.add(draftOn([weekday], `t${i}`));
    }
    expect(catalog.canAdd()).toMatchObject({ ok: false, code: 'TYPE_LIMIT' });
    expect(catalog.add(draftOn(['sun']))).toMatchObject({ ok: false, code: 'TYPE_LIMIT' });
  });

  it('resetToDefaults は指定の言語の名前で初期値に戻す', () => {
    const catalog = newCatalog();
    catalog.remove('paper');
    expect(catalog.resetToDefaults('en').ok).toBe(true);
    expect(catalog.list()).toHaveLength(5);
    expect(catalog.list()[4]?.name).toBe('en-paper');
  });

  it('loadSection：正しい値ならその種類で始める。値がなければ初期値のまま成功', () => {
    const catalog = newCatalog();
    expect(catalog.loadSection([])).toEqual({ ok: true, value: undefined });
    expect(catalog.list()).toEqual([]);

    const other = newCatalog();
    expect(other.loadSection(undefined).ok).toBe(true);
    expect(other.list()).toHaveLength(5);
  });

  it('loadSection：不正なら初期値で始め、理由を返す', () => {
    const catalog = newCatalog();
    catalog.remove('paper');
    const broken = [{ ...catalog.list()[0], rule: { weekdays: ['mon'], frequency: 'nth', weeks: [6] } }];
    expect(catalog.loadSection(broken)).toEqual({ ok: false, code: 'CONTENT_INVALID', detail: 'WEEK_OUT_OF_RANGE' });
    expect(catalog.list()).toHaveLength(5);
    expect(catalog.loadSection('broken')).toEqual({ ok: false, code: 'SHAPE_INVALID' });
  });
});

describe('GarbageCatalog — U2 で画面から使う追加と削除', () => {
  function emptyCatalog() {
    const catalog = createGarbageCatalog({ namesFor: () => testNames(), language: () => 'ja' });
    catalog.loadSection([]);
    return catalog;
  }
  const draft = (weekday: 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun', name = 'x') => ({
    name,
    icon: 'emoji-fire' as const,
    color: 'red' as const,
    rule: { weekdays: [weekday], frequency: 'every' as const },
  });

  it('0件から追加すると追加した順は0から始まり、そのあとは最大＋1', () => {
    const catalog = emptyCatalog();
    catalog.add(draft('mon', 'a'));
    catalog.add(draft('tue', 'b'));
    expect(catalog.list().map((t) => t.addedOrder)).toEqual([0, 1]);
  });

  it('削除しても、次に追加した種類は最後に並ぶ', () => {
    const catalog = emptyCatalog();
    const a = catalog.add(draft('mon', 'a'));
    catalog.add(draft('tue', 'b'));
    if (a.ok) catalog.remove(a.value);
    catalog.add(draft('wed', 'c'));
    expect(catalog.list().map((t) => t.name)).toEqual(['b', 'c']);
  });

  it('20種類あれば canAdd・add・validate（editingId なし）が TYPE_LIMIT', () => {
    const catalog = emptyCatalog();
    const weekdays = ['mon', 'tue', 'wed', 'thu'] as const;
    for (let i = 0; i < 20; i += 1) catalog.add(draft(weekdays[i % 4] ?? 'mon', `t${i}`));
    expect(catalog.list()).toHaveLength(20);
    expect(catalog.canAdd()).toMatchObject({ ok: false, code: 'TYPE_LIMIT' });
    expect(catalog.add(draft('sun'))).toMatchObject({ ok: false, code: 'TYPE_LIMIT' });
    expect(catalog.validate(draft('sun'))).toMatchObject({ ok: false, code: 'TYPE_LIMIT' });
  });

  it('canAdd：19種類なら ok、20種類で TYPE_LIMIT。5種類ある曜日があっても19種類以下なら ok（FR3.1）', () => {
    const catalog = emptyCatalog();
    // 金曜に5種類（いっぱい）、ほかの曜日に14種類で、計19種類
    for (let i = 0; i < 5; i += 1) catalog.add(draft('fri', `f${i}`));
    const others = ['mon', 'tue', 'wed', 'thu', 'sat', 'sun'] as const;
    for (let i = 0; i < 14; i += 1) catalog.add(draft(others[i % others.length] ?? 'mon', `o${i}`));
    expect(catalog.list()).toHaveLength(19);
    expect(catalog.limits().countOn('fri')).toBe(5);
    expect(catalog.canAdd()).toEqual({ ok: true, value: undefined });

    expect(catalog.add(draft('sat', 'last')).ok).toBe(true);
    expect(catalog.list()).toHaveLength(20);
    expect(catalog.canAdd()).toEqual({ ok: false, code: 'TYPE_LIMIT' });
  });

  it('5種類ある曜日を含む下書きの add は WEEKDAY_FULL で断られ、ほかの曜日だけなら入る（FR3.2）', () => {
    const catalog = emptyCatalog();
    for (let i = 0; i < 5; i += 1) catalog.add(draft('fri', `f${i}`));
    expect(catalog.canAdd().ok).toBe(true);
    const mixed = {
      ...draft('fri', 'mixed'),
      rule: { weekdays: ['mon' as const, 'fri' as const], frequency: 'every' as const },
    };
    expect(catalog.add(mixed)).toMatchObject({ ok: false, code: 'WEEKDAY_FULL', params: { weekdays: ['fri'] } });
    expect(catalog.list()).toHaveLength(5);
    expect(catalog.add(draft('mon', 'monday only')).ok).toBe(true);
    expect(catalog.list()).toHaveLength(6);
  });

  it('削除したあとの同じ id への update・remove は TYPE_NOT_FOUND', () => {
    const catalog = emptyCatalog();
    const added = catalog.add(draft('mon'));
    if (!added.ok) throw new Error('add failed');
    expect(catalog.remove(added.value)).toEqual({ ok: true, value: undefined });
    expect(catalog.update(added.value, draft('mon'))).toMatchObject({ ok: false, code: 'TYPE_NOT_FOUND' });
    expect(catalog.remove(added.value)).toMatchObject({ ok: false, code: 'TYPE_NOT_FOUND' });
  });
});
