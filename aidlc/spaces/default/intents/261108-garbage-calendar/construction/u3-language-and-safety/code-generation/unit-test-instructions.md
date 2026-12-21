# テストの動かし方（unit-test-instructions） — U3 言語と設定の守り（u3-language-and-safety）

参照：計画 `code-generation-plan.md`、進め方 team.md（Testing Posture）、U4 の `construction/u4-print-finish/code-generation/unit-test-instructions.md`。

## テストの道具と設定

U1・U2・U4 と同じです。新しい道具は入れません。

| 種類 | 道具 | 設定ファイル |
|---|---|---|
| 単体・画面の部品のテスト | Vitest（環境は jsdom）、React Testing Library、`@testing-library/jest-dom`、`@testing-library/user-event` | `vitest.config.ts`・`src/test-setup.ts` |
| カバレッジ | `@vitest/coverage-v8`（対象は `src/domain/`・`src/storage/`・`src/i18n/`、行 80% を下限に設定） | `vitest.config.ts` |
| 通しのテスト | Playwright（Chromium・WebKit）。`dist` を `scripts/serve-dist.mjs` で配る。既定の `locale` は `ja-JP` | `playwright.config.ts` |

U3 で設定に足すもの（Step 2）：
- `src/test-setup.ts`：`navigator.languages` を `['ja-JP']`、`navigator.language` を `'ja-JP'` に固定する（jsdom の既定は `en-US`）。
- `playwright.config.ts`：`use` に `locale: 'ja-JP'`。英語の流れだけ spec の中で `test.use({ locale: 'en-US' })`。

準備（最初に1回）：

```bash
npm ci
npx playwright install chromium webkit
```

## この作業単位のテストの動かし方

どのコマンドも、U3 で足す・変えるテストのファイルだけを名指しします（手順0・5 を除く）。

0. 道具が動くことの確認（Step 2、最初の Red の前。言語の固定を足したあと、既存の全テストが通ったまま）：

```bash
npx vitest run
```

1. 単体と画面の部品のテスト（U3 のファイル全部）：

```bash
npx vitest run src/i18n/detectLanguage.test.ts src/storage/SettingsStorage.test.ts src/i18n/Localization.test.ts src/i18n/messages.test.ts src/ui/LanguageSwitch.test.tsx src/ui/NoticeCard.test.tsx src/ui/NoticeList.test.tsx src/ui/CalendarScreen.test.tsx
```

2. 1つの層だけを動かす（TDD の途中で使う）：

```bash
npx vitest run src/i18n/detectLanguage.test.ts
npx vitest run src/storage/SettingsStorage.test.ts
npx vitest run src/i18n/Localization.test.ts src/i18n/messages.test.ts
npx vitest run src/ui/LanguageSwitch.test.tsx src/ui/NoticeCard.test.tsx src/ui/NoticeList.test.tsx src/ui/CalendarScreen.test.tsx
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
npx playwright test e2e/u3-language-and-safety.spec.ts
```

5. 既存の通しのテストが U3 の変更のあとも通ることの確認（`test:e2e` は e2e/ の全体）：

```bash
npm run test:e2e
```

## 期待するカバレッジ

- 決まりの層・保存の層・文言の層（`src/domain/`・`src/storage/`・`src/i18n/`）で、行カバレッジ 80% 以上（team.md・mvp の下限）。`vitest.config.ts` の `thresholds.lines: 80` のままで、下げません。
- U3 の `src/i18n/detectLanguage.ts` が、カバレッジの報告に出ていることを確かめます。
- この下限はプロジェクト全体のものです。最終的には、Build and Test が組み上がったプロジェクトのテスト全部で確かめます。
- 画面の部品（`src/ui/`）はテストを書きますが、数値の条件にはしません。

## テストの数の目安（Standard、U3 で足す分）

| 部品 | 件数の目安 |
|---|---|
| detectLanguage | 7（空・ja・ja-JP・JA・en-US・先頭が fr・jav） |
| SettingsStorage（protected） | 6〜7 |
| Localization（fallback・loadSection・setLanguage） | 7〜9 |
| 文言の表（足す分） | 2〜3 |
| LanguageSwitch | 3〜4 |
| NoticeCard・NoticeList | 5〜7 |
| CalendarScreen（起動の流れ6通り＋操作） | 18〜22 |
| 通しのテスト | 7本 × 2ブラウザ |

## 差し替えと偽物の使い方

- **保存領域**：U1 と同じく、`createMemoryStore()` と `createFailingStore({ read?, write? })`（`src/storage/__fixtures__/stores.ts`）を使います。書き込みの回数は、偽物の保存領域の `setItem` を `vi.spyOn` で数えます。
- **ブラウザの言語**：画面のテストでは、起動の流れにブラウザの言語の一覧を引数で渡します（`['en-US']`・`['ja-JP']`）。`navigator` を書き換えるのは `test-setup.ts` の既定だけです。
- **ページの言語とタイトル**：`document.documentElement.lang`・`document.title` を読みます。テストのあとで元に戻します。
- **確認の小窓**：U2 の ConfirmDialog の `confirm-ok`・`confirm-cancel` と、Escape のキーを使います。
- **記録**：`console.warn`・`console.error` を `vi.spyOn` で受けます。目印の文字（`秘密の種類XYZ`・`秘密のタイトルXYZ`）が出ないことを確かめます。
- **通しのテスト**：
  - 保存内容：`page.addInitScript` で、開く前に保存領域に文字列（壊れた JSON、版 2 の内容）を入れます。
  - 保存できない環境：`page.addInitScript` で `Storage.prototype.getItem`・`setItem` を例外にします。
  - 通信：`page.on('request')` で記録します。
  - 印刷の見た目：`page.emulateMedia({ media: 'print' })`。

## テストのデータ

- 保存データの例は、U1 の `src/storage/__fixtures__/savedSettings.ts` の関数に、言語・種類・案内を渡して作ります。
- 壊れた内容：`'{not json'`、言語が `'fr'`、種類が数値の内容、版が `2` の内容を、テストの中で作ります。
- 通しのテストは毎回、空の保存領域から始めます（保存内容を入れる流れを除く）。
