// 文言の表（C3）。どの文言も日本語と英語の両方を持つ。理由の記号ごとに error.<記号> を持つ。
// 利用者が入力した名前とタイトルはここに置かない（翻訳しない：FR9.4）。

export const LANGUAGES = ['ja', 'en'] as const;
export type Language = (typeof LANGUAGES)[number];

export interface MessageEntry {
  ja: string;
  en: string;
}

export const MESSAGES = {
  // サービス名（BR5.5）
  'app.title': { ja: 'ゴミの日カレンダー', en: 'Garbage Day Calendar' },

  // 曜日
  'weekday.short.mon': { ja: '月', en: 'Mon' },
  'weekday.short.tue': { ja: '火', en: 'Tue' },
  'weekday.short.wed': { ja: '水', en: 'Wed' },
  'weekday.short.thu': { ja: '木', en: 'Thu' },
  'weekday.short.fri': { ja: '金', en: 'Fri' },
  'weekday.short.sat': { ja: '土', en: 'Sat' },
  'weekday.short.sun': { ja: '日', en: 'Sun' },
  'weekday.long.mon': { ja: '月曜日', en: 'Monday' },
  'weekday.long.tue': { ja: '火曜日', en: 'Tuesday' },
  'weekday.long.wed': { ja: '水曜日', en: 'Wednesday' },
  'weekday.long.thu': { ja: '木曜日', en: 'Thursday' },
  'weekday.long.fri': { ja: '金曜日', en: 'Friday' },
  'weekday.long.sat': { ja: '土曜日', en: 'Saturday' },
  'weekday.long.sun': { ja: '日曜日', en: 'Sunday' },

  // 並べ方（BR3.2・BR3.3）。joiner は間、lastJoiner は最後の間。
  'list.joiner': { ja: '・', en: ', ' },
  'list.lastJoiner': { ja: '・', en: ' & ' },
  'week.label.1': { ja: '1', en: '1st' },
  'week.label.2': { ja: '2', en: '2nd' },
  'week.label.3': { ja: '3', en: '3rd' },
  'week.label.4': { ja: '4', en: '4th' },
  'week.label.5': { ja: '5', en: '5th' },
  'weekMark.format': { ja: '[第{weeks}週]', en: '[{weeks}]' },
  'weekMark.spokenItem': { ja: '第{week}', en: '{week}' },
  'weekMark.spoken': { ja: '{weeks}週、', en: '{weeks} week, ' },
  'rule.every': { ja: '毎週 {weekdays}曜日', en: 'Every {weekdays}' },
  'rule.nth': { ja: '{weekMark} {weekdays}曜日', en: '{weekMark} {weekdays}' },
  'rule.noneSelected': { ja: '曜日が選ばれていません', en: 'No days selected' },

  // 初期値の5種類の名前（entities.md）
  'defaultType.burnable': { ja: '燃えるゴミ', en: 'Burnable' },
  'defaultType.non-burnable': { ja: '燃えないゴミ', en: 'Non-burnable' },
  'defaultType.plastic': { ja: 'プラスチック', en: 'Plastic' },
  'defaultType.recyclable': { ja: '資源ゴミ（びん・缶・ペットボトル）', en: 'Recyclables' },
  'defaultType.paper': { ja: '古紙', en: 'Paper' },

  // 曜日カレンダー
  'calendar.heading': { ja: '曜日カレンダー', en: 'Weekly calendar' },
  'calendar.none': { ja: 'なし', en: 'None' },
  'calendar.columnLabel': { ja: '{weekday}のゴミ', en: 'Garbage on {weekday}' },
  'calendar.add': { ja: '{weekday}にゴミを追加', en: 'Add garbage to {weekday}' },
  'calendar.addFull': { ja: 'この曜日は5種類です', en: 'This day already has 5 types' },
  'calendar.addLimit': { ja: '種類は20までです', en: 'Up to 20 types' },
  'calendar.limitNotice': {
    ja: '種類は20までです。追加するには、いらない種類を削除してください',
    en: 'You can have up to 20 types. Delete one you no longer need to add another.',
  },
  'calendar.empty': {
    ja: 'ゴミの種類がありません。曜日の［＋］から追加してください',
    en: "There are no garbage types. Add one with a day's [+] button.",
  },
  'badge.label': { ja: '{weekday}、{weeks}{name}、編集する', en: '{weekday}, {weeks}{name}, edit' },

  // 編集画面
  'editor.title': { ja: '{name}の編集', en: 'Edit {name}' },
  'editor.nameLabel': { ja: '名前', en: 'Name' },
  'editor.iconLabel': { ja: 'アイコン', en: 'Icon' },
  'editor.weekdaysLabel': { ja: '収集する曜日', en: 'Collection days' },
  'editor.weeksLabel': { ja: '収集する週', en: 'Collection weeks' },
  'editor.weeksFixed': { ja: '{weekMark}（この画面では変えられません）', en: '{weekMark} (cannot be changed here)' },
  'editor.preview': { ja: '選んだ内容：{rule}', en: 'Selected: {rule}' },
  'editor.save': { ja: '保存', en: 'Save' },
  'editor.cancel': { ja: 'キャンセル', en: 'Cancel' },
  'editor.back': { ja: '‹ 戻る', en: '‹ Back' },
  'editor.close': { ja: '閉じる', en: 'Close' },
  'editor.addTitle': { ja: '種類を追加', en: 'Add a type' },
  'editor.colorLabel': { ja: '色', en: 'Color' },
  'editor.frequencyLabel': { ja: '出す週', en: 'Weeks' },
  'editor.frequencyEvery': { ja: '毎週', en: 'Every week' },
  'editor.frequencyNth': { ja: '第N週', en: 'Specific weeks' },
  'editor.weekButton': { ja: '第{week}週', en: '{week} week' },
  'editor.confirm': { ja: '確認：{rule}', en: 'Check: {rule}' },
  'editor.confirmNone': { ja: '確認：まだ選ばれていません', en: 'Check: nothing selected yet' },
  'editor.delete': { ja: 'この種類を削除', en: 'Delete this type' },
  'editor.nameCount': { ja: '{count}/20', en: '{count}/20' },

  // アイコンを選ぶ部品（BR6.3）
  'icon.tabPrepared': { ja: '用意したアイコン', en: 'Icons' },
  'icon.tabEmoji': { ja: '絵文字', en: 'Emoji' },
  'icon.emojiLabel': { ja: '絵文字 {char}', en: 'Emoji {char}' },
  'icon.line.trash': { ja: 'ごみ箱', en: 'Trash can' },
  'icon.line.burnable': { ja: '炎', en: 'Flame' },
  'icon.line.plastic': { ja: 'ペットボトル', en: 'Plastic bottle' },
  'icon.line.recyclable': { ja: 'リサイクルの印', en: 'Recycling symbol' },
  'icon.line.glass': { ja: 'ビン', en: 'Glass' },
  'icon.line.non-burnable': { ja: '×の付いたごみ箱', en: 'Trash can with a cross' },
  'icon.line.paper': { ja: '新聞', en: 'Newspaper' },
  'icon.line.cardboard': { ja: '段ボール', en: 'Cardboard box' },
  'icon.line.battery': { ja: '電池', en: 'Battery' },
  'icon.line.bulb': { ja: '電球', en: 'Light bulb' },
  'icon.line.clothes': { ja: '服', en: 'Clothes' },
  'icon.line.leaf': { ja: '葉', en: 'Leaf' },
  'icon.line.hazard': { ja: '注意の三角', en: 'Warning triangle' },

  // 色の名前（BR1.3）
  'color.red': { ja: '赤', en: 'Red' },
  'color.brown': { ja: '茶', en: 'Brown' },
  'color.ochre': { ja: '黄土', en: 'Ochre' },
  'color.green': { ja: '緑', en: 'Green' },
  'color.teal': { ja: '青緑', en: 'Teal' },
  'color.blue': { ja: '青', en: 'Blue' },
  'color.indigo': { ja: '藍', en: 'Indigo' },
  'color.purple': { ja: '紫', en: 'Purple' },
  'color.pink': { ja: '桃', en: 'Pink' },
  'color.gray': { ja: '灰', en: 'Gray' },

  // 確認の小窓（BR2.5・BR3.3）
  'confirm.deleteMessage': { ja: '「{name}」を削除しますか？', en: 'Delete "{name}"?' },
  'confirm.deleteOk': { ja: '削除する', en: 'Delete' },
  'confirm.discardMessage': { ja: '変更を保存せずに閉じますか？', en: 'Close without saving your changes?' },
  'confirm.discardOk': { ja: '保存せずに閉じる', en: 'Close without saving' },
  'confirm.cancel': { ja: 'やめる', en: 'Cancel' },

  // 保存の知らせ（BR4.5）
  'toast.saved': { ja: '保存しました', en: 'Saved' },
  'toast.saveFailed': {
    ja: '保存できませんでした。このブラウザでは設定が残りません',
    en: "Couldn't save. Your settings won't be kept in this browser.",
  },
  'toast.close': { ja: '知らせを閉じる', en: 'Close notification' },

  // U3：言語の切り替え（BR1.3）。選択肢の名前は言語にかかわらずその言語の書き方で出す。
  'language.label': { ja: '表示の言語', en: 'Language' },
  'language.name.ja': { ja: '日本語', en: '日本語' },
  'language.name.en': { ja: 'English', en: 'English' },

  // U3：お知らせのカード（BR3.1）。利用者の文字は差し込まない（NFR6.7）。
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

  // U3：最初の状態に戻す（BR4.1）
  'reset.button': { ja: '最初の状態に戻す', en: 'Reset to defaults' },
  'reset.confirm': {
    ja: '最初の状態に戻しますか？ 種類・収集日・タイトルが初期値に戻ります。',
    en: 'Reset to defaults? Garbage types, collection days, and the title will be reset.',
  },
  'reset.ok': { ja: '戻す', en: 'Reset' },

  // 印刷（BR5.1〜BR5.3）
  'print.heading': { ja: '印刷', en: 'Print' },
  'print.button': { ja: '一覧表を印刷・PDF にする', en: 'Print / save as PDF' },
  'print.sheetLabel': { ja: '印刷用の一覧表', en: 'Printable table' },
  'print.titleLabel': { ja: 'タイトル（任意・30文字まで）', en: 'Title (optional, up to 30 characters)' },
  'print.titlePlaceholder': { ja: '例：〇〇町のゴミの日', en: 'e.g. Garbage days' },
  'print.titleCount': { ja: '{count}/30', en: '{count}/30' },
  'print.mobileHint': {
    ja: 'スマートフォンでは、印刷画面が開かないときは、ブラウザの共有メニューから「プリント」を選ぶと PDF に保存できます。',
    en: 'On a phone, if the print screen does not open, choose "Print" from the browser\'s share menu to save a PDF.',
  },

  // 不具合の受け皿（NFR7.2）
  'boundary.message': {
    ja: '表示に問題が起きました。ページを開き直してください',
    en: 'Something went wrong. Please reload the page.',
  },

  // 理由の記号の文（C1 の reason_codes）
  'error.generic': { ja: 'うまくいきませんでした', en: 'Something went wrong' },
  'error.NAME_EMPTY': { ja: '名前を入力してください', en: 'Enter a name' },
  'error.NAME_TOO_LONG': { ja: '名前は20文字までです', en: 'Names can be up to 20 characters' },
  'error.ICON_UNKNOWN': { ja: 'アイコンを選んでください', en: 'Choose an icon' },
  'error.COLOR_UNKNOWN': { ja: '色を選んでください', en: 'Choose a color' },
  'error.WEEKDAY_NONE': { ja: '曜日を選んでください', en: 'Choose at least one day' },
  'error.WEEK_NONE': { ja: '第N週の週を1つ以上選んでください', en: 'Choose at least one week' },
  'error.WEEK_OUT_OF_RANGE': { ja: '週は第1〜第5週から選んでください', en: 'Choose weeks from the 1st to the 5th' },
  'error.RULE_MIXED': { ja: '収集する週の指定が正しくありません', en: 'The collection weeks are not valid' },
  'error.WEEKDAY_FULL': { ja: '{weekdays}はすでに5種類あります', en: '{weekdays} already has 5 types' },
  'error.TYPE_LIMIT': { ja: '種類は20までです', en: 'You can have up to 20 types' },
  'error.TYPE_NOT_FOUND': { ja: '指定したゴミが見つかりません', en: 'That type was not found' },
  'error.TITLE_TOO_LONG': { ja: 'タイトルは30文字までです', en: 'Titles can be up to 30 characters' },
  'error.LANGUAGE_UNKNOWN': { ja: '日本語か英語を選んでください', en: 'Choose Japanese or English' },
  'error.STORAGE_UNAVAILABLE': {
    ja: 'この端末のブラウザには設定を保存できません',
    en: "This browser can't save your settings",
  },
  'error.WRITE_FAILED': {
    ja: '保存できませんでした。このブラウザでは設定が残りません',
    en: "Couldn't save. Your settings won't be kept in this browser.",
  },
  'error.DATA_UNPARSABLE': {
    ja: '保存されていた設定を読み込めませんでした',
    en: "Your saved settings couldn't be read",
  },
  'error.VERSION_UNKNOWN': {
    ja: '新しい版で保存された設定のため、この版では設定を保存できません',
    en: "These settings were saved by a newer version, so this version can't save them",
  },
  'error.SHAPE_INVALID': {
    ja: '保存されていた設定を読み込めませんでした',
    en: "Your saved settings couldn't be read",
  },
  'error.CONTENT_INVALID': {
    ja: '保存されていた設定を読み込めませんでした',
    en: "Your saved settings couldn't be read",
  },
  'error.NEWER_VERSION_READ_ONLY': {
    ja: 'この版では設定を保存できません',
    en: "This version can't save your settings",
  },
} as const satisfies Record<string, MessageEntry>;

export type MessageKey = keyof typeof MESSAGES;
export type MessageParams = Record<string, string | number>;

export function isMessageKey(key: string): key is MessageKey {
  return Object.hasOwn(MESSAGES, key);
}

/** {name} を差し込む。値は文字としてだけ扱い、差し込んだ値の中はもう一度置き換えない（NFR6）。 */
export function formatMessage(template: string, params: MessageParams): string {
  return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
    Object.hasOwn(params, name) ? String(params[name]) : whole,
  );
}

export function messageText(language: Language, key: MessageKey, params: MessageParams = {}): string {
  return formatMessage(MESSAGES[key][language], params);
}

/** 並びを言語の決まりでつなぐ（ja：「・」、en：「, 」と最後だけ「 & 」）。 */
export function joinList(language: Language, items: readonly string[]): string {
  if (items.length <= 1) return items.join('');
  const joiner = messageText(language, 'list.joiner');
  const lastJoiner = messageText(language, 'list.lastJoiner');
  return `${items.slice(0, -1).join(joiner)}${lastJoiner}${items.at(-1) ?? ''}`;
}
