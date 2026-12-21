import { describe, expect, it } from 'vitest';
import { defaultTypesForTest } from './__fixtures__/garbageTypes';
import { parseGarbageTypes } from './parseGarbageTypes';
import { NAME_RAW_MAX_UTF16, WEEKDAYS, type GarbageType, type Weekday } from './types';

function weekdayAt(index: number): Weekday {
  return WEEKDAYS[index % WEEKDAYS.length] ?? 'mon';
}

// 保存データの種類の区分として読む値を、初期値から作る（変えるのは確かめたい項目だけ）。
function validSection(): GarbageType[] {
  return defaultTypesForTest();
}

function withFirst(change: (item: Record<string, unknown>) => void): unknown[] {
  const section = validSection() as unknown as Record<string, unknown>[];
  const first = section[0];
  if (first === undefined) throw new Error('fixture is empty');
  change(first);
  return section;
}

function typeOn(weekday: Weekday, order: number): GarbageType {
  return {
    id: `extra-${order}`,
    name: `extra ${order}`,
    icon: 'paper',
    color: 'gray',
    rule: { weekdays: [weekday], frequency: 'every' },
    addedOrder: order,
  };
}

function expectContentInvalid(value: unknown, detail: string): void {
  const result = parseGarbageTypes(value);
  expect(result).toEqual({ ok: false, code: 'CONTENT_INVALID', detail });
}

describe('保存データの種類の区分の読み取り（parseGarbageTypes）', () => {
  it('正しい形なら、追加した順に並べた種類を返す', () => {
    const section = validSection().reverse();
    const result = parseGarbageTypes(section);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.map((t) => t.addedOrder)).toEqual([0, 1, 2, 3, 4]);
    }
  });

  it('0個の種類は正しい（すべての曜日が「なし」になる）', () => {
    expect(parseGarbageTypes([])).toEqual({ ok: true, value: [] });
  });

  it.each([
    ['配列でない', { a: 1 }],
    ['null', null],
    ['文字', 'burnable'],
  ])('区分が%sなら SHAPE_INVALID', (_label, value) => {
    expect(parseGarbageTypes(value)).toEqual({ ok: false, code: 'SHAPE_INVALID' });
  });

  it.each([
    ['名前が数', (i: Record<string, unknown>) => (i.name = 12)],
    ['収集ルールがない', (i: Record<string, unknown>) => delete i.rule],
    ['曜日が配列でない', (i: Record<string, unknown>) => (i.rule = { weekdays: 'mon', frequency: 'every' })],
    ['追加した順が小数', (i: Record<string, unknown>) => (i.addedOrder = 1.5)],
    ['項目が null', (i: Record<string, unknown>) => (i.id = null)],
  ])('%s なら SHAPE_INVALID', (_label, change) => {
    expect(parseGarbageTypes(withFirst(change))).toEqual({ ok: false, code: 'SHAPE_INVALID' });
  });

  it('21個以上なら CONTENT_INVALID（detail は TYPE_LIMIT）', () => {
    const many = Array.from({ length: 21 }, (_, i) => typeOn(weekdayAt(i), i));
    expectContentInvalid(many, 'TYPE_LIMIT');
  });

  it('ちょうど20個で、どの曜日も5種類までなら正しい', () => {
    const twenty = Array.from({ length: 20 }, (_, i) => typeOn(weekdayAt(i), i));
    expect(parseGarbageTypes(twenty).ok).toBe(true);
  });

  it('1つの曜日に6種類なら CONTENT_INVALID（detail は WEEKDAY_FULL）', () => {
    const six = Array.from({ length: 6 }, (_, i) => typeOn('fri', i));
    expectContentInvalid(six, 'WEEKDAY_FULL');
  });

  it('1つの曜日にちょうど5種類なら正しい', () => {
    const five = Array.from({ length: 5 }, (_, i) => typeOn('fri', i));
    expect(parseGarbageTypes(five).ok).toBe(true);
  });

  it.each([
    ['週が0', [0, 2]],
    ['週が6', [2, 6]],
    ['週が小数', [2.5]],
  ])('第N週で%sなら CONTENT_INVALID（WEEK_OUT_OF_RANGE）', (_label, weeks) => {
    expectContentInvalid(
      withFirst((i) => (i.rule = { weekdays: ['fri'], frequency: 'nth', weeks })),
      'WEEK_OUT_OF_RANGE',
    );
  });

  it('第1週と第5週（境界）は正しい', () => {
    const section = withFirst((i) => (i.rule = { weekdays: ['fri'], frequency: 'nth', weeks: [1, 5] }));
    expect(parseGarbageTypes(section).ok).toBe(true);
  });

  it('毎週なのに週があれば CONTENT_INVALID（RULE_MIXED）', () => {
    expectContentInvalid(
      withFirst((i) => (i.rule = { weekdays: ['mon'], frequency: 'every', weeks: [1] })),
      'RULE_MIXED',
    );
  });

  it('第N週なのに週の項目がなければ CONTENT_INVALID（RULE_MIXED）', () => {
    expectContentInvalid(
      withFirst((i) => (i.rule = { weekdays: ['mon'], frequency: 'nth' })),
      'RULE_MIXED',
    );
  });

  it('第N週で週が空なら CONTENT_INVALID（WEEK_NONE）', () => {
    expectContentInvalid(
      withFirst((i) => (i.rule = { weekdays: ['mon'], frequency: 'nth', weeks: [] })),
      'WEEK_NONE',
    );
  });

  it('曜日が空なら CONTENT_INVALID（WEEKDAY_NONE）', () => {
    expectContentInvalid(
      withFirst((i) => (i.rule = { weekdays: [], frequency: 'every' })),
      'WEEKDAY_NONE',
    );
  });

  it.each([
    ['名前が空白だけ', (i: Record<string, unknown>) => (i.name = ' 　 '), 'NAME_EMPTY'],
    ['名前が21文字', (i: Record<string, unknown>) => (i.name = 'あ'.repeat(21)), 'NAME_TOO_LONG'],
    ['名前に改行', (i: Record<string, unknown>) => (i.name = '燃える\nゴミ'), 'NAME_NEWLINE'],
    ['知らないアイコン', (i: Record<string, unknown>) => (i.icon = 'rocket'), 'ICON_UNKNOWN'],
    ['知らない色', (i: Record<string, unknown>) => (i.color = '#FF0000'), 'COLOR_UNKNOWN'],
    [
      '知らない曜日',
      (i: Record<string, unknown>) => (i.rule = { weekdays: ['xyz'], frequency: 'every' }),
      'WEEKDAY_UNKNOWN',
    ],
    [
      '知らない頻度',
      (i: Record<string, unknown>) => (i.rule = { weekdays: ['mon'], frequency: 'daily' }),
      'RULE_MIXED',
    ],
    ['id が重なる', (i: Record<string, unknown>) => (i.id = 'paper'), 'DUPLICATE_ID'],
    ['追加した順が重なる', (i: Record<string, unknown>) => (i.addedOrder = 4), 'DUPLICATE_ORDER'],
    ['追加した順が負', (i: Record<string, unknown>) => (i.addedOrder = -1), 'ORDER_OUT_OF_RANGE'],
  ])('%s なら CONTENT_INVALID（detail は %s）', (_label, change, detail) => {
    expectContentInvalid(withFirst(change), detail);
  });

  it('名前は20文字（絵文字1つも1文字）まで正しい', () => {
    const section = withFirst((i) => (i.name = `${'あ'.repeat(19)}🔥`));
    expect(parseGarbageTypes(section).ok).toBe(true);
  });

  it('前後の空白は取り除いて読む', () => {
    const result = parseGarbageTypes(withFirst((i) => (i.name = '  燃えるゴミ　')));
    expect(result.ok && result.value[0]?.name).toBe('燃えるゴミ');
  });

  it('週と曜日は小さい順・月〜日の順にそろえて読む', () => {
    const result = parseGarbageTypes(
      withFirst((i) => (i.rule = { weekdays: ['thu', 'mon'], frequency: 'nth', weeks: [4, 2] })),
    );
    expect(result.ok && result.value[0]?.rule).toEqual({
      weekdays: ['mon', 'thu'],
      frequency: 'nth',
      weeks: [2, 4],
    });
  });
});

describe('保存データの種類の区分の読み取り — U2 で足す決まり（NFR7.4）', () => {
  function single(change: Record<string, unknown>): unknown[] {
    return [
      {
        id: 'u2-1',
        name: 'びん',
        icon: 'glass',
        color: 'teal',
        rule: { weekdays: ['fri'], frequency: 'nth', weeks: [2, 4] },
        addedOrder: 0,
        ...change,
      },
    ];
  }

  it('新しい線画の記号と絵文字の記号の種類を読める', () => {
    const result = parseGarbageTypes([
      ...single({ icon: 'hazard' }),
      ...single({ id: 'u2-2', icon: 'emoji-fire', addedOrder: 1 }),
    ]);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.map((t) => t.icon)).toEqual(['hazard', 'emoji-fire']);
  });

  it('知らないアイコンの記号は CONTENT_INVALID（ICON_UNKNOWN）', () => {
    expectContentInvalid(single({ icon: 'emoji-rocket' }), 'ICON_UNKNOWN');
    expectContentInvalid(single({ icon: '__proto__' }), 'ICON_UNKNOWN');
    expectContentInvalid(single({ icon: 'constructor' }), 'ICON_UNKNOWN');
  });

  it('名前が UTF-16 で上限（NAME_RAW_MAX_UTF16）を超えると、書記素を数える前に CONTENT_INVALID（NAME_RAW_TOO_LONG）', () => {
    expectContentInvalid(single({ name: 'x'.repeat(NAME_RAW_MAX_UTF16 + 1) }), 'NAME_RAW_TOO_LONG');
    expectContentInvalid(single({ name: 'x'.repeat(100000) }), 'NAME_RAW_TOO_LONG');
  });

  it('UTF-16 で上限ちょうどでも、書記素で21文字以上なら NAME_TOO_LONG', () => {
    expectContentInvalid(single({ name: 'あ'.repeat(NAME_RAW_MAX_UTF16) }), 'NAME_TOO_LONG');
  });

  it('家族の絵文字20個（20文字・UTF-16 で220）は保存でき、読み込みでも弾かれない', () => {
    const name = '👨‍👩‍👧‍👦'.repeat(20);
    expect(name.length).toBe(220);
    expect(parseGarbageTypes(single({ name })).ok).toBe(true);
  });

  it('名前の __proto__・constructor・HTML の文字は、ただの文字として読む', () => {
    for (const name of ['__proto__', 'constructor', '<img src=x onerror=alert(1)>'.slice(0, 20)]) {
      const result = parseGarbageTypes(single({ name }));
      expect(result.ok).toBe(true);
      if (result.ok) expect(result.value[0]?.name).toBe(name);
    }
  });

  it('種類の id が __proto__ でも、ほかの種類と重ならなければ文字として読み、Object の型を汚さない', () => {
    const result = parseGarbageTypes(
      JSON.parse(
        '[{"id":"__proto__","name":"a","icon":"trash","color":"red","rule":{"weekdays":["mon"],"frequency":"every"},"addedOrder":0}]',
      ),
    );
    expect(result.ok).toBe(true);
    expect(({} as Record<string, unknown>).name).toBeUndefined();
  });

  it('週が重なっていれば1つにまとめ、小さい順にそろえる', () => {
    const result = parseGarbageTypes(single({ rule: { weekdays: ['fri'], frequency: 'nth', weeks: [4, 2, 4] } }));
    expect(result.ok && result.value[0]?.rule).toEqual({ weekdays: ['fri'], frequency: 'nth', weeks: [2, 4] });
  });
});
