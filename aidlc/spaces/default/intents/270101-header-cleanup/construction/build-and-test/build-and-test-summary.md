# ビルドとテストのまとめ（GOM-4）

## 全体の状態

- ビルド：成功（`npm run build` 終了コード 0）
- 前もって必要なもの：Node.js（`.nvmrc`）、`npm ci`、通しのテストには Playwright の Chromium・WebKit
- テストの進め方：Minimal（express）。追加のテストの手順書（結合・性能・安全性）は作っていません。単体・画面部品のテストは Code Generation の `unit-test-instructions.md` に、通しのテストは既存の `npm run test:e2e`（新しい `e2e/u6-header-cleanup.spec.ts` を含む）にあります。

## テストの種類

| 種類 | どこで動くか | 件数 |
| --- | --- | --- |
| 単体・画面部品のテスト（Vitest＋React Testing Library） | Node＋jsdom | 544件 |
| 通しのテスト（Playwright） | 実ブラウザ（Chromium・WebKit） | 61件成功、1件スキップ |

## カバレッジの目安

- 処理の行カバレッジ 80% 以上（team.md、`vitest.config.ts`）。実際は 99.24%。
- 画面部品は数値の条件にしません（team.md）。

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| TC-strategy-minimal | `code-generation-plan.md` ## Testing Contract（strategy_volume） | 要件ごとに1つ以上の確かめ、部品ごとに正常系1つ以上 | FR1.1〜NFR4 の11件すべてにテストがある | `cross-unit-traceability.md` | build-and-test | Met |
| TC-scope-green | `code-generation-plan.md` ## Testing Contract（scope_floor） | 既存のテストがすべて通る | 単体 544件成功、通し 61件成功・1件スキップ（もとから）、失敗 0 | `test-results.md` | build-and-test | Met |
| TC-tdd | `code-generation-plan.md` ## Testing Contract（methodology: tdd） | 各層で先に失敗するテストを書く | 文言 2件、タイトル欄 8件、曜日カレンダー 4件、画面全体 5件、通し 6件の失敗を記録。印刷のカードは先の手順で通っていたと記録 | `code-summary.md` | build-and-test | Met |
| team-coverage-80 | `team.md` ## Testing Posture（カバレッジの下限） | 処理の行カバレッジ 80% 以上 | 99.24%（395/398） | `npm run test:coverage` 終了コード 0 | build-and-test | Met |
| team-e2e | `team.md` ## Testing Posture（通しのテスト） | 主な流れを実ブラウザで通す | 61件成功（Chromium・WebKit） | `npm run test:e2e` 終了コード 0 | build-and-test | Met |
| team-checks | `team.md` ## Code Style・## Testing Posture | 整形・静的チェック・型チェック・テスト・ビルドが通る | すべて終了コード 0 | `test-results.md` | build-and-test | Met |
| team-ci-before-merge | `team.md` ## Testing Posture（CI で実行） | プルリクエストごとに CI で実行 | — | この計画は CI Pipeline を動かさない（ci-pipeline は SKIP）。既存の `.github/workflows/ci.yml` がプルリクエストで動く | ci-pipeline | N/A（the plan runs no CI Pipeline） |
| bundle-200kb | `scripts/check-bundle-size.mjs`（既存の上限） | gzip 合計 200KB 以下 | 88.61 KB | `npm run size` 終了コード 0 | build-and-test | Met |
| FR1.1 | `requirements.md` FR1.1 | 「曜日カレンダー」の見出しも文字も画面に出ない（日本語・英語） | 見出しの要素なし、文字なし | `src/ui/WeekdayCalendar.test.tsx`（jsdom）、`e2e/u6-header-cleanup.spec.ts`（実ブラウザ） | build-and-test | Met |
| FR1.2 | `requirements.md` FR1.2 | カレンダーの中身と動きは今のまま | 既存の部品・通しのテスト（u1〜u5）が通る | `npm run test:unit`、`npm run test:e2e` | build-and-test | Met |
| FR2.1 | `requirements.md` FR2.1 | 印刷のカードの見出しが「タイトル（任意・30文字まで）」／"Title (optional, up to 30 characters)" | そのとおり | `src/i18n/messages.test.ts`、`src/ui/PrintPanel.test.tsx`（jsdom）、`e2e/u6-header-cleanup.spec.ts` | build-and-test | Met |
| FR2.2 | `requirements.md` FR2.2 | 印刷のカードの中身と印刷した紙は変わらない | 既存の印刷のテストが通る。`PrintSheet.tsx` は変更なし | `src/ui/PrintSheet.test.tsx`、`e2e/u4-print-finish.spec.ts` | build-and-test | Met |
| FR3.1 | `requirements.md` FR3.1 | タイトル欄のラベルを出さない。カードの中で文字は1回だけ | `label` 要素なし、1回だけ | `src/ui/TitleInput.test.tsx`・`src/ui/PrintPanel.test.tsx`（jsdom）、`e2e/u6-header-cleanup.spec.ts` | build-and-test | Met |
| FR3.2 | `requirements.md` FR3.2 | 欄の読み上げ名が見出しから付く | `aria-labelledby="print-heading"`、名前で見つかる（日本語・英語） | `src/ui/PrintPanel.test.tsx`（jsdom）、`e2e/u6-header-cleanup.spec.ts` | build-and-test | Met |
| FR3.3 | `requirements.md` FR3.3 | 30文字の上限、文字数、変換中、保存は変わらない | 既存の確かめが通る。再読み込み後も値が残る | `src/ui/TitleInput.test.tsx`、`e2e/u6-header-cleanup.spec.ts` | build-and-test | Met |
| NFR1 | `requirements.md` NFR1 | 領域と入力欄に名前がある | カレンダーは `aria-label`、印刷は見出し、欄は `aria-labelledby` | `src/ui/WeekdayCalendar.test.tsx`・`src/ui/CalendarScreen.test.tsx`（jsdom） | build-and-test | Met |
| NFR2 | `requirements.md` NFR2 | 見出しの段がとばない | h1 → h2（曜日・印刷）でとばない | `src/ui/CalendarScreen.test.tsx`（jsdom） | build-and-test | Met |
| NFR3 | `requirements.md` NFR3 | すべての自動チェックが通る | すべて終了コード 0 | `test-results.md` | build-and-test | Met |
| NFR4 | `requirements.md` NFR4 | カードの上の余白がつまりすぎ・空きすぎでない（375px・1280px） | 撮影で確かめた。375px では一番上の区切り線が見えるが、本人が今の形でよいとした | `test-results/u6-header-cleanup-*.png`（git の対象外） | build-and-test | Met |

## 準備の状態

- ビルドの準備：できている
- テストの準備：できている（すべて通過）
- 公開の準備：できている。コミット・プルリクエスト（`feature/header-cleanup` → `develop`）は、本人に頼まれたときに作ります。

## 残っていること・制限

- 実機のスマートフォンでの確認は省きました（本人の判断）。プルリクエストを作れば、Vercel のプレビューで確かめられます。
- 幅 375px では、カレンダーのカードの一番上に最初の曜日の上の区切り線が見えます（本人が今の形でよいとした）。
