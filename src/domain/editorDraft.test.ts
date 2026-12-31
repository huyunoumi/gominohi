import { describe, expect, it } from 'vitest';
import {
  createAddDraft,
  createEditDraft,
  isDraftDirty,
  setFrequency,
  toGarbageTypeDraft,
  toggleWeek,
  toggleWeekday,
} from './editorDraft';
import type { GarbageType } from './model/types';
import { validateDraft } from './model/validateDraft';

const nthType: GarbageType = {
  id: 't1',
  name: '燃えないゴミ',
  icon: 'non-burnable',
  color: 'blue',
  rule: { weekdays: ['fri'], frequency: 'nth', weeks: [2, 4] },
  addedOrder: 3,
};

describe('編集中の下書き（editorDraft）', () => {
  it('追加の下書きは、曜日を選ばず・毎週・最初の線画（trash）・最初の色（red）・空の名前で始まる（FR2.1）', () => {
    expect(createAddDraft()).toEqual({
      name: '',
      icon: 'trash',
      color: 'red',
      weekdays: [],
      frequency: 'every',
      weeks: [],
    });
  });

  it('曜日を選ばないままの追加の下書きを確かめると WEEKDAY_NONE になる（FR2.2）', () => {
    const draft = toGarbageTypeDraft({ ...createAddDraft(), name: '燃えるゴミ' });
    expect(validateDraft(draft, { existing: [] })).toMatchObject({ ok: false, code: 'WEEKDAY_NONE' });
    // 曜日を1つ選べば通る
    expect(
      validateDraft(toGarbageTypeDraft(toggleWeekday({ ...createAddDraft(), name: '燃えるゴミ' }, 'mon')), {
        existing: [],
      }).ok,
    ).toBe(true);
  });

  it('編集の下書きは種類から作り、元の種類を書き換えない', () => {
    const draft = createEditDraft(nthType);
    expect(draft).toEqual({
      name: '燃えないゴミ',
      icon: 'non-burnable',
      color: 'blue',
      weekdays: ['fri'],
      frequency: 'nth',
      weeks: [2, 4],
    });
    draft.weeks.push(5);
    expect(nthType.rule).toEqual({ weekdays: ['fri'], frequency: 'nth', weeks: [2, 4] });
  });

  it('毎週に切り替えても選んだ週を覚えていて、第N週に戻すとまた出る', () => {
    const every = setFrequency(createEditDraft(nthType), 'every');
    expect(toGarbageTypeDraft(every).rule).toEqual({ weekdays: ['fri'], frequency: 'every' });
    expect(setFrequency(every, 'nth').weeks).toEqual([2, 4]);
  });

  it('週と曜日は押すたびに付け外しし、保存の形では小さい順・月〜日の順にそろえる', () => {
    let draft = setFrequency(toggleWeekday(createAddDraft(), 'sun'), 'nth');
    draft = toggleWeek(toggleWeek(toggleWeek(draft, 4), 2), 5);
    draft = toggleWeek(draft, 5);
    draft = toggleWeekday(draft, 'mon');
    expect(toGarbageTypeDraft(draft).rule).toEqual({ weekdays: ['mon', 'sun'], frequency: 'nth', weeks: [2, 4] });
    expect(toGarbageTypeDraft(toggleWeekday(draft, 'sun')).rule.weekdays).toEqual(['mon']);
  });

  it('変更ありの判定：曜日と週は集合として比べ、並びの違いは変更でない', () => {
    const initial = createEditDraft({
      ...nthType,
      rule: { weekdays: ['mon', 'fri'], frequency: 'nth', weeks: [2, 4] },
    });
    const reordered = { ...initial, weekdays: ['fri' as const, 'mon' as const], weeks: [4, 2] };
    expect(isDraftDirty(initial, reordered)).toBe(false);
    expect(isDraftDirty(initial, toggleWeek(initial, 1))).toBe(true);
    expect(isDraftDirty(initial, { ...initial, color: 'red' })).toBe(true);
  });

  it('名前の前後の空白だけの違いは変更でなく、保存の形では取り除く', () => {
    const initial = createEditDraft(nthType);
    const spaced = { ...initial, name: ' 燃えないゴミ　' };
    expect(isDraftDirty(initial, spaced)).toBe(false);
    expect(toGarbageTypeDraft(spaced).name).toBe('燃えないゴミ');
  });

  it('毎週のときの週の覚えは変更の判定に入れない', () => {
    const initial = toggleWeekday(createAddDraft(), 'fri');
    const remembered = setFrequency(toggleWeek(setFrequency(initial, 'nth'), 2), 'every');
    expect(isDraftDirty(initial, remembered)).toBe(false);
  });
});
