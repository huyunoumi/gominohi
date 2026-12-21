# 画面の部品（frontend components） — U3 言語と設定の守り（u3-language-and-safety）

参照：`inception/refined-mockups/interaction-spec.md`（LanguageSwitch・NoticeCard・ConfirmDialog）、`mockups.md`、この作業単位の `rules.md`・`entities.md`。

## 1. 部品の構成

```text
CalendarScreen
├── header
│   ├── h1（サービス名）
│   └── LanguageSwitch（新しく作る）
├── NoticeList（新しく作る）
│   └── NoticeCard × 0〜4（新しく作る）
├── WeekdayCalendar（U1・U2）
├── PrintPanel（U4）
├── ResetButton（新しく作る。印刷の領域の下）
├── ConfirmDialog（U2。最初の状態に戻すの確認に使う）
├── TypeEditor（U2）
├── SavedToast（U1）
└── PrintSheet（U1・U4）
```

## 2. 部品ごとの中身

### LanguageSwitch（新しく作る）

| 項目 | 内容 |
| --- | --- |
| Props | `language: Language`、`onChange(language: Language): void` |
| 作り | ブラウザ標準の `select`（Q4：A）。選択肢は「日本語」（`lang="ja"`）と「English」（`lang="en"`）。選択肢の名前は言語にかかわらずその言語の書き方で出す |
| ラベル | 「表示の言語」／「Language」。見た目では隠し、読み上げにだけ出す（`aria-label` ではなく、見えない `label`） |
| 見た目 | 見出しの右。「日本語 ▾」の形。高さ 44px 以上 |
| testid | `language-switch` |

### NoticeList・NoticeCard（新しく作る）

| 項目 | 内容 |
| --- | --- |
| NoticeCard の Props | `kind: 'info' \| 'warning-storage' \| 'warning-load' \| 'warning-newer'`、`language`、`onDismiss()` |
| 役割 | info は `role="status"`、警告は `role="alert"`（BR3.1） |
| 色 | info は淡い黄色、警告は淡い橙（design-system-mapping のお知らせの色。文字のコントラスト 10:1 以上） |
| 閉じるボタン | 「お知らせを閉じる」／「Close notice」。44px 以上 |
| 並び | NoticeList が、警告（storage → load → newer）→ info の順に縦に並べる |
| testid | `notice-info`、`notice-warning-storage`、`notice-warning-load`、`notice-warning-newer`、閉じるボタンは `notice-dismiss-<kind>` |

### ResetButton（新しく作る）

| 項目 | 内容 |
| --- | --- |
| 作り | 控えめな文字ボタン。「最初の状態に戻す」／「Reset to defaults」 |
| 押したとき | ConfirmDialog を出す（BR4.1）。閉じたらフォーカスをこのボタンに戻す |
| testid | `reset-button`。確認の小窓は U2 の ConfirmDialog の testid（`confirm-ok`・`confirm-cancel`） |

### CalendarScreen（足すこと）

- 起動の流れ：言語の区分を先に読む（BR1.2）。ブラウザの言語の読み取りは、テストで差し替えられるように引数で受け取る（既定は `navigator.languages`）。
- 表示の言語を状態として持ち、切り替えたら描き直す。`document.documentElement.lang` と `document.title` を表示の言語に合わせる（効果の中で行う）。
- カードの状態（entities.md の NoticeCards）を持つ。各保存の結果で BR3.4 のとおりカードを出し直す。
- 種類の保存で、案内が出ていれば案内の区分も一緒に書く（BR3.2）。
- 最初の状態に戻すの流れ（BR4.2）。

### SettingsStorage（足すこと。保存の層）

- `status().protected` を返す（BR2.1）。unreadable の読み込み・`reportUnreadable` で true、書き込みの成功で false。
- 書き込みの成功・失敗の扱いはこれまでどおり（`save` と `saveAll` は同期で Result を返す）。

### Localization（足すこと）

- 表示の言語を持ち、`setLanguage` で変える（BR1.3）。
- `detectLanguage(languages)` を決まりの層に置く（テストのしやすさとカバレッジの対象にするため）。
- 案内・警告・最初の状態に戻す・言語の切り替えの文言を、日本語と英語で足す（Q5：A）。

## 3. 文言

| キー（予定） | 日本語 | 英語 |
| --- | --- | --- |
| `language.label` | 表示の言語 | Language |
| `notice.sampleSchedule` | 収集日は例です。お住まいの地域に合わせて直してください。 | Collection days are just examples. Please change them to match your area. |
| `notice.storageUnavailable` | この端末のブラウザには設定を保存できません（プライベートモードなど）。閉じると設定は消えます。表示と印刷はできます。 | Settings can't be saved in this browser (for example, in private browsing). They will be lost when you close it. You can still view and print. |
| `notice.loadFailed` | 保存されていた設定を読み込めなかったため、最初の状態で表示しています。 | Your saved settings couldn't be read, so the default settings are shown. |
| `notice.newerVersion` | 新しい版で保存された設定があるため、この版では読み込めません。最初の状態で表示しています。この版では変更を保存しません。 | Your settings were saved by a newer version and can't be read here. The default settings are shown, and changes won't be saved in this version. |
| `notice.dismiss` | お知らせを閉じる | Close notice |
| `reset.button` | 最初の状態に戻す | Reset to defaults |
| `reset.confirm` | 最初の状態に戻しますか？ 種類・収集日・タイトルが初期値に戻ります。 | Reset to defaults? Garbage types, collection days, and the title will be reset. |
| `reset.ok` | 戻す | Reset |

## 4. キーボードと読み上げ

- 言語の切り替えは標準の `select` のまま（Tab で移り、矢印キーで選ぶ）。
- カードが出てもフォーカスは動かさない。警告は alert、案内は status で読み上げる。
- 確認の小窓は U2 の ConfirmDialog のまま（フォーカスを閉じ込め、Escape でやめる）。

## Assumptions & Open Questions

- [assumption] 選択の部品の矢印（▾）はブラウザ標準の見た目を使い、色と余白だけを合わせる。
