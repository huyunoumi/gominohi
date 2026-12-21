# つなぎ目のテストの手順（integration-test-instructions） — ゴミの日カレンダー

参照：各作業単位の `unit-test-instructions.md`、`inception/contract-design/contract-summary.md`（C1〜C4 の約束）。

サーバーも外部のサービスもないので、つなぎ目は「ページの中の層どうし」と「ブラウザの保存領域」と「作業単位どうし」です。Test Strategy は Standard なので、大事なつなぎ目だけを確かめます。

## 確かめるつなぎ目

| つなぎ目 | 確かめ方 | 動く場所 | 主なテスト |
|---|---|---|---|
| 画面 ↔ 決まりの層 ↔ 保存の層（起動の流れ：読む → 言語 → 種類 → 他の区分 → 守りの状態） | 画面の部品のテストで、偽物の保存領域を使い、起動の流れの組み合わせを通す | jsdom（Vitest） | `src/ui/CalendarScreen.test.tsx` |
| 保存の層 ↔ ブラウザの保存領域（壊れた内容・新しい版・使えない環境） | 偽物の保存領域と、本物のブラウザの `localStorage` の両方で確かめる | jsdom と、Chromium・WebKit（Playwright） | `src/storage/SettingsStorage.test.ts`、`e2e/u3-language-and-safety.spec.ts` |
| U1 ↔ U2（種類の追加・編集・削除が、曜日カレンダー・一覧表・保存に流れる） | 通しのテスト | Chromium・WebKit | `e2e/u2-type-customization.spec.ts` |
| U1 ↔ U3（言語で初期名・文言・`lang` が変わる。お知らせのカードと保存の結果） | 画面の部品のテストと通しのテスト | jsdom と Chromium・WebKit | `CalendarScreen.test.tsx`、`e2e/u3-language-and-safety.spec.ts` |
| U3 ↔ U4（最初の状態に戻すで、タイトルが空になり、書きかけのタイトルが書き戻されない） | 画面の部品のテストと通しのテスト | jsdom と Chromium・WebKit | `PrintPanel.test.tsx`・`CalendarScreen.test.tsx`、`e2e/u3-language-and-safety.spec.ts` の流れ6 |
| 2つのタブ（あとで保存した内容が読める） | 通しのテストで2つのページを開く | Chromium・WebKit | `e2e/u2-type-customization.spec.ts` |
| 配信の指示（CSP） | 通しのテストは `vercel.json` と同じ CSP を付けて配り、違反を数える | Chromium・WebKit | `e2e/u1-walking-skeleton.spec.ts`・`e2e/u4-print-finish.spec.ts` |

## 動かし方

先にビルドする（通しのテストは `dist/` を配って動かす）。

```bash
npm run build
```

```bash
npx vitest run src/ui/CalendarScreen.test.tsx src/storage/SettingsStorage.test.ts src/ui/PrintPanel.test.tsx
```

```bash
npm run test:e2e
```

`test:e2e` は `e2e/` のすべての spec を、Chromium と WebKit の両方で動かす。

## カバレッジの目安

- 決まり・保存・文言の層（`src/domain`・`src/storage`・`src/i18n`）は、行カバレッジ 80% 以上（`vitest.config.ts` の `thresholds.lines: 80`）。
- 画面の部品は、テストを書くが数値の条件にはしない（team.md）。

## テストのデータ

- 保存データは `src/storage/__fixtures__/savedSettings.ts` の関数で作る。通しのテストでは、`page.addInitScript` で開く前に保存領域に入れる。
- 通しのテストは毎回、空の保存領域から始める（保存内容を入れる流れを除く）。
