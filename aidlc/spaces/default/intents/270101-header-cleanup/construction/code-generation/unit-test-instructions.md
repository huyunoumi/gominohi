# 部品のテストの手順：GOM-4 見出しの整理

## テストの道具と設定

- 部品のテスト：Vitest（jsdom）と React Testing Library。設定は今ある `vitest.config.ts` をそのまま使います。新しい設定は足しません。
- 通しのテスト：Playwright（Chromium・WebKit）。設定は今ある `playwright.config.ts` を使います。

## この変更のテストを動かすコマンド

部品のテスト（テスト駆動の各サイクルの前から動かせます。Step 2 で一度通ることを確かめます）：

```bash
npx vitest run src/i18n/messages.test.ts src/ui/TitleInput.test.tsx src/ui/PrintPanel.test.tsx src/ui/WeekdayCalendar.test.tsx src/ui/CalendarScreen.test.tsx src/ui/PrintSheet.test.tsx
```

通しのテスト（新しく足すもの）：

```bash
npx playwright test e2e/u6-header-cleanup.spec.ts
```

## カバレッジの目標

- プロジェクト全体の下限は、処理の行カバレッジ 80% です（`vitest.config.ts` のしきい値）。これは Build and Test で、全部のテストを動かして確かめます。上の絞ったコマンドでは判断しません。しきい値は変えません。
- 画面の部品は、この下限の対象外です。要件ごとに1本以上のテストを置きます。

## 偽物（モック）の使い方

- 保存領域は、今ある `createMemoryStore`（`src/storage/__fixtures__`）を使います。
- 画面全体は、`src/ui/__fixtures__/screen.tsx` の `renderScreen` と `calendarRegion` を使います。カレンダーの領域は `aria-label` で名前を残すので、今の探し方がそのまま使えます。
- `TitleInput` を単独で描くテストでは、ハーネスの中に `<h2 id>` を置き、その `id` を `labelledBy` に渡します。

## テストのデータ

- 初期の5種類（`defaultTypesForTest()`）と、今ある保存データの部品（`validSaved()` など）を使います。新しいデータは作りません。
- 通しのテストでは、今ある `openWith` のような準備の関数か、まっさらなブラウザの状態を使います。利用者の実際の情報は使いません。
