# テストの動かし方（unit-test-instructions） — U4 印刷の仕上げ（u4-print-finish）

参照：計画 `code-generation-plan.md`、進め方 team.md（Testing Posture）、U2 の `construction/u2-type-customization/code-generation/unit-test-instructions.md`。

## テストの道具と設定

U1・U2 と同じです。新しい道具は入れません。

| 種類 | 道具 | 設定ファイル |
|---|---|---|
| 単体・画面の部品のテスト | Vitest（環境は jsdom）、React Testing Library、`@testing-library/jest-dom`、`@testing-library/user-event` | `vitest.config.ts` |
| カバレッジ | `@vitest/coverage-v8`（対象は `src/domain/`・`src/storage/`・`src/i18n/`、行 80% を下限に設定） | `vitest.config.ts` |
| 通しのテスト | Playwright（Chromium・WebKit）。`dist` を `scripts/serve-dist.mjs` で配る | `playwright.config.ts` |

準備（最初に1回）：

```bash
npm ci
npx playwright install chromium webkit
```

## この作業単位のテストの動かし方

どのコマンドも、U4 で足す・変えるテストのファイルだけを名指しします。

0. 道具が動くことの確認（Step 2、最初の Red の前）：

```bash
npx vitest run src/ui/PrintSheet.test.tsx
```

1. 単体と画面の部品のテスト（U4 のファイル全部）：

```bash
npx vitest run src/domain/printTitle.test.ts src/domain/model/types.test.ts src/domain/PrintSheetModel.test.ts src/i18n/messages.test.ts src/ui/TitleInput.test.tsx src/ui/PrintPanel.test.tsx src/ui/MobilePrintHint.test.tsx src/ui/PrintSheet.test.tsx src/ui/CalendarScreen.test.tsx
```

2. 1つの層だけを動かす（TDD の途中で使う）：

```bash
npx vitest run src/domain/printTitle.test.ts src/domain/model/types.test.ts
npx vitest run src/ui/CalendarScreen.test.tsx
npx vitest run src/domain/PrintSheetModel.test.ts src/i18n/messages.test.ts
npx vitest run src/ui/TitleInput.test.tsx src/ui/PrintPanel.test.tsx src/ui/MobilePrintHint.test.tsx src/ui/PrintSheet.test.tsx src/ui/CalendarScreen.test.tsx
```

3. カバレッジ（下限の判定を含む。ほかの手順と分けて、これだけで動かす）：

```bash
npx vitest run --coverage src/domain src/storage src/i18n
```

4. 通しのテスト（先にビルドする。ビルドとテストは別のコマンド）：

```bash
npm run build
```

```bash
npx playwright test e2e/u4-print-finish.spec.ts
```

## 期待するカバレッジ

- 決まりの層と保存の層（`src/domain/`・`src/storage/`・`src/i18n/`）で、行カバレッジ 80% 以上（team.md・mvp の下限）。`vitest.config.ts` の `thresholds.lines: 80` のままで、下げません。
- U4 の `src/domain/printTitle.ts`・`src/domain/PrintSheetModel.ts` が、カバレッジの報告に出ていることを確かめます。
- この下限はプロジェクト全体のものです。最終的には、Build and Test が組み上がったプロジェクトのテスト全部で確かめます。上の3のコマンドが下限の判定だけで失敗し、選んだテストがすべて通っているときは、そのことをこの作業単位の結果に書きます（テストの失敗ではありません）。
- 画面の部品（`src/ui/`）はテストを書きますが、数値の条件にはしません。

## テストの数の目安（Standard、U4 で足す分）

| 部品 | 件数の目安 |
|---|---|
| printTitle（normalizeTitle・checkTitle） | 10〜12（境界・異常を含む） |
| types（足す分） | 1〜2 |
| PrintSheetModel | 7〜9 |
| 文言の表（足す分） | 2〜3 |
| TitleInput | 5〜7 |
| PrintPanel | 8〜10 |
| MobilePrintHint | 2 |
| PrintSheet（足す分） | 2〜3 |
| CalendarScreen（足す分：起動の流れ・保存・印刷・失敗・記録） | 8〜10 |
| 通しのテスト | 5本 × 2ブラウザ |

## 差し替えと偽物の使い方

- **保存領域**：U1 と同じく、`createMemoryStore()` と `createFailingStore({ read?, write? })`（`src/storage/__fixtures__/stores.ts`）を使います。本物の localStorage には頼りません。
- **時計**：`vi.useFakeTimers()` と `vi.advanceTimersByTime(400 / 500 / 1000)` を使います。テストのあとで `vi.useRealTimers()` に戻します。
- **印刷**：`createPrintSheet` に偽の関数を渡します。その関数の中で、見出し（`print-title`）の `textContent` を読んで覚えます。画面の部品のテストでは `window.print` を呼ばせません。
- **日本語の変換**：`compositionstart`・`compositionend` の出来事を `fireEvent` で起こします。Chrome の順番（`input` のあとに `compositionend`）も作ります。
- **記録**：`console.warn`・`console.error` を `vi.spyOn` で受けます。目印のタイトル（`秘密のタイトルXYZ` を含む文字）が出ないことを確かめます。
- **通しのテスト**：
  - 印刷：`page.addInitScript(() => { window.print = () => {} })` で印刷画面を止めます。
  - 通信：`page.on('request')` で記録します。
  - CSP の違反：`securitypolicyviolation` で数えます。
  - `dialog`：`page.on('dialog')` で数えます。

## テストのデータ

- 30文字のタイトル、31文字のタイトル、前後に空白のある値、改行を含む値、家族の絵文字30個は、テストの中で作ります。
- UTF-16 でちょうど1000・1001の値も、テストの中で作ります。
- 1MB の文字列（`'あ'.repeat(1_000_000)`）は、時間では測りません。結果の記号だけを見ます。
- 保存データの例は、U1 の `src/storage/__fixtures__/savedSettings.ts` の関数に、タイトルを渡して作ります。
- 上限のデータ（20種類、ある曜日に5種類、長い名前）は、U2 の通しのテストと同じ作り方で、保存領域に入れてから開きます。
- 通しのテストは毎回、空の保存領域から始めます。
