# テストの結果（test-results） — ゴミの日カレンダー

実行日：2026-12-21。場所：手元の Mac（darwin）。参照：`build-instructions.md`、各作業単位の `unit-test-instructions.md`、`build-and-test-summary.md`（Target Verification Matrix）。

## ビルド

| コマンド | 終了コード | 結果 |
|---|---|---|
| `npm run build` | 0 | 成功（`tsc -b` と `vite build`） |
| `npm run size` | 0 | 合計 88.57 KB（gzip）、上限 200 KB |
| `npm run format:check` | 0 | すべての対象のファイルが Prettier の形 |
| `npm run lint` | 0 | 違反なし |
| `npm run typecheck` | 0 | 型の誤りなし |
| `npm audit --omit=dev --audit-level=high` | 0 | 弱点 0件 |

## 単体・画面の部品のテスト（各作業単位の手順のコマンドを、重ねずに1回ずつ）

4つの作業単位の `unit-test-instructions.md` から、同じものを除いて 31 のコマンドを取り出し、それぞれ1回だけ動かしました。準備のコマンド（`npm ci`・`npx playwright install chromium webkit`）は、すでに入っている環境なので動かしていません。

| # | コマンド（短く） | 出どころ | 終了コード | 結果 |
|---|---|---|---|---|
| 1 | `npx vitest run src/domain src/storage src/i18n src/ui src/diagnostics` | U1 | 0 | 39ファイル・509件 成功 |
| 2 | `npx vitest run src/domain/model` | U1 | 0 | 8ファイル・104件 成功 |
| 3 | `npx vitest run src/storage` | U1 | 0 | 2ファイル・44件 成功 |
| 4 | `npx vitest run src/domain/GarbageCatalog.test.ts src/domain/WeeklyArrangement.test.ts src/i18n` | U1 | 0 | 5ファイル・158件 成功 |
| 5 | `npx vitest run src/ui` | U1 | 0 | 20ファイル・172件 成功 |
| 6 | `npx vitest run --coverage src/domain src/storage src/i18n` | U1〜U4 | 0 | 18ファイル・334件 成功、行 99.25% |
| 7 | `npm run build` | U1〜U4 | 0 | 成功 |
| 8 | `npx playwright test e2e/u1-walking-skeleton.spec.ts` | U1 | 0 | 9件成功・1件スキップ |
| 9 | `npx vitest run src/domain/model/types.test.ts` | U2 | 0 | 1ファイル・10件 成功 |
| 10 | U2 の全ファイルを名指し（22ファイル） | U2 | 0 | 22ファイル・383件 成功 |
| 11 | U2 のデータの形の層（5ファイル） | U2 | 0 | 5ファイル・38件 成功 |
| 12 | `parseGarbageTypes.test.ts`・`SettingsStorage.test.ts` | U2 | 0 | 2ファイル・85件 成功 |
| 13 | U2 の決まりの層（4ファイル） | U2 | 0 | 4ファイル・139件 成功 |
| 14 | U2 の画面の部品（10ファイル） | U2 | 0 | 10ファイル・116件 成功 |
| 15 | `npx vitest run src/lint/iconImportRules.test.ts` | U2 | 0 | 1ファイル・5件 成功 |
| 16 | `npx playwright test e2e/u2-type-customization.spec.ts` | U2 | 0 | 10件成功 |
| 17 | `npx vitest run` | U3 | 0 | 40ファイル・514件 成功 |
| 18 | U3 の全ファイルを名指し（8ファイル） | U3 | 0 | 8ファイル・221件 成功 |
| 19 | `npx vitest run src/i18n/detectLanguage.test.ts` | U3 | 0 | 1ファイル・9件 成功 |
| 20 | `npx vitest run src/storage/SettingsStorage.test.ts` | U3 | 0 | 1ファイル・42件 成功 |
| 21 | `Localization.test.ts`・`messages.test.ts` | U3 | 0 | 2ファイル・106件 成功 |
| 22 | U3 の画面の部品（4ファイル） | U3 | 0 | 4ファイル・64件 成功 |
| 23 | `npx playwright test e2e/u3-language-and-safety.spec.ts` | U3 | 0 | 14件成功 |
| 24 | `npm run test:e2e` | U3 | 0 | 43件成功・1件スキップ |
| 25 | `npx vitest run src/ui/PrintSheet.test.tsx` | U4 | 0 | 1ファイル・7件 成功 |
| 26 | U4 の全ファイルを名指し（9ファイル） | U4 | 0 | 9ファイル・195件 成功 |
| 27 | `printTitle.test.ts`・`types.test.ts` | U4 | 0 | 2ファイル・22件 成功 |
| 28 | `npx vitest run src/ui/CalendarScreen.test.tsx` | U4 | 0 | 1ファイル・48件 成功 |
| 29 | `PrintSheetModel.test.ts`・`messages.test.ts` | U4 | 0 | 2ファイル・98件 成功 |
| 30 | U4 の画面の部品（5ファイル） | U4 | 0 | 5ファイル・75件 成功 |
| 31 | `npx playwright test e2e/u4-print-finish.spec.ts` | U4 | 0 | 10件成功 |

上の件数は、コマンドごとの数です。同じテストがいくつものコマンドに入っているので、足し合わせません。プロジェクト全体の数は #17（40ファイル・514件）です。

## カバレッジ（プロジェクト全体、下限の確かめ）

- コマンド：`npx vitest run --coverage src/domain src/storage src/i18n`（`npm run test:coverage` と同じ）。終了コード 0。
- 対象：`src/domain`・`src/storage`・`src/i18n`。
- 結果：文 98.77%・分岐 94.88%・関数 100%・**行 99.25%**。下限は行 80%（`vitest.config.ts` の `thresholds.lines: 80`、変えていない）。
- U3 の `src/i18n/detectLanguage.ts` は行 100%。

## 通しのテスト（実ブラウザ）

- コマンド：`npm run test:e2e`（`playwright test`、`e2e/` のすべて）。終了コード 0。
- ブラウザ：Chromium と WebKit（Playwright が動かす本物の描画の仕組み）。既定の言語は `ja-JP` で、U3 の英語の流れだけ `en-US`。
- 結果：43件成功、1件スキップ、失敗0件。
  - スキップは、U1 の「PDF が1ページ」の確かめです。`page.pdf` は Chromium でしか動かないため、WebKit では飛ばします。WebKit 側では、U4 の流れ2で一覧表の高さが 190mm 以内であることを測っています。
- 作業単位ごとの内訳：
  - U1：9件成功・1件スキップ。
  - U2・U4：それぞれ 10件成功。
  - U3：14件成功（7本の流れを2つのブラウザで）。

## 開く速さ（NFR3.1・NFR3.2・AC1.1.5）

- コマンド：`node aidlc/spaces/default/intents/261108-garbage-calendar/construction/build-and-test/measure-load.mjs`。終了コード 0。
- 条件：
  - Chromium で、モバイルの画面（412×823）。
  - 回線は往復 150ms・下り 1.6Mbps・上り 0.75Mbps。CPU は 4倍遅く。
  - 手元の配信は圧縮しないので、Vercel（圧縮あり）より遅めに出ます。
- 測ったもの：ページを開き始めてから、印刷ボタンが見えて押せるまでの時間を5回。
- 結果：
  - 初めて開く：2037・2018・2020・2003・2001 ms（中央値 2018 ms、上限 3000 ms）。
  - 2回目以降：261・263・247・249・249 ms（中央値 249 ms、上限 1000 ms）。

## 失敗の詳細

- 失敗したコマンドとテストはありません。
- Unverified の項目が 14 あります（`build-and-test-summary.md` の Target Verification Matrix）。どれも、実機や自動で動かしていないブラウザでの手の確かめ、または公開後・GitHub と Vercel の画面での確かめが要るものです。この段階の手元の環境では確かめられません。
  - 原因はコードではありません。作り直しで直せる案もないため、作り直しには戻していません（Loop-Back は0回）。
  - 本人の判断：Accept failure（2026-12-21）。未確認の14項目を記録したまま、承認に進む。①②は本人が手で、③④は公開のときと CI Pipeline の段階で確かめる。

## Loop-Back Log

（作り直しへの戻しは、まだありません。）
