# 部品の分け方と影響の範囲（logical-components） — U3 言語と設定の守り（u3-language-and-safety）

参照：
- U1・U2・U4 の部品の分け方（各作業単位の `nfr-design/logical-components.md`。層と依存の向きは U3 でもそのまま使う）
- U3 の設計 `construction/u3-language-and-safety/functional-design/frontend-components.md`
- 作り `performance-design.md`・`security-design.md`（この文書と同じ場所）
- 条件 `construction/u3-language-and-safety/nfr-requirements/tech-stack-decisions.md`

## 層ごとに U3 で足すもの

| 層 | 足す・変える部品 | 中身 | テスト |
|---|---|---|---|
| 決まり | 変更なし（`GarbageCatalog.resetToDefaults` は U1、`PrintSheetModel.clearTitle` は U4 にある） | — | U1・U4 のテストのまま |
| 文言 | 新しく作る：`detectLanguage.ts`<br>変える：`Localization.ts`（表示の言語を状態にし、`setLanguage` で変える。`loadSection` が不正なら区分を null にする）<br>変える：`messages.ts`（言語の切り替え・カード・最初の状態に戻すの文言を、日本語と英語で足す） | 言語の判定・切り替え・文言 | 単体テスト。行カバレッジ80%の対象 |
| 保存 | `SettingsStorage.ts`（`protected` を足す） | 守りの状態 | 単体テスト。行カバレッジ80%の対象 |
| 画面 | 新しく作る：LanguageSwitch・NoticeList・NoticeCard・ResetButton、`readBrowserLanguages`（ブラウザの言語を読む小さな関数）<br>変える：CalendarScreen（下の一覧） | 表示と操作 | 画面の部品のテスト（数値の条件なし） |
| スタイル | `src/styles/app.css`：見出しの折り返し、カードの色と幅、閉じるボタン、`select`、戻すボタン、印刷でカードと戻すボタンを隠す | 見た目 | 通しのテスト |
| 通し | `e2e/u3-language-and-safety.spec.ts`（新しく作る。package.json の `test:e2e` に足す） | 英語のブラウザ → 切り替え → 開き直す、壊れた内容の守り、新しい版、保存できない環境、最初の状態に戻す | 通しのテスト（Chromium・WebKit） |

CalendarScreen で変えること：
- 起動の順（言語を決めてから種類の部品を作る）
- 言語の状態と、`lang`・`document.title` の切り替え
- カードの状態と、保存の結果によるカードの出し直し
- 案内の区分と種類を1回で書く
- 最初の状態に戻すの流れ

依存の向き：
- U1 のまま、「画面 → 決まり・保存・文言」の一方向です。
- `detectLanguage` は `navigator` に触れません。ブラウザの値は画面の層が読んで渡します。

## 壊れたときに影響が及ぶ範囲（U3 で増えるもの）

| 壊れるもの | 影響 | 止め方 |
|---|---|---|
| 保存内容の言語の値が書き換えられた | 種類・タイトル・案内は初期値、言語はブラウザの言語で開き、警告が出る | `Localization.loadSection` が弾く（NFR7.13）。画面は止まらない |
| 保存内容の JSON・区分が壊れた | 初期値で開き、警告が出る。保存内容は残る | 保護中にする。起動から書き込み0回（NFR7.11） |
| 新しい版の保存内容がある | 初期値で開き、警告が出る。保存内容は残る | 読み取り専用にする（NFR7.12） |
| 保存領域が使えない | 初期値で開き、警告が出る。表示と印刷はできる | 例外を受け止める（NFR7.15） |
| ブラウザの言語の値がない・知らない値 | 英語で開く | `detectLanguage` が空や知らない値を `en` にする（NFR1.5） |

## Assumptions & Open Questions

- [assumption] U2 の ConfirmDialog は、確認の文と実行のボタンの文言を受け取れる（削除の確認で使っている形のまま）。
