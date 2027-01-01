import { describe, expect, it } from 'vitest';
import { COLOR_CODES, LINE_ICON_CODES, NAME_MAX_LENGTH, REASON_CODES } from '../domain/model/types';
import { countGraphemes } from '../domain/model/graphemes';
import { LANGUAGES, MESSAGES, formatMessage, messageText } from './messages';

function placeholders(text: string): string[] {
  return [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1] ?? '').sort();
}

describe('文言の表（C3）', () => {
  it('言語は日本語と英語の2つ', () => {
    expect(LANGUAGES).toEqual(['ja', 'en']);
  });

  it('すべての文言に日本語と英語の両方がある（片方だけ・空は落とす）', () => {
    for (const [key, entry] of Object.entries(MESSAGES)) {
      expect(entry.ja.length, `${key} ja`).toBeGreaterThan(0);
      expect(entry.en.length, `${key} en`).toBeGreaterThan(0);
    }
  });

  it('日本語と英語で差し込みの名前がそろっている', () => {
    for (const [key, entry] of Object.entries(MESSAGES)) {
      expect(placeholders(entry.en), key).toEqual(placeholders(entry.ja));
    }
  });

  it.each(REASON_CODES)('理由の記号 %s に error.<記号> の文言がある', (code) => {
    expect(MESSAGES).toHaveProperty([`error.${code}`]);
  });

  it('汎用の文言 error.generic がある', () => {
    expect(MESSAGES).toHaveProperty(['error.generic']);
  });

  it('差し込みは文字のまま入れ、差し込んだ値の中の {…} はさらに置き換えない', () => {
    expect(formatMessage('{a}と{b}', { a: '<img src=x onerror=alert(1)>', b: '{a}' })).toBe(
      '<img src=x onerror=alert(1)>と{a}',
    );
  });

  it('渡されなかった差し込みはそのまま残す', () => {
    expect(formatMessage('{name}の編集', {})).toBe('{name}の編集');
  });
});

describe('文言の表 — U2 で足す文言', () => {
  const U2_KEYS = [
    'editor.addTitle',
    'editor.colorLabel',
    'editor.frequencyLabel',
    'editor.frequencyEvery',
    'editor.frequencyNth',
    'editor.weekButton',
    'editor.confirm',
    'editor.confirmNone',
    'editor.delete',
    'editor.nameCount',
    'icon.tabPrepared',
    'icon.tabEmoji',
    'icon.emojiLabel',
    'confirm.deleteMessage',
    'confirm.deleteOk',
    'confirm.discardMessage',
    'confirm.discardOk',
    'confirm.cancel',
    'calendar.add',
    'calendar.addLimit',
    'calendar.limitNotice',
    'calendar.empty',
  ];

  it.each(U2_KEYS)('%s に日本語と英語がある', (key) => {
    expect(MESSAGES).toHaveProperty([key]);
  });

  it.each(LINE_ICON_CODES)('線画 %s の絵柄の名前がある', (code) => {
    expect(MESSAGES).toHaveProperty([`icon.line.${code}`]);
  });

  it.each(COLOR_CODES)('色 %s の名前がある', (code) => {
    expect(MESSAGES).toHaveProperty([`color.${code}`]);
  });

  it('週の未選択の理由は「第N週の週を1つ以上選んでください」', () => {
    expect(MESSAGES['error.WEEK_NONE'].ja).toBe('第N週の週を1つ以上選んでください');
  });

  it('名前の差し込みは文字をつなぐだけで、<script> を含む名前もそのまま文字として出る', () => {
    const name = '<script>alert(1)</script>';
    expect(messageText('ja', 'confirm.deleteMessage', { name })).toBe(`「${name}」を削除しますか？`);
  });
});

describe('文言の表 — 追加ボタンを1つにする（GOM-1）', () => {
  it('追加ボタンの文字は「ゴミの種類を追加」／"Add garbage type" で、曜日の差し込みを持たない（FR1.3）', () => {
    expect(MESSAGES['calendar.add']).toEqual({ ja: 'ゴミの種類を追加', en: 'Add garbage type' });
  });

  it('曜日ごとの「5種類です」の理由の文言はもうない（FR3.1）', () => {
    expect(MESSAGES).not.toHaveProperty(['calendar.addFull']);
  });

  it('種類がないときの案内は新しいボタンを指し、曜日の［＋］を指さない（FR4.2）', () => {
    expect(MESSAGES['calendar.empty'].ja).toBe('ゴミの種類がありません。「ゴミの種類を追加」から追加してください');
    expect(MESSAGES['calendar.empty'].en).toBe(
      'There are no garbage types. Add one with the "Add garbage type" button.',
    );
    expect(MESSAGES['calendar.empty'].ja).not.toContain('曜日の［＋］');
    expect(MESSAGES['calendar.empty'].en).not.toContain("day's [+]");
  });
});

describe('文言の表 — U3 で足す文言（frontend-components.md 3）', () => {
  const U3_TEXTS = {
    'language.label': { ja: '表示の言語', en: 'Language' },
    'notice.sampleSchedule': {
      ja: '収集日は例です。お住まいの地域に合わせて直してください。',
      en: 'Collection days are just examples. Please change them to match your area.',
    },
    'notice.storageUnavailable': {
      ja: 'この端末のブラウザには設定を保存できません（プライベートモードなど）。閉じると設定は消えます。表示と印刷はできます。',
      en: "Settings can't be saved in this browser (for example, in private browsing). They will be lost when you close it. You can still view and print.",
    },
    'notice.loadFailed': {
      ja: '保存されていた設定を読み込めなかったため、最初の状態で表示しています。',
      en: "Your saved settings couldn't be read, so the default settings are shown.",
    },
    'notice.newerVersion': {
      ja: '新しい版で保存された設定があるため、この版では読み込めません。最初の状態で表示しています。この版では変更を保存しません。',
      en: "Your settings were saved by a newer version and can't be read here. The default settings are shown, and changes won't be saved in this version.",
    },
    'notice.dismiss': { ja: 'お知らせを閉じる', en: 'Close notice' },
    'reset.button': { ja: '最初の状態に戻す', en: 'Reset to defaults' },
    'reset.confirm': {
      ja: '最初の状態に戻しますか？ 種類・収集日・タイトルが初期値に戻ります。',
      en: 'Reset to defaults? Garbage types, collection days, and the title will be reset.',
    },
    'reset.ok': { ja: '戻す', en: 'Reset' },
  } as const;

  it.each(Object.entries(U3_TEXTS))('%s の日本語と英語が表のとおり', (key, expected) => {
    expect(MESSAGES).toHaveProperty([key]);
    expect((MESSAGES as Record<string, unknown>)[key]).toEqual(expected);
  });

  it('U3 の文言は差し込みの引数を持たない（利用者の文字を差し込まない：NFR6.7）', () => {
    for (const key of Object.keys(U3_TEXTS)) {
      const entry = (MESSAGES as Record<string, { ja: string; en: string }>)[key];
      expect(placeholders(entry?.ja ?? '{missing}'), key).toEqual([]);
      expect(placeholders(entry?.en ?? '{missing}'), key).toEqual([]);
    }
  });

  it('言語の選択肢の名前は、言語にかかわらずその言語の書き方', () => {
    expect(MESSAGES).toHaveProperty(['language.name.ja']);
    expect((MESSAGES as Record<string, unknown>)['language.name.ja']).toEqual({ ja: '日本語', en: '日本語' });
    expect((MESSAGES as Record<string, unknown>)['language.name.en']).toEqual({ ja: 'English', en: 'English' });
  });
});

describe('文言の表 — U4 で足す文言', () => {
  const U4_KEYS = ['print.titlePlaceholder', 'print.titleCount', 'print.mobileHint'] as const;

  it('U4 の文言3つに日本語と英語がある', () => {
    for (const key of U4_KEYS) {
      expect(messageText('ja', key).length).toBeGreaterThan(0);
      expect(messageText('en', key).length).toBeGreaterThan(0);
    }
  });

  it('印刷の見出しは「タイトル（任意・30文字まで）」（GOM-4 FR2.1）', () => {
    expect(messageText('ja', 'print.heading')).toBe('タイトル（任意・30文字まで）');
    expect(messageText('en', 'print.heading')).toBe('Title (optional, up to 30 characters)');
  });

  it('タイトル欄のラベルの文言は、見出しにまとめたのでもう無い（GOM-4 前提 A2）', () => {
    expect((MESSAGES as Record<string, unknown>)['print.titleLabel']).toBeUndefined();
  });

  it('文字数は「n/30」', () => {
    expect(messageText('ja', 'print.titleCount', { count: 7 })).toBe('7/30');
    expect(messageText('en', 'print.titleCount', { count: 7 })).toBe('7/30');
  });

  it('例の文字は個人の情報（番地・人名・電話・メール）を促さない（NFR5.7）', () => {
    for (const language of LANGUAGES) {
      const text = messageText(language, 'print.titlePlaceholder');
      expect(text).not.toMatch(/番地|丁目|氏名|名前|電話|メール|address|name|phone|mail|\d/i);
    }
  });
});

describe('初期の種類の名前', () => {
  it('どの言語でも名前の上限（20文字）に収まる（開き直したときに読み込みの確かめで落ちない）', () => {
    const keys = Object.keys(MESSAGES).filter((key) => key.startsWith('defaultType.'));
    expect(keys.length).toBe(5);
    for (const key of keys) {
      for (const language of LANGUAGES) {
        const text = MESSAGES[key as keyof typeof MESSAGES][language];
        expect(countGraphemes(text), `${key} (${language})`).toBeLessThanOrEqual(NAME_MAX_LENGTH);
      }
    }
  });
});
