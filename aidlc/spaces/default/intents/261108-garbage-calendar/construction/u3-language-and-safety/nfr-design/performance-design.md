# 速さと使い心地の作り（performance-design） — U3 言語と設定の守り（u3-language-and-safety）

参照：
- 条件 `construction/u3-language-and-safety/nfr-requirements/performance-requirements.md`（NFR1.5・NFR2.4・NFR3.11・NFR3.12・NFR4.10・NFR4.11）
- U3 の設計 `construction/u3-language-and-safety/functional-design/`（BR1〜BR4）
- U1・U2・U4 の作り（各作業単位の `nfr-design/performance-design.md`。U3 でもそのまま使う）

## 1. 表示の言語を決める（NFR1.5）

- 決まりの層に純粋な関数 `detectLanguage(languages: readonly string[]): Language` を置く（`src/i18n/detectLanguage.ts`）。
  - 先頭の値を小文字にして、`ja` と等しいか `ja-` で始まれば `ja` にする。
  - それ以外（空の並びを含む）は `en` にする。
- ブラウザの値の読み取りは、画面の層の小さな関数 `readBrowserLanguages()` にまとめる。
  - 読む順：`navigator.languages`。なければ `[navigator.language]`。どちらもなければ `[]`。
  - 起動の流れの引数で差し替えられるようにする。単体テストは `detectLanguage` に値を渡すだけで済む。
- 起動の流れ（`startUp`）の順は次のとおり（BR1.2）。今のコードは catalog を先に作っているので、順を入れ替える。
  1. `storage.load()`
  2. 言語の区分を読む
  3. 表示の言語を決める
  4. その言語で `createGarbageCatalog` を作る

### Localization の窓口（U3 で変えるもの）

- `createLocalization({ fallback })`：`fallback` はブラウザの言語で決めた値（`detectLanguage` の結果）。区分の値（`saved`）は null で始まり、表示の言語は `saved ?? fallback`。
- `loadSection(value)`：U1 のまま。`ja`・`en` なら `saved` にし、`null`・`undefined` なら `saved = null`、それ以外は `saved = null` にして `LANGUAGE_UNKNOWN` を返す。表示の言語は `saved ?? fallback` で決まる。
- `setLanguage(language)`：利用者が選んだときだけ呼ぶ。`saved` と表示の言語の両方を変える。
- 区分を変えずに表示の言語だけを決める手段は `fallback` だけ。起動の流れで `setLanguage` は呼ばない（区分が非 null になり、NFR5.10 と ADR-006 に反するため）。

### 起動の流れ（`startUp`）の新しい手順

1. `loaded = storage.load()`。
2. `localization = createLocalization({ fallback: detectLanguage(browserLanguages) })`。
3. `loaded` が ok なら `languageResult = localization.loadSection(sections.language)` を呼び、結果を覚えておく。ok 以外なら言語の区分はないものとする。
4. `catalog = createGarbageCatalog({ language: () => localization.current(), … })`。作った時点で入る初期値の名前は、3. で決まった表示の言語の名前になる。
5. ok なら、種類・タイトル・案内の区分を読む（U1・U4 のまま）。
6. 失敗の一覧を作る（言語の失敗も含める）。1つでもあれば `reportSectionFailures` に渡し、種類・タイトル・案内を初期値にする（`catalog.resetToDefaults(localization.current())`、`printSheet.loadSection(undefined)`、案内を既定に戻す）。
   - 言語が有効（`languageResult` が成功）なら、`localization.loadSection(null)` は**呼ばない**（BR1.2 の例外。有効な言語は残す）。
   - 言語が不正なら、3. ですでに `saved = null` になっている。
7. 各区分を `register` する（書き込みはしない）。

### この手順のテスト（CalendarScreen の起動の流れ）

| 保存内容 | ブラウザの言語 | 期待 |
|---|---|---|
| なし（missing） | `en-US` | 英語の表示、英語の初期名、言語の区分の写しは null |
| 言語 `en`、種類が不正 | `ja-JP` | 英語の表示（言語は残る）、英語の初期名、読み込めなかった警告、言語の区分の写しは `en` |
| 言語 `fr`、種類は正しい | `ja-JP` | 日本語の表示、種類は日本語の初期名（区分の不正なので初期値）、警告、言語の区分の写しは null |
| 壊れた JSON（unreadable） | `en-US` | 英語の表示、英語の初期名、警告 |
| 新しい版（newer） | `en-US` | 英語の表示、英語の初期名、新しい版の警告 |
| 保存領域が使えない（unavailable） | `ja-JP` | 日本語の表示、日本語の初期名、保存できない警告 |

## 2. 言語の切り替えを待ちなしで行う（NFR3.11）

- `Localization` が表示の言語を持ち、`setLanguage` で同期に変える。
- CalendarScreen は `language` を状態に写す。`setLanguage` のあと `setState` で描き直す。
- 文言は `messages.ts` の対の表から引くだけ。読み込みや待ち（Promise）はない。
- `document.documentElement.lang` と `document.title` は、`useEffect` で `language` に合わせる。
- 保存（`storage.save('language', …)`）は同期で、描き直しを待たない。

## 3. 幅 320px でのはみ出し（NFR2.4）

- **見出し**：`display: flex; flex-wrap: wrap; gap` にする。英語のサービス名が長くても、言語の切り替えが次の行に回る。
- **カード**：幅 100%、文字は折り返す（`overflow-wrap: anywhere`）。閉じるボタンは 44×44px で、本文の右に置く。
- **言語の切り替え**：`select` は `min-height: 44px`。
- **最初の状態に戻すボタン**：文字ボタンで `min-height: 44px`。印刷の領域の下に置く。

## 4. 読み上げ（NFR4.10・NFR4.11）

- **カードの役割**：案内は `role="status"`、警告は `role="alert"`。カードが出ても、フォーカスは動かさない（`focus()` を呼ばない）。
- **閉じるボタン**：`aria-label` を「お知らせを閉じる」／「Close notice」にする。部品のテストで、名前で探せることと、カードが出たときに `document.activeElement` が変わらないことを確かめる。
- **出し直し**：カードは一覧の中に置いておき、同じ要素の表示を切り替える。作り直さないので、二重に読まれない（BR3.4）。非表示から表示に切り替えた `role="alert"` が読み上げられるかは読み上げソフトで差がある。自動のテストで確かめるのは DOM の状態（要素が見え、role と文言が正しい）までで、実際の読み上げは確かめない範囲とする。
- **保存の失敗**：U3 からは、短い失敗の知らせ（`save-failed`）を出さず、カードだけにする（BR3.4）。成功の「保存しました」は U1 のまま（`role="status"`）。
- **言語の切り替え**：`select` に、目には見えないラベル（`label`）を結び付ける。選択肢には `lang` 属性を付ける。
- **色**：design-system-mapping のお知らせの色を使う（案内 11.52:1、警告 10.60:1）。U1 の色のテストに、この組み合わせを足す。

## 5. ページの大きさ（NFR3.12）

- 新しい依存部品はない。
- 足すのは、小さな React の部品4つ（LanguageSwitch・NoticeList・NoticeCard・ResetButton）と文言だけ。
- CI の大きさの確かめ（`npm run size`、上限 200KB）をそのまま使う。

## 6. 確かめ方の作り

| 条件 | 作り |
|---|---|
| NFR1.5 | `detectLanguage` の単体テスト。渡す値：空、`ja`、`ja-JP`、`JA`、`en-US`、`fr` が先頭で `ja` が2番目。<br>通しのテストは、`playwright.config.ts` の既定を `locale: 'ja-JP'` にし、英語が要る流れだけ `test.use({ locale: 'en-US' })` で上書きする（infrastructure-design の cicd-pipeline.md） |
| NFR2.4 | 通しのテストで幅を 320px にし、4種類のカードをすべて出した状態ではみ出さないことを確かめる。実際の流れで同時に出るのは最大で警告2枚＋案内なので、4枚の確かめには、ページの読み込み前に `localStorage` の書き込みだけを例外にし、版 2 の保存内容で開いて案内も出る状態を作る（新しい版＋保存できない＋案内の3枚）。加えて、読み込めなかった警告と保存できない警告と案内の3枚も確かめる。合わせて4種類すべての幅を測る。<br>画面の部品のテストで、4種類のカードそれぞれを確かめる。<br>部品の高さは `boundingBox` で 44px 以上 |
| NFR3.11 | 画面の部品のテストで、選んだ直後（時計を進めずに）見出しの文言が変わっていることを確かめる。<br>通しのテストで、1秒以内に変わることを確かめる |
| NFR3.12 | CI の `npm run size` |
| NFR4.10・NFR4.11 | 画面の部品のテストで、役割・名前・`lang` を確かめる。<br>色の組み合わせは U1 の色のテスト |

## Assumptions & Open Questions

- [assumption] 開いたときに起きるのは、保存できない（unavailable）・読み込めなかった（unreadable）・新しい版（newer）のどれか1つだけ。途中で書き込みに失敗すると、読み込めなかった警告に保存できない警告が加わることはある（最大で警告2枚＋案内）。
