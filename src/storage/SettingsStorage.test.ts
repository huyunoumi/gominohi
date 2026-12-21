import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { SCHEMA_VERSION, STORAGE_KEY, createSettingsStorage } from './SettingsStorage';
import {
  SECRET_NAME,
  SECRET_TITLE,
  asJson,
  savedWithUnknownFields,
  savedWithVersion,
  validSaved,
} from './__fixtures__/savedSettings';
import { createFailingStore, createMemoryStore } from './__fixtures__/stores';

function storeWith(value: unknown) {
  return createMemoryStore({ [STORAGE_KEY]: typeof value === 'string' ? value : asJson(value) });
}

function written(store: { peek(key: string): string | null }): Record<string, unknown> {
  const raw = store.peek(STORAGE_KEY);
  if (raw === null) throw new Error('nothing was written');
  return JSON.parse(raw) as Record<string, unknown>;
}

let consoleSpies: MockInstance[] = [];

beforeEach(() => {
  consoleSpies = (['error', 'warn', 'info', 'log', 'debug'] as const).map((level) =>
    vi.spyOn(console, level).mockImplementation(() => undefined),
  );
});

afterEach(() => {
  consoleSpies = [];
});

function loggedText(): string {
  return JSON.stringify(consoleSpies.flatMap((spy) => spy.mock.calls));
}

describe('保存の層（SettingsStorage）の読み込み', () => {
  it('保存場所の名前と版は C2 のとおり', () => {
    expect(STORAGE_KEY).toBe('gominohi-calendar:settings');
    expect(SCHEMA_VERSION).toBe(1);
  });

  it('何もなければ missing', () => {
    const storage = createSettingsStorage({ store: createMemoryStore() });
    expect(storage.load()).toEqual({ status: 'missing' });
    expect(storage.status()).toEqual({ available: true, unreadable: false, protected: false, readOnly: false });
  });

  it('正しいデータなら ok と各区分を返す', () => {
    const saved = validSaved();
    const storage = createSettingsStorage({ store: storeWith(saved) });
    expect(storage.load()).toEqual({
      status: 'ok',
      sections: {
        garbageTypes: saved.garbageTypes,
        language: null,
        printTitle: SECRET_TITLE,
        notices: saved.notices,
      },
    });
  });

  it('JSON として読めなければ unreadable（DATA_UNPARSABLE）', () => {
    const storage = createSettingsStorage({ store: storeWith('{"schemaVersion":1,') });
    expect(storage.load()).toEqual({ status: 'unreadable', code: 'DATA_UNPARSABLE' });
    expect(storage.status().unreadable).toBe(true);
  });

  it.each([
    ['数でない', '1'],
    ['ない', undefined],
    ['0', 0],
    ['負', -1],
    ['小数', 1.5],
    ['null', null],
  ])('版の番号が%sなら unreadable（DATA_UNPARSABLE）', (_label, version) => {
    const storage = createSettingsStorage({ store: storeWith(savedWithVersion(version)) });
    expect(storage.load()).toEqual({ status: 'unreadable', code: 'DATA_UNPARSABLE' });
  });

  it.each([
    ['配列', '[1,2]'],
    ['文字', '"text"'],
    ['null', 'null'],
  ])('保存データの全体が%sなら unreadable（DATA_UNPARSABLE）', (_label, raw) => {
    const storage = createSettingsStorage({ store: storeWith(raw) });
    expect(storage.load()).toEqual({ status: 'unreadable', code: 'DATA_UNPARSABLE' });
  });

  it.each([
    ['garbageTypes が配列でない', { garbageTypes: { a: 1 } }],
    ['language が数', { language: 3 }],
    ['printTitle が配列', { printTitle: ['x'] }],
    ['notices が文字', { notices: 'x' }],
  ])('%s なら unreadable（SHAPE_INVALID）', (_label, change) => {
    const storage = createSettingsStorage({ store: storeWith({ ...validSaved(), ...change }) });
    expect(storage.load()).toEqual({ status: 'unreadable', code: 'SHAPE_INVALID' });
  });

  it('今より新しい版なら newer（VERSION_UNKNOWN）で、そのあとの save は書かずに NEWER_VERSION_READ_ONLY', () => {
    const store = storeWith(savedWithVersion(2));
    const before = store.peek(STORAGE_KEY);
    const storage = createSettingsStorage({ store });
    expect(storage.load()).toEqual({ status: 'newer', code: 'VERSION_UNKNOWN' });
    expect(storage.status().readOnly).toBe(true);

    expect(storage.save('printTitle', '')).toEqual({ ok: false, code: 'NEWER_VERSION_READ_ONLY' });
    expect(storage.saveAll()).toEqual({ ok: false, code: 'NEWER_VERSION_READ_ONLY' });
    expect(store.writes).toHaveLength(0);
    expect(store.peek(STORAGE_KEY)).toBe(before);
  });

  it('保存領域が使えない（読みで例外）なら unavailable（STORAGE_UNAVAILABLE）', () => {
    const storage = createSettingsStorage({ store: createFailingStore({ read: true }) });
    expect(storage.load()).toEqual({ status: 'unavailable', code: 'STORAGE_UNAVAILABLE' });
    expect(storage.status().available).toBe(false);
    expect(storage.save('printTitle', '')).toEqual({ ok: false, code: 'STORAGE_UNAVAILABLE' });
  });

  it('保存領域そのものがない（null）なら unavailable', () => {
    const storage = createSettingsStorage({ store: null });
    expect(storage.load()).toEqual({ status: 'unavailable', code: 'STORAGE_UNAVAILABLE' });
  });
});

describe('保存の層（SettingsStorage）の書き込み', () => {
  it('register は写しを変えるだけで書かない', () => {
    const store = createMemoryStore();
    const storage = createSettingsStorage({ store });
    storage.load();
    storage.register('printTitle', 'a');
    storage.register('language', null);
    expect(store.writes).toHaveLength(0);
  });

  it('save は全区分の写しを schemaVersion 1 で1回だけ書く', () => {
    const store = createMemoryStore();
    const storage = createSettingsStorage({ store });
    storage.load();
    const saved = validSaved();
    storage.register('garbageTypes', saved.garbageTypes);
    storage.register('language', null);
    storage.register('notices', saved.notices);
    expect(storage.save('printTitle', 'タイトル')).toEqual({ ok: true, value: undefined });
    expect(store.writes).toEqual([STORAGE_KEY]);
    expect(written(store)).toEqual({ ...saved, printTitle: 'タイトル' });
  });

  it('書き込みで例外なら WRITE_FAILED を返し、写しは変えた内容のまま保つ', () => {
    const failure = { write: true };
    const store = createFailingStore(failure);
    const storage = createSettingsStorage({ store });
    storage.load();
    expect(storage.save('printTitle', 'after')).toEqual({ ok: false, code: 'WRITE_FAILED' });
    // 書けるようになったら、次の書き込みで変えた内容が残っている。
    failure.write = false;
    expect(storage.saveAll().ok).toBe(true);
    expect(written(store).printTitle).toBe('after');
  });

  it('知らない区分と項目を覚えておき、保存のときに書き戻す', () => {
    const saved = savedWithUnknownFields();
    const store = storeWith(saved);
    const storage = createSettingsStorage({ store });
    const loaded = storage.load();
    expect(loaded.status).toBe('ok');
    // 持ち主の部品は知っている項目だけで register する（知らない項目を落とした値）。
    const known = validSaved();
    storage.register('garbageTypes', known.garbageTypes);
    storage.register('language', null);
    storage.register('notices', known.notices);
    storage.save('printTitle', 'new');

    const result = written(store);
    expect(result.futureSection).toEqual({ enabled: true });
    expect((result.garbageTypes as Record<string, unknown>[])[0]?.memo).toBe('future-field');
    expect((result.notices as Record<string, unknown>[])[0]?.shownAt).toBe(3);
    expect(result.printTitle).toBe('new');
  });

  it('収集ルール（rule）の中の知らない項目も書き戻す。曜日を変えても残り、知っている項目は新しい値になる', () => {
    const saved = validSaved();
    const types = saved.garbageTypes as { id: string; rule: Record<string, unknown> }[];
    const target = types.find((t) => t.id === 'burnable');
    if (target) target.rule = { ...target.rule, holidayShift: 'next-day' };
    const store = storeWith(saved);
    const storage = createSettingsStorage({ store });
    expect(storage.load().status).toBe('ok');

    const known = validSaved().garbageTypes as { id: string; rule: Record<string, unknown> }[];
    const edited = known.map((t) =>
      t.id === 'burnable' ? { ...t, rule: { weekdays: ['tue'], frequency: 'every' } } : t,
    );
    storage.save('garbageTypes', edited);

    const result = written(store).garbageTypes as { id: string; rule: Record<string, unknown> }[];
    expect(result.find((t) => t.id === 'burnable')?.rule).toEqual({
      holidayShift: 'next-day',
      weekdays: ['tue'],
      frequency: 'every',
    });
    expect(result.find((t) => t.id === 'plastic')?.rule).not.toHaveProperty('holidayShift');
  });

  it('saveAll は写しを1回で書く', () => {
    const store = createMemoryStore();
    const storage = createSettingsStorage({ store });
    storage.load();
    storage.register('printTitle', '');
    expect(storage.saveAll()).toEqual({ ok: true, value: undefined });
    expect(store.writes).toHaveLength(1);
  });

  it('reportUnreadable は unreadable にして保護中にする。書き込みは止めない（守りは画面が自動で書かないこと：BR2.1）', () => {
    const store = storeWith(validSaved());
    const storage = createSettingsStorage({ store });
    storage.load();
    storage.reportUnreadable('garbageTypes', 'CONTENT_INVALID');
    expect(storage.status()).toEqual({ available: true, unreadable: true, protected: true, readOnly: false });
    expect(storage.save('printTitle', '').ok).toBe(true);
  });
});

describe('保存の層（SettingsStorage）— U3 の保護中（protected：BR2.1・BR2.2）', () => {
  it('最初は protected が false', () => {
    const storage = createSettingsStorage({ store: createMemoryStore() });
    expect(storage.status().protected).toBe(false);
    storage.load();
    expect(storage.status().protected).toBe(false);
  });

  it('正しいデータを読んでも protected は false', () => {
    const storage = createSettingsStorage({ store: storeWith(validSaved()) });
    storage.load();
    expect(storage.status().protected).toBe(false);
  });

  it.each([
    ['壊れた JSON', '{not json'],
    ['版の番号が読めない', asJson(savedWithVersion('1'))],
    ['区分の形が不正', asJson({ ...validSaved(), language: 3 })],
  ])('%s で load すると protected が true', (_label, raw) => {
    const storage = createSettingsStorage({ store: storeWith(raw) });
    expect(storage.load().status).toBe('unreadable');
    expect(storage.status().protected).toBe(true);
  });

  it('reportUnreadable で protected が true', () => {
    const storage = createSettingsStorage({ store: storeWith(validSaved()) });
    storage.load();
    storage.reportUnreadable('language', 'LANGUAGE_UNKNOWN');
    expect(storage.status().protected).toBe(true);
  });

  it('保護中に save が成功すると protected は false、unreadable は true のまま。壊れた内容は上書きされる', () => {
    const store = storeWith('{not json');
    const storage = createSettingsStorage({ store });
    storage.load();
    storage.register('language', null);
    expect(storage.save('printTitle', '').ok).toBe(true);
    expect(storage.status()).toEqual({ available: true, unreadable: true, protected: false, readOnly: false });
    expect(written(store).schemaVersion).toBe(SCHEMA_VERSION);
  });

  it('保護中に saveAll が成功しても protected は false', () => {
    const storage = createSettingsStorage({ store: storeWith('{not json') });
    storage.load();
    expect(storage.saveAll().ok).toBe(true);
    expect(storage.status().protected).toBe(false);
  });

  it('保護中に書き込みが失敗すると protected は true のまま。書けるようになった次の書き込みで解ける', () => {
    // createFailingStore は options を呼ぶたびに読むので、途中で書けるように戻せる。
    const failure = { write: true, initial: '{not json' };
    const target = createSettingsStorage({ store: createFailingStore(failure) });
    target.load();
    expect(target.status().protected).toBe(true);
    expect(target.save('printTitle', '')).toEqual({ ok: false, code: 'WRITE_FAILED' });
    expect(target.status().protected).toBe(true);
    failure.write = false;
    expect(target.saveAll().ok).toBe(true);
    expect(target.status().protected).toBe(false);
  });

  it('新しい版（readOnly）では protected は false のまま、save は NEWER_VERSION_READ_ONLY', () => {
    const storage = createSettingsStorage({ store: storeWith(savedWithVersion(2)) });
    storage.load();
    expect(storage.status()).toEqual({ available: true, unreadable: false, protected: false, readOnly: true });
    expect(storage.save('language', 'en')).toEqual({ ok: false, code: 'NEWER_VERSION_READ_ONLY' });
    expect(storage.status().protected).toBe(false);
  });

  it('保護中の流れで、記録に保存内容の文字（秘密の印）が出ない（NFR5.11）', () => {
    const broken = `{"schemaVersion":1,"printTitle":"${SECRET_TITLE}","garbageTypes":[{"name":"${SECRET_NAME}"`;
    const failing = createSettingsStorage({ store: createFailingStore({ write: true, initial: broken }) });
    failing.load();
    failing.register('printTitle', SECRET_TITLE);
    failing.save('garbageTypes', [{ name: SECRET_NAME }]);
    const reported = createSettingsStorage({ store: storeWith({ ...validSaved(), language: SECRET_NAME }) });
    reported.load();
    reported.reportUnreadable('language', 'LANGUAGE_UNKNOWN');

    const text = loggedText();
    expect(text).toContain('DATA_UNPARSABLE');
    expect(text).toContain('LANGUAGE_UNKNOWN');
    expect(text).not.toContain(SECRET_NAME);
    expect(text).not.toContain(SECRET_TITLE);
  });
});

describe('保存の層の記録（NFR7.2）', () => {
  it('記録に名前・タイトル・保存データの中身・例外の文が出ない', () => {
    createSettingsStorage({ store: storeWith('{broken ' + SECRET_NAME) }).load();
    createSettingsStorage({ store: createFailingStore({ read: true }) }).load();
    const failing = createSettingsStorage({ store: createFailingStore({ write: true }) });
    failing.load();
    failing.register('garbageTypes', validSaved().garbageTypes);
    failing.save('printTitle', SECRET_TITLE);
    const unreadable = createSettingsStorage({ store: storeWith(validSaved()) });
    unreadable.load();
    unreadable.reportUnreadable('garbageTypes', 'CONTENT_INVALID');

    const text = loggedText();
    expect(text).toContain('WRITE_FAILED');
    expect(text).toContain('STORAGE_UNAVAILABLE');
    expect(text).not.toContain(SECRET_NAME);
    expect(text).not.toContain(SECRET_TITLE);
    expect(text).not.toContain('SECRET-EXCEPTION');
  });
});

describe('保存の層（SettingsStorage）— U2 の種類の保存と読み直し', () => {
  const u2Types = [
    {
      id: 'u2-a',
      name: SECRET_NAME,
      icon: 'emoji-fire',
      color: 'red',
      rule: { weekdays: ['fri'], frequency: 'nth', weeks: [2, 4] },
      addedOrder: 5,
    },
    {
      id: 'u2-b',
      name: 'びん',
      icon: 'glass',
      color: 'teal',
      rule: { weekdays: ['mon', 'thu'], frequency: 'every' },
      addedOrder: 6,
    },
  ];

  it('絵文字・新しい線画・第N週の種類を保存して読み直すと同じ', () => {
    const store = createMemoryStore();
    const first = createSettingsStorage({ store });
    first.load();
    expect(first.save('garbageTypes', u2Types).ok).toBe(true);
    const again = createSettingsStorage({ store });
    const loaded = again.load();
    expect(loaded.status === 'ok' && loaded.sections?.garbageTypes).toEqual(u2Types);
  });

  it('種類の区分が壊れていても、ほかの区分（タイトルなど）はそのまま読める', () => {
    const saved = {
      ...validSaved(),
      garbageTypes: [{ id: '__proto__', name: 'x'.repeat(5000), icon: 'emoji-rocket' }],
    };
    const storage = createSettingsStorage({ store: storeWith(saved) });
    const loaded = storage.load();
    expect(loaded.status).toBe('ok');
    if (loaded.status === 'ok') expect(loaded.sections?.printTitle).toBe(SECRET_TITLE);
  });

  it('保存と読み直しで、記録に名前と保存データの中身が出ない', () => {
    const store = createMemoryStore();
    const storage = createSettingsStorage({ store });
    storage.load();
    storage.save('garbageTypes', u2Types);
    createSettingsStorage({ store }).load();
    expect(loggedText()).not.toContain(SECRET_NAME);
  });
});
