# テストの動かし方（GOM-2：曜日カレンダーのゴミの表示をそろえる）

## この作業の範囲だけを動かす

画面部品のテスト（Vitest＋jsdom）：

```
npx vitest run src/ui/TypeBadge.test.tsx src/ui/WeekdayCalendar.test.tsx src/ui/PrintSheet.test.tsx
```

実ブラウザでの位置と高さの確かめ（Playwright、Chromium・WebKit）。新しいファイルは Step 6 で作ります：

```
npx playwright test e2e/u5-alignment.spec.ts
```

今の見た目を守る確かめ（Step 9）：

```
npx playwright test e2e/u1-walking-skeleton.spec.ts e2e/u3-language-and-safety.spec.ts e2e/u4-print-finish.spec.ts
```

直しの依頼（行をそろえる、Step 12〜14）も、上の `npx vitest run ...` と `npx playwright test e2e/u5-alignment.spec.ts` で確かめます。印刷の表の行は `src/ui/PrintSheet.test.tsx` で確かめます。

## 前もって必要なもの

- `npm ci` を済ませておく。
- 通しのテストを初めて動かすときは `npx playwright install chromium webkit`。
- 通しのテストは `playwright.config.ts` の設定で、本番用ビルドを作って手元で開きます。手で別の準備をする必要はありません。

## 期待すること

- 位置や高さは jsdom では測れないので、実ブラウザのテストで確かめます。画面部品のテストでは、要素の並びの順・空きの要素・読み上げだけを確かめます。
- 行カバレッジ 80% 以上（`vitest.config.ts`）と大きさ 200KB の上限は変えません。
- テストは、今の作りで一度失敗することを確かめてから（Red）直します。
