// 種類と収集ルールの持ち主（C1 の GarbageCatalog、BR1・BR2）。画面の道具に頼らない。
import type { Language } from '../i18n/messages';
import { createDefaultGarbageTypes, type DefaultTypeNames } from './model/defaults';
import { parseGarbageTypes } from './model/parseGarbageTypes';
import {
  MAX_TYPES,
  PER_WEEKDAY_MAX,
  fail,
  ok,
  sortWeekdays,
  type GarbageType,
  type GarbageTypeDraft,
  type Result,
  type Rule,
  type Weekday,
} from './model/types';
import { countOn, normalizeName, validateDraft } from './model/validateDraft';

export interface CatalogLimits {
  typeCount: number;
  maxTypes: typeof MAX_TYPES;
  perWeekdayMax: typeof PER_WEEKDAY_MAX;
  countOn(weekday: Weekday, excludeId?: string): number;
}

export interface GarbageCatalog {
  list(): GarbageType[];
  limits(): CatalogLimits;
  canAddTo(weekday: Weekday): Result;
  validate(draft: GarbageTypeDraft, editingId?: string): Result;
  add(draft: GarbageTypeDraft): Result<string>;
  update(id: string, draft: GarbageTypeDraft): Result;
  remove(id: string): Result;
  resetToDefaults(language: Language): Result;
  loadSection(value: unknown): Result;
}

export interface GarbageCatalogOptions {
  /** 初期値の名前（表示の言語のもの）。 */
  namesFor: (language: Language) => DefaultTypeNames;
  /** 今の表示の言語。初期値を入れるときに使う。 */
  language: () => Language;
}

function cloneRule(rule: Rule): Rule {
  return rule.frequency === 'nth'
    ? { weekdays: [...rule.weekdays], frequency: 'nth', weeks: [...rule.weeks] }
    : { weekdays: [...rule.weekdays], frequency: 'every' };
}

function cloneType(type: GarbageType): GarbageType {
  return { ...type, rule: cloneRule(type.rule) };
}

function normalizeRule(rule: Rule): Rule {
  const weekdays = sortWeekdays(rule.weekdays);
  return rule.frequency === 'nth'
    ? { weekdays, frequency: 'nth', weeks: [...rule.weeks].sort((a, b) => a - b) }
    : { weekdays, frequency: 'every' };
}

function fromDraft(draft: GarbageTypeDraft, id: string, addedOrder: number): GarbageType {
  return {
    id,
    name: normalizeName(draft.name),
    icon: draft.icon,
    color: draft.color,
    rule: normalizeRule(draft.rule),
    addedOrder,
  };
}

export function createGarbageCatalog(options: GarbageCatalogOptions): GarbageCatalog {
  let types: GarbageType[] = [];
  let idSequence = 0;

  function applyDefaults(language: Language): void {
    types = createDefaultGarbageTypes(options.namesFor(language));
  }

  function newId(): string {
    let id: string;
    do {
      idSequence += 1;
      id = `type-${Date.now().toString(36)}-${idSequence}`;
    } while (types.some((type) => type.id === id));
    return id;
  }

  function nextOrder(): number {
    return types.reduce((max, type) => Math.max(max, type.addedOrder), -1) + 1;
  }

  applyDefaults(options.language());

  const catalog: GarbageCatalog = {
    list: () => [...types].sort((a, b) => a.addedOrder - b.addedOrder).map(cloneType),
    limits: () => ({
      typeCount: types.length,
      maxTypes: MAX_TYPES,
      perWeekdayMax: PER_WEEKDAY_MAX,
      countOn: (weekday, excludeId) => countOn(types, weekday, excludeId),
    }),
    canAddTo(weekday) {
      if (types.length >= MAX_TYPES) return fail('TYPE_LIMIT');
      if (countOn(types, weekday) >= PER_WEEKDAY_MAX) return fail('WEEKDAY_FULL', { params: { weekdays: [weekday] } });
      return ok();
    },
    validate: (draft, editingId) => validateDraft(draft, { existing: types, editingId }),
    add(draft) {
      const checked = validateDraft(draft, { existing: types });
      if (!checked.ok) return checked;
      const type = fromDraft(draft, newId(), nextOrder());
      types = [...types, type];
      return ok(type.id);
    },
    update(id, draft) {
      const current = types.find((type) => type.id === id);
      if (current === undefined) return fail('TYPE_NOT_FOUND');
      const checked = validateDraft(draft, { existing: types, editingId: id });
      if (!checked.ok) return checked;
      types = types.map((type) => (type.id === id ? fromDraft(draft, id, current.addedOrder) : type));
      return ok();
    },
    remove(id) {
      if (!types.some((type) => type.id === id)) return fail('TYPE_NOT_FOUND');
      types = types.filter((type) => type.id !== id);
      return ok();
    },
    resetToDefaults(language) {
      applyDefaults(language);
      return ok();
    },
    loadSection(value) {
      if (value === undefined) {
        applyDefaults(options.language());
        return ok();
      }
      const parsed = parseGarbageTypes(value);
      if (!parsed.ok) {
        applyDefaults(options.language());
        return parsed;
      }
      types = parsed.value;
      return ok();
    },
  };
  return catalog;
}
