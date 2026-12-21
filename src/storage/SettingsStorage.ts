// 保存の層（C1 の SettingsStorage、C2 の保存データの形、BR4.1〜BR4.4）。
// 保存領域の読み書きはこの1か所で行い、うまくいかないことはすべて結果（Result）で返す。
import { fail, ok, type ReasonCode, type Result } from '../domain/model/types';
import { errorNameOf, logProblem, type LogEntry, type LogSection } from '../diagnostics/log';
import type { KeyValueStore } from './browserStore';

export const STORAGE_KEY = 'gominohi-calendar:settings';
export const SCHEMA_VERSION = 1;

export type SectionName = LogSection;
export const SECTION_NAMES: readonly SectionName[] = ['garbageTypes', 'language', 'printTitle', 'notices'];

export type LoadStatus = 'ok' | 'missing' | 'unreadable' | 'newer' | 'unavailable';
export type Sections = Partial<Record<SectionName, unknown>>;

export interface LoadResult {
  status: LoadStatus;
  code?: ReasonCode;
  sections?: Sections;
}

export interface StorageStatus {
  available: boolean;
  unreadable: boolean;
  /** 壊れたデータの保護中（ADR-006、U3 の BR2.1・BR2.2）。unreadable で true、書き込みの成功で false。 */
  protected: boolean;
  readOnly: boolean;
}

export interface SettingsStorage {
  load(): LoadResult;
  register(section: SectionName, value: unknown): void;
  save(section: SectionName, value: unknown): Result;
  saveAll(): Result;
  reportUnreadable(section: SectionName, code: ReasonCode): void;
  status(): StorageStatus;
}

export interface SettingsStorageOptions {
  store: KeyValueStore | null;
  log?: (entry: LogEntry) => void;
}

type JsonRecord = Record<string, unknown>;

/** 各区分の中の、この版が知っている項目（知らない項目は書き戻す）。 */
const KNOWN_ITEM_KEYS = {
  garbageTypes: { idKey: 'id', keys: ['id', 'name', 'icon', 'color', 'rule', 'addedOrder'] },
  notices: { idKey: 'noticeId', keys: ['noticeId', 'dismissed'] },
} as const;
type ItemSection = keyof typeof KNOWN_ITEM_KEYS;

/** 収集ルール（garbageTypes の rule）の中の、この版が知っている項目。 */
const KNOWN_RULE_KEYS = ['weekdays', 'frequency', 'weeks'] as const;

/** 古い版から今の形への読み替え（版の番号 → 次の版への変換）。schemaVersion 1 が最初の版なので、まだない。 */
const MIGRATIONS: Record<number, (data: JsonRecord) => JsonRecord> = {};

/** 値があるときだけ項目を足す（記録の項目を組み立てるため）。 */
function when<K extends string, V>(key: K, value: V | undefined): Partial<Record<K, V>> {
  return value === undefined ? {} : ({ [key]: value } as Record<K, V>);
}

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function migrate(data: JsonRecord, fromVersion: number): JsonRecord {
  let current = data;
  for (let version = fromVersion; version < SCHEMA_VERSION; version += 1) {
    const step = MIGRATIONS[version];
    if (step !== undefined) current = step(current);
  }
  return current;
}

function sectionShapeOk(section: SectionName, value: unknown): boolean {
  switch (section) {
    case 'garbageTypes':
    case 'notices':
      return Array.isArray(value);
    case 'language':
      return value === null || typeof value === 'string';
    case 'printTitle':
      return typeof value === 'string';
  }
}

type Parsed =
  | { kind: 'ok'; data: JsonRecord }
  | { kind: 'unreadable'; code: ReasonCode; section?: SectionName }
  | { kind: 'newer' };

function parseSaved(raw: string): Parsed {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { kind: 'unreadable', code: 'DATA_UNPARSABLE' };
  }
  if (!isRecord(data)) return { kind: 'unreadable', code: 'DATA_UNPARSABLE' };
  const version = data.schemaVersion;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return { kind: 'unreadable', code: 'DATA_UNPARSABLE' };
  }
  if (version > SCHEMA_VERSION) return { kind: 'newer' };
  const migrated = migrate(data, version);
  const badSection = SECTION_NAMES.find((name) => name in migrated && !sectionShapeOk(name, migrated[name]));
  if (badSection !== undefined) return { kind: 'unreadable', code: 'SHAPE_INVALID', section: badSection };
  return { kind: 'ok', data: migrated };
}

function unknownKeysOf(item: JsonRecord, known: readonly string[]): JsonRecord {
  return Object.fromEntries(Object.entries(item).filter(([key]) => !known.includes(key)));
}

/** 写しの項目に、読み込んだときの知らない項目を足す（id で対応を取る）。 */
function withUnknownItemFields(section: ItemSection, value: unknown, original: unknown): unknown {
  if (!Array.isArray(value) || !Array.isArray(original)) return value;
  const { idKey, keys } = KNOWN_ITEM_KEYS[section];
  const originals = original.filter(isRecord);
  const merged = value.map((item: unknown) => {
    if (!isRecord(item)) return item;
    const source = originals.find((candidate) => candidate[idKey] === item[idKey]);
    if (source === undefined) return item;
    const result: JsonRecord = { ...unknownKeysOf(source, keys), ...item };
    // garbageTypes は、収集ルールの中の知らない項目も書き戻す（知っている項目は新しい値のまま）。
    if (section === 'garbageTypes' && isRecord(item.rule) && isRecord(source.rule)) {
      result.rule = { ...unknownKeysOf(source.rule, KNOWN_RULE_KEYS), ...item.rule };
    }
    return result;
  });
  if (section === 'notices') {
    const present = new Set(merged.filter(isRecord).map((item) => item[idKey]));
    merged.push(...originals.filter((item) => !present.has(item[idKey])));
  }
  return merged;
}

export function createSettingsStorage(options: SettingsStorageOptions): SettingsStorage {
  const { store } = options;
  const log = options.log ?? logProblem;
  const copy: Sections = {};
  let original: JsonRecord = {};
  const state = { available: store !== null, unreadable: false, protected: false, readOnly: false };

  /** 読み込めなかった：保護中にする（BR2.1）。書き込みは止めず、画面が自動で書かないことで守る。 */
  function markUnreadable(): void {
    state.unreadable = true;
    state.protected = true;
  }

  function readRaw(): { ok: true; raw: string | null } | { ok: false; errorName?: string | undefined } {
    if (store === null) return { ok: false };
    try {
      return { ok: true, raw: store.getItem(STORAGE_KEY) };
    } catch (error) {
      return { ok: false, errorName: errorNameOf(error) };
    }
  }

  function compose(): JsonRecord {
    const unknownTop = unknownKeysOf(original, ['schemaVersion', ...SECTION_NAMES]);
    const sections: JsonRecord = {};
    for (const name of SECTION_NAMES) {
      if (!(name in copy)) continue;
      const value = copy[name];
      sections[name] =
        name === 'garbageTypes' || name === 'notices' ? withUnknownItemFields(name, value, original[name]) : value;
    }
    return { ...unknownTop, schemaVersion: SCHEMA_VERSION, ...sections };
  }

  function failSave(code: ReasonCode, errorName?: string): Result {
    log({ event: 'save', code, ...when('errorName', errorName) });
    return fail(code);
  }

  function write(): Result {
    if (state.readOnly) return failSave('NEWER_VERSION_READ_ONLY');
    if (!state.available || store === null) return failSave('STORAGE_UNAVAILABLE');
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(compose()));
      // 書き込みが1回成功したら守りを解く。unreadable は開いたときの記録なので残す（BR2.2）。
      state.protected = false;
      return ok();
    } catch (error) {
      return failSave('WRITE_FAILED', errorNameOf(error));
    }
  }

  function load(): LoadResult {
    const read = readRaw();
    if (!read.ok) {
      state.available = false;
      log({ event: 'load', code: 'STORAGE_UNAVAILABLE', ...when('errorName', read.errorName) });
      return { status: 'unavailable', code: 'STORAGE_UNAVAILABLE' };
    }
    if (read.raw === null) return { status: 'missing' };

    const parsed = parseSaved(read.raw);
    if (parsed.kind === 'newer') {
      state.readOnly = true;
      log({ event: 'load', code: 'VERSION_UNKNOWN' });
      return { status: 'newer', code: 'VERSION_UNKNOWN' };
    }
    if (parsed.kind === 'unreadable') {
      markUnreadable();
      log({ event: 'load', code: parsed.code, ...when('section', parsed.section) });
      return { status: 'unreadable', code: parsed.code };
    }
    original = parsed.data;
    const sections: Sections = {};
    for (const name of SECTION_NAMES) {
      if (name in parsed.data) sections[name] = parsed.data[name];
    }
    return { status: 'ok', sections };
  }

  return {
    load,
    register(section, value) {
      copy[section] = value;
    },
    save(section, value) {
      copy[section] = value;
      return write();
    },
    saveAll: write,
    reportUnreadable(section, code) {
      markUnreadable();
      log({ event: 'section', section, code });
    },
    status() {
      return { ...state };
    },
  };
}
