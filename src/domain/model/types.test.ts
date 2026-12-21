import { describe, expect, it } from 'vitest';
import {
  EMOJI_ICON_CODES,
  ICON_CODES,
  LINE_ICON_CODES,
  NAME_RAW_MAX_UTF16,
  TITLE_MAX_LENGTH,
  TITLE_RAW_MAX_UTF16,
  REASON_CODES,
  VALIDATION_ORDER,
  WEEKDAYS,
  isEmojiIconCode,
  isIconCode,
  isWeekday,
} from './types';

describe('記号の一覧（types）', () => {
  it('曜日の記号は月〜日の7つで、この順に並ぶ', () => {
    expect(WEEKDAYS).toEqual(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);
  });

  it('線画のアイコンは13個で、entities.md の順に並び、U1 の5つを含む', () => {
    expect(LINE_ICON_CODES).toEqual([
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
    ]);
    for (const code of ['burnable', 'non-burnable', 'plastic', 'recyclable', 'paper']) {
      expect(LINE_ICON_CODES).toContain(code);
    }
  });

  it('絵文字の記号は30個で、どれも emoji- で始まる', () => {
    expect(EMOJI_ICON_CODES).toHaveLength(30);
    expect(EMOJI_ICON_CODES[0]).toBe('emoji-fire');
    expect(EMOJI_ICON_CODES[29]).toBe('emoji-tree');
    for (const code of EMOJI_ICON_CODES) expect(code.startsWith('emoji-')).toBe(true);
  });

  it('アイコンの記号の一覧は線画のあとに絵文字を並べた43個で、重なりがない', () => {
    expect(ICON_CODES).toEqual([...LINE_ICON_CODES, ...EMOJI_ICON_CODES]);
    expect(ICON_CODES).toHaveLength(43);
    expect(new Set(ICON_CODES).size).toBe(43);
  });

  it('確かめの記号の順は C1 の order_of_codes と同じ', () => {
    expect(VALIDATION_ORDER).toEqual([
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
    ]);
  });

  it('理由の記号は C1 の reason_codes の20個', () => {
    expect(REASON_CODES).toHaveLength(20);
    expect(REASON_CODES).toContain('NEWER_VERSION_READ_ONLY');
    expect(new Set(REASON_CODES).size).toBe(REASON_CODES.length);
  });

  it('isIconCode は43個すべてを受け、知らない値・__proto__・constructor を受けない', () => {
    for (const code of ICON_CODES) expect(isIconCode(code)).toBe(true);
    expect(isIconCode('rocket')).toBe(false);
    expect(isIconCode('emoji-rocket')).toBe(false);
    expect(isIconCode('__proto__')).toBe(false);
    expect(isIconCode('constructor')).toBe(false);
    expect(isIconCode('toString')).toBe(false);
    expect(isIconCode(null)).toBe(false);
    expect(isIconCode(3)).toBe(false);
  });

  it('isEmojiIconCode は絵文字の記号だけを受ける', () => {
    expect(isEmojiIconCode('emoji-fire')).toBe(true);
    expect(isEmojiIconCode('trash')).toBe(false);
    expect(isEmojiIconCode('emoji-unknown')).toBe(false);
  });

  it('isWeekday は知らない値を受け付けない', () => {
    expect(isWeekday('fri')).toBe(true);
    expect(isWeekday('FRI')).toBe(false);
    expect(isWeekday(5)).toBe(false);
  });

  it('タイトルの上限は見た目の30文字、UTF-16 の粗い上限は名前と同じ1000', () => {
    expect(TITLE_MAX_LENGTH).toBe(30);
    expect(TITLE_RAW_MAX_UTF16).toBe(1000);
    expect(TITLE_RAW_MAX_UTF16).toBe(NAME_RAW_MAX_UTF16);
  });
});
