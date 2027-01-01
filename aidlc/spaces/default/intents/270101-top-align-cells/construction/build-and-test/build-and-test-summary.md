# ビルドとテストのまとめ（GOM-2）

## 全体の状態

- ビルド：成功（`npm run build` 終了コード 0）
- 前もって必要なもの：Node.js（`.nvmrc`）、`npm ci`、通しのテストには Playwright の Chromium・WebKit
- テストの進め方：Minimal（express）。追加のテストの手順書（結合・性能・安全性）は作っていません。単体・画面部品のテストは Code Generation の `unit-test-instructions.md` に、通しのテストは既存の `npm run test:e2e` に含まれます。

## テストの種類

| 種類 | どこで動くか | 件数 |
| --- | --- | --- |
| 単体・画面部品のテスト（Vitest＋React Testing Library） | Node＋jsdom | 535件 |
| 通しのテスト（Playwright） | 実ブラウザ（Chromium・WebKit） | 55件成功、1件スキップ |

## カバレッジの目安

- 処理の行カバレッジ 80% 以上（team.md、`vitest.config.ts`）。実際は 99.24%。
- 画面部品は数値の条件にしません（team.md）。

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| TC-strategy-minimal | `code-generation-plan.md` ## Testing Contract（strategy_volume） | 要件ごとに1つ以上の確かめ、部品ごとに正常系1つ以上 | FR1.1〜NFR5 の11件すべてにテストがある | `cross-unit-traceability.md`、`src/ui/TypeBadge.test.tsx`・`src/ui/PrintSheet.test.tsx`・`src/ui/WeekdayCalendar.test.tsx`・`e2e/u5-alignment.spec.ts` | build-and-test | Met |
| TC-scope-green | `code-generation-plan.md` ## Testing Contract（scope_floor） | 既存のテストがすべて通る | 単体 535件成功、通し 55件成功・1件スキップ（もとから）、失敗 0 | `test-results.md` | build-and-test | Met |
| TC-tdd | `code-generation-plan.md` ## Testing Contract（methodology: tdd） | 各層で先に失敗するテストを書く | 各層の Red を記録（画面部品 3件失敗、実ブラウザ 6件失敗、直し：実ブラウザ 4件失敗、印刷の表 3件失敗） | `code-summary.md` | build-and-test | Met |
| team-coverage-80 | `team.md` ## Testing Posture（カバレッジの下限） | 処理の行カバレッジ 80% 以上 | 99.24%（395/398） | `npm run test:coverage` 終了コード 0 | build-and-test | Met |
| team-e2e | `team.md` ## Testing Posture（通しのテスト） | 主な流れを実ブラウザで通す | 55件成功（Chromium・WebKit） | `npm run test:e2e` 終了コード 0 | build-and-test | Met |
| team-checks | `team.md` ## Code Style・## Testing Posture | 整形・静的チェック・型チェック・テスト・ビルドが通る | すべて終了コード 0 | `test-results.md` | build-and-test | Met |
| team-ci-before-merge | `team.md` ## Testing Posture（CI で実行） | プルリクエストごとに CI で実行 | — | この計画は CI Pipeline を動かさない（3.7 ci-pipeline は SKIP）。既存の `.github/workflows/ci.yml` がプルリクエストで動く | ci-pipeline | N/A（the plan runs no CI Pipeline） |
| bundle-200kb | `scripts/check-bundle-size.mjs`（既存の上限） | gzip 合計 200KB 以下 | 88.65 KB | `npm run size` 終了コード 0 | build-and-test | Met |
| FR1.1 | `requirements.md` FR1.1 | 各列の最初のゴミの上端がそろう（差 1px 以内、幅 768px 以上） | 差 1px 以内 | `e2e/u5-alignment.spec.ts`（実ブラウザ Chromium・WebKit） | build-and-test | Met |
| FR2.1 | `requirements.md` FR2.1 | 印のあり・なしでバッジの高さが同じ（差 1px 以内） | 差 1px 以内 | `e2e/u5-alignment.spec.ts`（実ブラウザ） | build-and-test | Met |
| FR2.2 | `requirements.md` FR2.2 | 印が名前の下にあり、印のないゴミにも同じ空き | 印の上端が名前の下端より下。空きの要素あり | `e2e/u5-alignment.spec.ts`（実ブラウザ）、`src/ui/TypeBadge.test.tsx`（jsdom） | build-and-test | Met |
| FR2.3（変更） | `code-generation-plan.md` 直しの依頼（本人の依頼、2027-01-01） | 各曜日の n 番目のゴミが曜日をまたいで同じ行（差 1px 以内） | 画面・印刷とも差 1px 以内 | `e2e/u5-alignment.spec.ts`（実ブラウザ）、`src/ui/PrintSheet.test.tsx`（jsdom） | build-and-test | Met |
| FR3.1 | `requirements.md` FR3.1 | 印刷でも印が名前の下、高さが同じ | 差 1px 以内 | `e2e/u5-alignment.spec.ts`（実ブラウザの印刷表示） | build-and-test | Met |
| FR3.2 | `requirements.md` FR3.2 | 印刷が A4 横1ページに収まる | 1ページ | `e2e/u1-walking-skeleton.spec.ts`・`e2e/u4-print-finish.spec.ts`（実ブラウザ） | build-and-test | Met |
| NFR1 | `requirements.md` NFR1 | 幅 768px 未満の見た目、44px 以上、はみ出しなしを保つ | 既存の確かめがそのまま通る | `e2e/u1-walking-skeleton.spec.ts`・`e2e/u3-language-and-safety.spec.ts`（実ブラウザ） | build-and-test | Met |
| NFR2 | `requirements.md` NFR2 | 空きは読み上げない。週の情報は読み上げる | 空きは `aria-hidden`、`aria-label` は今のまま | `src/ui/TypeBadge.test.tsx`（jsdom） | build-and-test | Met |
| NFR3 | `requirements.md` NFR3 | 保存の形を変えない | 保存の部品に変更なし。既存の保存のテストが通る | `git diff`（`src/storage/` 変更なし）、`npm run test:unit` | build-and-test | Met |
| NFR4 | `requirements.md` NFR4 | すべての自動チェックが通る | すべて終了コード 0 | `test-results.md` | build-and-test | Met |
| NFR5 | `requirements.md` NFR5 | クラスだけで直す。直接の `style` なし | `app.css` のクラスだけで変更 | `git diff`、CSP（`style-src 'self'`）の下で通しのテストが通る | build-and-test | Met |

## 準備の状態

- ビルドの準備：できている
- テストの準備：できている（すべて通過）
- 公開の準備：できている。コミット・プルリクエスト（`feature/top-align-cells` → `develop`）は、本人に頼まれたときに作ります。

## 残っていること・制限

- 長い週の印が狭い幅で2行に折り返すと、印のないゴミの空き（1行分）と高さが合いません。ただし、曜日をまたいだ行のそろいは保たれます。今回は対象外です。
- 幅 768px 以上の行のそろいは CSS の `subgrid` を使います。古いブラウザ（Chrome 117 未満、Safari 16 未満）では行がそろいませんが、表示は崩れません。
- 行の数（ゴミ5行）は CSS に 5 と書いてあり、`PER_WEEKDAY_MAX` との食い違いはテストで見つけます。
