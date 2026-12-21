// データの形（entities.md・C1・C2）。画面の道具に頼らない、決まりの層の型と記号の一覧。

/** 曜日の記号（月〜日の順）。 */
export const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export type Weekday = (typeof WEEKDAYS)[number];

/** 線画のアイコンの記号13個（entities.md の PreparedIcon の順）。1番の trash が新しい種類の初期値。 */
export const LINE_ICON_CODES = [
  'trash',
  'burnable',
  'plastic',
  'recyclable',
  'glass',
  'non-burnable',
  'paper',
  'cardboard',
  'battery',
  'bulb',
  'clothes',
  'leaf',
  'hazard',
] as const;
export type LineIconCode = (typeof LINE_ICON_CODES)[number];

/** 絵文字の記号30個（entities.md の EmojiChoice の順）。保存には記号だけを入れる。文字の表は emoji.ts。 */
export const EMOJI_ICON_CODES = [
  'emoji-fire',
  'emoji-wastebasket',
  'emoji-recycle',
  'emoji-newspaper',
  'emoji-lotion-bottle',
  'emoji-canned-food',
  'emoji-bottle',
  'emoji-package',
  'emoji-battery',
  'emoji-bulb',
  'emoji-tshirt',
  'emoji-herb',
  'emoji-warning',
  'emoji-broom',
  'emoji-oil-drum',
  'emoji-seedling',
  'emoji-cup',
  'emoji-sake',
  'emoji-toilet-paper',
  'emoji-sponge',
  'emoji-basket',
  'emoji-sneaker',
  'emoji-teddy-bear',
  'emoji-tv',
  'emoji-laptop',
  'emoji-phone',
  'emoji-couch',
  'emoji-bed',
  'emoji-pan',
  'emoji-tree',
] as const;
export type EmojiIconCode = (typeof EMOJI_ICON_CODES)[number];

/** アイコンの記号の一覧（線画13個のあとに絵文字30個、計43個）。確かめ・保存・選ぶ画面はすべてここを読む。 */
export const ICON_CODES = [...LINE_ICON_CODES, ...EMOJI_ICON_CODES] as const;
export type IconCode = LineIconCode | EmojiIconCode;

/** 用意した10色の記号（design-system-mapping.md の並び順）。値の表は colors.ts。 */
export const COLOR_CODES = [
  'red',
  'brown',
  'ochre',
  'green',
  'teal',
  'blue',
  'indigo',
  'purple',
  'pink',
  'gray',
] as const;
export type ColorCode = (typeof COLOR_CODES)[number];

export type Frequency = 'every' | 'nth';

/** 収集ルール（CollectionRule）。nth のときだけ weeks（1〜5）を持つ。 */
export type Rule =
  { weekdays: Weekday[]; frequency: 'every' } | { weekdays: Weekday[]; frequency: 'nth'; weeks: number[] };

export interface GarbageTypeDraft {
  name: string;
  icon: IconCode;
  color: ColorCode;
  rule: Rule;
}

export interface GarbageType extends GarbageTypeDraft {
  id: string;
  addedOrder: number;
}

export interface WeekdayItem {
  typeId: string;
  name: string;
  icon: IconCode;
  color: ColorCode;
  weekMark: string | null;
}

export interface WeekdayColumn {
  weekday: Weekday;
  items: WeekdayItem[];
}

/** 理由の記号（C1 の reason_codes）。 */
export const REASON_CODES = [
  'NAME_EMPTY',
  'NAME_TOO_LONG',
  'ICON_UNKNOWN',
  'COLOR_UNKNOWN',
  'WEEKDAY_NONE',
  'WEEK_NONE',
  'WEEK_OUT_OF_RANGE',
  'RULE_MIXED',
  'WEEKDAY_FULL',
  'TYPE_LIMIT',
  'TYPE_NOT_FOUND',
  'TITLE_TOO_LONG',
  'LANGUAGE_UNKNOWN',
  'STORAGE_UNAVAILABLE',
  'WRITE_FAILED',
  'DATA_UNPARSABLE',
  'VERSION_UNKNOWN',
  'SHAPE_INVALID',
  'CONTENT_INVALID',
  'NEWER_VERSION_READ_ONLY',
] as const;
export type ReasonCode = (typeof REASON_CODES)[number];

/** 入力の確かめの記号の順（C1 の order_of_codes、BR1.7）。 */
export const VALIDATION_ORDER = [
  'TYPE_LIMIT',
  'NAME_EMPTY',
  'NAME_TOO_LONG',
  'ICON_UNKNOWN',
  'COLOR_UNKNOWN',
  'WEEKDAY_NONE',
  'RULE_MIXED',
  'WEEK_NONE',
  'WEEK_OUT_OF_RANGE',
  'WEEKDAY_FULL',
] as const satisfies readonly ReasonCode[];
export type ValidationCode = (typeof VALIDATION_ORDER)[number];

/** 画面の文に差し込む値。利用者の入力した文字は入れない（C1）。 */
export type ResultParams = Record<string, string | string[]>;

export interface Failure {
  ok: false;
  code: ReasonCode;
  codes?: ReasonCode[];
  params?: ResultParams;
  /** 記録用の補足。利用者の入力した文字は入れない。 */
  detail?: string;
}

export type Result<T = void> = { ok: true; value: T } | Failure;

export const MAX_TYPES = 20;
export const PER_WEEKDAY_MAX = 5;
export const NAME_MAX_LENGTH = 20;
/**
 * 名前の UTF-16 の長さの上限。保存（validateDraft）と読み込み（parseGarbageTypes）で同じ値を使い、
 * 保存できた名前が読み込みで弾かれないようにする。家族の絵文字（11単位）20個の220を十分に超える値。
 */
export const NAME_RAW_MAX_UTF16 = 1000;
/** 一覧表のタイトルの上限（見た目の文字、BR1.1）。 */
export const TITLE_MAX_LENGTH = 30;
/**
 * タイトルの UTF-16 の長さの上限。読み込みで、整える前にこの長さで粗く弾く（NFR7.8）。
 * 保存で作られるタイトルは30文字で、家族の絵文字でも330単位ほどなので、保存できた値を弾くことはない。
 */
export const TITLE_RAW_MAX_UTF16 = NAME_RAW_MAX_UTF16;
export const MIN_WEEK = 1;
export const MAX_WEEK = 5;

export function ok<T>(value: T): Result<T>;
export function ok(): Result<void>;
export function ok<T>(value?: T): Result<T | undefined> {
  return { ok: true, value };
}

export function fail(code: ReasonCode, extra: Omit<Failure, 'ok' | 'code'> = {}): Failure {
  return { ok: false, code, ...extra };
}

export function isWeekday(value: unknown): value is Weekday {
  return typeof value === 'string' && (WEEKDAYS as readonly string[]).includes(value);
}

// 配列の includes で確かめる（`in` は __proto__ などを通してしまうため使わない）。
export function isIconCode(value: unknown): value is IconCode {
  return typeof value === 'string' && (ICON_CODES as readonly string[]).includes(value);
}

export function isEmojiIconCode(value: unknown): value is EmojiIconCode {
  return typeof value === 'string' && (EMOJI_ICON_CODES as readonly string[]).includes(value);
}

export function isColorCode(value: unknown): value is ColorCode {
  return typeof value === 'string' && (COLOR_CODES as readonly string[]).includes(value);
}

/** 曜日を月〜日の順に並べ、重なりを除く。 */
export function sortWeekdays(weekdays: readonly Weekday[]): Weekday[] {
  return WEEKDAYS.filter((weekday) => weekdays.includes(weekday));
}
