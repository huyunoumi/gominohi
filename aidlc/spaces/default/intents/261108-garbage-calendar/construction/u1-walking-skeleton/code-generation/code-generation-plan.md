# コードを作る計画（code-generation-plan） — U1 最小版（u1-walking-skeleton）

## Summary

- Builds: 最小版のページ（初期の5種類 → 曜日カレンダー → 曜日の編集と保存 → 再表示 → 印刷用の一覧表）と、自動チェック・公開の設定
- Touches: リポジトリの直下に `package.json`・設定ファイル・`src/`・`e2e/`・`scripts/`・`.github/`・`vercel.json`・`docs/` を新しく作る。既存のファイルでは `.gitignore` に1区切り足すだけ
- Tests: 単体と画面の部品のテスト 約70件（Vitest・React Testing Library）、通しのテスト 3件 × 2ブラウザ（Playwright）

参照：U1 の設計 `construction/u1-walking-skeleton/functional-design/`（entities.md・rules.md・functional-spec.md・frontend-components.md）、`nfr-requirements/`、`nfr-design/`、`infrastructure-design/`、約束 `inception/contract-design/contract-summary.md`（C1〜C3）、作業単位 `inception/units-generation/unit-of-work.md`・`unit-of-work-story-map.md`、要件 `inception/requirements-analysis/requirements.md`。

## Testing Contract

```json
{
  "version": 1,
  "methodology": "tdd",
  "source": "team",
  "ordering": "テストできる層（例：収集ルールの判定ロジック、ブラウザ保存の読み書き、画面部品）ごとに、まず失敗するテストを書き、次にそのテストが通るまで実装し、通ったら整理（リファクタリング）してから次に進みます。",
  "scope": "mvp",
  "test_strategy": "standard",
  "project_type": "greenfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra`, `classic` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "- **Methodology**: tdd\n- **Methodology evidence**: 聞き取りの Q4 で本人が B（先にテストを書き、それを通すように作る：TDD）を選びました。`org.md` の既定（test-after）より厳しい進め方として確定します。\n- **Ordering**: テストできる層（例：収集ルールの判定ロジック、ブラウザ保存の読み書き、画面部品）ごとに、まず失敗するテストを書き、次にそのテストが通るまで実装し、通ったら整理（リファクタリング）してから次に進みます。\n- カバレッジの下限：処理（収集ルールの判定、ブラウザ保存の読み書きなど）について行カバレッジ 80% 以上とし、`main` への取り込み前に CI で確かめます。画面の部品はこの下限の対象外です（テストは書くが、数値の条件にはしない）。（Q5）\n- ブラウザを自動で動かす通しのテスト（例：Playwright）を初版から入れます。対象は主な流れ1〜2本（設定 → 保存 → 印刷用の一覧）です。（Q6）\n- 自動チェック（整形・静的チェック・厳しめの型チェック・テスト・ビルド）はプルリクエストごとに CI で実行し、1つでも失敗したら取り込めません。（Q2・Q11）\n- 重点：曜日 × 毎週／第1〜第5週のルール判定と、ブラウザ保存（壊れたデータや古い形式のデータの読み込みを含む）は、正常系に加えて異常系・境界のテストを必ず書きます。\n- テストの道具（単体テスト・画面部品のテストの道具）は、技術の選定に合わせて決めます。例：Vitest、React Testing Library。\n- テスト量と種類は、このワークフローの Test Strategy（Standard）に従います。上の下限はそれに追加されるもので、置き換えるものではありません。"
    }
  ],
  "obligations": {
    "strategy": "standard",
    "strategy_volume": [
      "Five to eight tests per component.",
      "Unit tests plus integration tests for key boundaries.",
      "Add E2E, performance, or security tests when requirements demand them."
    ],
    "scope_floor": [
      "Meet an 80% line-coverage floor.",
      "Run the selected tests in CI before merge."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "tdd",
    "runner_step": "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - Red: write the failing tests and record the failing command output.",
      "Data model / database behavior - Green: implement only enough behavior to pass.",
      "Data model / database behavior - Refactor: improve the implementation while tests stay green.",
      "Repository / data access - Red: write the failing tests and record the failing command output.",
      "Repository / data access - Green: implement only enough behavior to pass.",
      "Repository / data access - Refactor: improve the implementation while tests stay green.",
      "Business logic - Red: write the failing tests and record the failing command output.",
      "Business logic - Green: implement only enough behavior to pass.",
      "Business logic - Refactor: improve the implementation while tests stay green.",
      "API / endpoint - Red: write the failing tests and record the failing command output.",
      "API / endpoint - Green: implement only enough behavior to pass.",
      "API / endpoint - Refactor: improve the implementation while tests stay green.",
      "Frontend behavior - Red: write the failing tests and record the failing command output.",
      "Frontend behavior - Green: implement only enough behavior to pass.",
      "Frontend behavior - Refactor: improve the implementation while tests stay green.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:d46594c3621aab1d34d8a572fec91f8d13a09fa87be8d50c94b4be4dfa659aa2",
  "contract_sha256": "sha256:20bf725824109007e0dbff430cefe7b02e848647590af947eb94c40d219c07a9"
}
```

## 層の対応

Testing Contract の層を、このページの作りに次のように当てはめます。

| Contract の層 | このページでの層 | フォルダ |
|---|---|---|
| Data model / database behavior | データの形と確かめ（種類・ルール・色・アイコンの記号、初期値、保存データの形 C2 の読み取り） | `src/domain/model/` |
| Repository / data access | 保存の層（SettingsStorage：localStorage の読み書き、版、知らない項目の保持） | `src/storage/` |
| Business logic | 決まりの層（GarbageCatalog・WeeklyArrangement・Localization） | `src/domain/`・`src/i18n/` |
| API / endpoint | **当てはまらない**。サーバーも外部との通信もない（project.md の決まり、NFR5.1）。部品の窓口（C1）は同じページの中の呼び出しで、上の2つの層のテストで確かめる | — |
| Frontend behavior | 画面の部品（CalendarScreen・WeekdayCalendar・TypeBadge・TypeEditor・ScheduleInput・PrintPanel／PrintSheet・SavedToast） | `src/ui/` |

カバレッジ 80% の対象は、決まりの層と保存の層（`src/domain/`・`src/storage/`・`src/i18n/`）です。画面の部品はテストを書きますが、数値の条件にはしません（team.md）。

## 既存のファイルの扱い

- `.gitignore`：AI-DLC の区切りの**外**の末尾に、作ったものを入れないための行（`node_modules/`・`dist/`・`coverage/`・`playwright-report/`・`test-results/`・`.vercel/`）を1区切り足す。部品やビルドの結果をコミットしないために必要なため。AI-DLC の区切りの中は変えない。
- `README.md`・`LICENSE`・`.mcp.json`：変えない。infrastructure-specification.md で「README に記録する」とした Vercel の画面の設定は、README を変えないよう `docs/deployment.md` に書く。

## 手順

### Step 1: 作りの骨組みと本番の設定の骨組み

- [x] `package.json`（`"type": "module"`、`engines.node: ">=22 <23"`、scripts：`dev`・`build`（`tsc -b && vite build`）・`preview`・`typecheck`・`lint`・`format`・`format:check`・`test:unit`・`test:coverage`・`test:e2e`・`size`）、`.nvmrc`（22）
- [x] 部品を入れる：本番の部品は `react`・`react-dom`・`@tabler/icons-react`（MIT）だけ。開発用は `typescript`・`vite`・`@vitejs/plugin-react`・`vitest`・`@vitest/coverage-v8`・`jsdom`・`@testing-library/react`・`@testing-library/jest-dom`・`@testing-library/user-event`・`@playwright/test`・`eslint`・`@eslint/js`・`typescript-eslint`・`eslint-plugin-react`・`eslint-plugin-react-hooks`・`globals`・`prettier`。`npm install` で `package-lock.json` を作る
- [x] `tsconfig.json`・`tsconfig.app.json`・`tsconfig.node.json`（`strict: true`、`noUncheckedIndexedAccess: true`、`noImplicitOverride: true`）
- [x] `vite.config.ts`（React、出力は `dist`、名前にハッシュ付き）、`index.html`（`lang="ja"`、タイトル「ゴミの日カレンダー」、`<meta name="app-version" content="%VITE_APP_VERSION%">`、ページの中に直接書いたプログラムやスタイルを置かない）
- [x] `src/main.tsx`（画面を描くだけ）と空の `src/App.tsx`
- [x] `.gitignore` に区切りを足す（上の「既存のファイルの扱い」）
- ストーリー：全体の土台（US1.1 ほか）

### Step 2: テストの道具の準備と、この作業単位のコマンドの記録

- [x] `vitest.config.ts`（環境は `jsdom`、`setupFiles` で `@testing-library/jest-dom`、`include: ['src/**/*.test.{ts,tsx}']`、カバレッジは v8・`include: ['src/domain/**','src/storage/**','src/i18n/**']`・`exclude: ['**/*.test.*']`・`thresholds.lines: 80`）
- [x] `playwright.config.ts`（Chromium・WebKit、`webServer` は `node scripts/serve-dist.mjs`、`baseURL` は `http://127.0.0.1:4173`）
- [x] 準備ができたことを確かめる最初の小さなテスト `src/domain/model/smoke.test.ts` を1件動かし、`unit-test-instructions.md` のコマンドがそのまま動くことを確かめる（確かめたら消す）
- ストーリー：US6.6（テストの土台）

### Step 3: データの形と確かめ — Red

- [x] `src/domain/model/types.test.ts`・`colors.test.ts`・`defaults.test.ts`・`parseGarbageTypes.test.ts` を書き、失敗することを記録する
  - 曜日の記号は月〜日の7つ、色の記号は10色、アイコンの記号は初期値の5つ
  - 初期値の5種類（燃えるゴミ＝月・木の毎週、燃えないゴミ＝第2・4金、プラスチック＝水、資源ゴミ＝火、古紙＝第1・3土）と追加した順
  - 色の表の各色と白・黒の文字の明るさの差が 4.5:1 以上（NFR4.1）
  - 保存データの種類の区分の読み取り：正しい形・型が違う（`SHAPE_INVALID`）・決まりに合わない（`CONTENT_INVALID` と detail に確かめの記号）・21個以上・1つの曜日に6種類・週が0や6・毎週なのに週がある・第N週なのに週がない
- ストーリー：US1.1・US3.1・US4.1・US4.3

### Step 4: データの形と確かめ — Green

- [x] `src/domain/model/types.ts`（Weekday・ColorCode・IconCode・Rule・GarbageType・GarbageTypeDraft・WeekdayColumn・Result）、`colors.ts`（10色の表）、`icons.ts`（記号 → Tabler の絵の対応）、`defaults.ts`、`parseGarbageTypes.ts`、`validateDraft.ts`（`order_of_codes` の順）を、テストが通るだけ作る
- ストーリー：US1.1・US3.1・US4.1・US4.3

### Step 5: データの形と確かめ — Refactor

- [x] テストを通したまま、重なりをまとめ、名前を整える
- ストーリー：同上

### Step 6: 保存の層 — Red

- [x] `src/storage/SettingsStorage.test.ts` を書き、失敗することを記録する。保存領域は差し替えられる形（`Storage` に似た小さな窓口）にし、テストでは記憶だけの偽物と、書き込みで例外を出す偽物を使う
  - 何もない → `missing`、正しいデータ → `ok` と各区分
  - JSON として読めない → `unreadable`（`DATA_UNPARSABLE`）
  - 版の番号が数でない・0以下・小数 → `unreadable`（`DATA_UNPARSABLE`）
  - 今より新しい版 → `newer`（`VERSION_UNKNOWN`）、その後の `save` は `NEWER_VERSION_READ_ONLY` を返し、書かない
  - 保存領域が使えない（読みで例外）→ `unavailable`（`STORAGE_UNAVAILABLE`）
  - 書き込みで例外 → `WRITE_FAILED`、画面の中の写しは保つ（NFR7.3）
  - 知らない区分・知らない項目を覚えておき、保存のときに書き戻す
  - `save` は全区分の写しを1回だけ書く。`register` は書かない
  - `reportUnreadable` は U1 では保護中にしない（functional-design のレビューの決め）
  - 記録（コンソール）に名前・タイトル・保存データの中身・例外の文が出ない（NFR7.2）
- ストーリー：US6.1・US6.6

### Step 7: 保存の層 — Green

- [x] `src/storage/SettingsStorage.ts`（保存場所の名前 `gominohi-calendar:settings`、schemaVersion 1、C1 の `load`・`register`・`save`・`saveAll`・`reportUnreadable`・`status`）、`src/storage/browserStore.ts`（localStorage へのつなぎ。使えないときは例外を受け止める）、`src/diagnostics/log.ts`（決まった項目だけを受け取る記録の1か所）
- ストーリー：US6.1・US6.6

### Step 8: 保存の層 — Refactor

- [x] テストを通したまま整える
- ストーリー：同上

### Step 9: 決まりの層 — Red

- [x] `src/domain/GarbageCatalog.test.ts`・`WeeklyArrangement.test.ts`・`src/i18n/Localization.test.ts`・`src/i18n/messages.test.ts` を書き、失敗することを記録する
  - GarbageCatalog：`list`（追加した順）、`limits`・`countOn`（編集中の種類を除く）、`validate`（曜日なし→`WEEKDAY_NONE`、選んだ曜日に5種類→`WEEKDAY_FULL` と params.weekdays を月〜日の順）、`update`（成功・`TYPE_NOT_FOUND`）、`canAddTo`・`add`・`remove`（窓口と決まりだけ。`TYPE_LIMIT`・`WEEKDAY_FULL`・`TYPE_NOT_FOUND`）、`resetToDefaults`、`loadSection`（不正なら初期値で始める）
  - WeeklyArrangement：`arrange` は7列（月〜日）、各列は追加した順、空の列、第N週の種類は週の印（例：第2・4）、毎週は印なし。`describeRule`：毎週の1曜日・複数曜日、第N週（例：［第2・4週］金曜日）
  - 曜日 × 毎週／第1〜第5週の境界（第1週・第5週・全週）と異常（週0・週6）を必ず入れる（team.md の重点）
  - Localization：U1 は日本語だけを表示（`current` は `ja`）、`text`・`messageFor`（知らない記号は汎用の文）、`defaultTypeNames('ja')`、`loadSection`（null は成功）
  - 文言の表：すべての文言に日本語と英語の両方がある、理由の記号ごとに `error.<記号>` がある、差し込みは文字のまま
- ストーリー：US1.1・US3.1・US4.1

### Step 10: 決まりの層 — Green

- [x] `src/domain/GarbageCatalog.ts`、`src/domain/WeeklyArrangement.ts`、`src/i18n/messages.ts`（ja/en の文言の表）、`src/i18n/Localization.ts`
- ストーリー：US1.1・US3.1・US4.1

### Step 11: 決まりの層 — Refactor

- [x] テストを通したまま整える。カバレッジの数字を見て、決まりの層と保存の層が 80% 以上であることを確かめる
- ストーリー：同上

### （API／通信の層は当てはまらないため、手順を置きません。理由は「層の対応」のとおり）

### Step 12: 画面の部品 — Red

- [x] React Testing Library で次のテストを書き、失敗することを記録する。押せる部品には `data-testid` を付ける前提でテストを書く
  - `src/ui/CalendarScreen.test.tsx`：起動で読み込み → 7曜日の表示、保存データがあればそれで表示、読めないデータでも初期値で開いて止まらない、見出しとページのタイトル
  - `src/ui/WeekdayCalendar.test.tsx`：7列、空の曜日は「なし」、領域と見出し
  - `src/ui/TypeBadge.test.tsx`：週の印・アイコン・名前を必ず並べる（色だけに頼らない）、押すと編集を開く、読み上げの名前
  - `src/ui/TypeEditor.test.tsx`・`ScheduleInput.test.tsx`：開くと曜日の最初を指す、曜日を選び直して保存 → カレンダーが変わり「保存しました」、曜日を0にして保存 → 理由の文、5種類ある曜日を選ぶと理由の文（自分は数えない）、閉じると押したゴミに戻る、選んでいるかが読み上げで分かる
  - `src/ui/SavedToast.test.tsx`：「保存しました」は2秒で消える、書けなかったときは「保存できませんでした。このブラウザでは設定が残りません」を × で閉じるか次に書けるまで出す
  - `src/ui/PrintSheet.test.tsx`：印刷ボタンでブラウザの印刷を呼ぶ、一覧表の7列、空のタイトルの見出し、下の行に本番のアドレス（設定値が空なら出さない）
  - `src/ui/ErrorBoundary.test.tsx`：描く途中の不具合で「表示に問題が起きました…」を出し、記録に例外の文を出さない
- ストーリー：US1.1・US3.1・US4.1・US4.2・US4.3・US5.1・US6.1

### Step 13: 画面の部品 — Green

- [x] `src/App.tsx`（CalendarScreen）、`src/ui/WeekdayCalendar.tsx`・`TypeBadge.tsx`・`TypeEditor.tsx`・`ScheduleInput.tsx`・`SavedToast.tsx`・`PrintPanel.tsx`・`PrintSheet.tsx`・`ErrorBoundary.tsx`、`src/ui/globalErrors.ts`（`error`・`unhandledrejection` の受け口）、スタイル `src/styles/app.css`（色の表の値、幅 768px での並びの切り替え、`@media print` と `@page { size: A4 landscape }`、文字は pt）
- ストーリー：同上

### Step 14: 画面の部品 — Refactor

- [x] テストを通したまま整える。読み上げの名前と見出しの階層を見直す
- ストーリー：同上

### Step 15: 通しのテスト（Playwright）

- [x] `scripts/serve-dist.mjs`：`dist` を配り、`vercel.json` の `headers` を読んで同じ指示（CSP など）を付ける小さな配信（外部の部品は使わない）
- [x] `e2e/u1-walking-skeleton.spec.ts`（Chromium・WebKit）
  - 流れ1：開く → 初期の5種類が7曜日に並ぶ → 「燃えるゴミ」を押して曜日を選び直して保存 → 開き直しても残っている → 印刷の見た目（print のメディア）で一覧表が A4 横・7列で出る
  - 流れ2：幅 375px と 1280px で並びが切り替わり、文字が切れない
  - 流れ3：ページを開いて操作する間、自分のアドレス以外への通信が0件、CSP の違反が0件
- ストーリー：US1.1・US3.1・US4.2・US5.1・US6.1・US6.6

### Step 16: 環境とビルドの設定

- [x] `vercel.json`：すべてのページに CSP（security-design.md の固定値）・`X-Content-Type-Options: nosniff`・`Referrer-Policy: no-referrer`。`/assets/*` は `Cache-Control: public, max-age=31536000, immutable`、HTML は `public, max-age=0, must-revalidate`
- [x] ページの版の印：`vite.config.ts` で、Vercel のコミットの値（`VERCEL_GIT_COMMIT_SHA`、なければ `local`）を `VITE_APP_VERSION` として埋め込む。本番のアドレスは `VITE_PUBLIC_SITE_URL`
- [x] `eslint.config.js`：`src/` で `fetch`・`XMLHttpRequest`・`navigator.sendBeacon`・`WebSocket`・`EventSource`・`window.open`・`new Image()`・外部のアドレスの `import()`、`dangerouslySetInnerHTML` を禁止。`scripts/`・`e2e/` は対象外
- [x] `.prettierrc.json`・`.prettierignore`
- [x] `scripts/check-bundle-size.mjs`：`dist` のプログラムとスタイルを gzip で圧縮した合計が 200KB を超えたら失敗
- [x] `scripts/post-deploy-check.mjs`：本番のアドレスを開き、版の印が比べる版と同じになるまで30秒ごとに最大10回待ち、応答・見出し・CSP（比べる版の `vercel.json` の値）を確かめる
- [x] `.github/workflows/ci.yml`：`pull_request` と `main` へのプッシュ。`permissions: contents: read`。順番は 準備 → 整形 → 静的チェック → 型チェック → 単体・画面の部品のテスト（カバレッジ）→ ビルド → 大きさ → 弱点の検査（`npm audit --omit=dev --audit-level=high`）→ 通しのテスト。使う Actions の部品は版を決めて書く
- [x] `.github/workflows/post-deploy.yml`：`deployment_status`（Production かつ success）と `workflow_dispatch`（入力 `expected_sha`）。`permissions: contents: read, issues: write`。比べる版のコミットを取り出して `scripts/post-deploy-check.mjs` を動かし、失敗したら本人に割り当てた課題を作る
- [x] `.github/dependabot.yml`：npm と GitHub Actions、月に1回、それぞれ1つのプルリクエストにまとめる
- ストーリー：US6.6・NFR3・NFR5・NFR6・NFR9・NFR10

### Step 17: 文書と対応表

- [x] `docs/deployment.md`：本人が GitHub と Vercel の画面で行う設定（ブランチ保護と必須のチェック、secret scanning とプッシュ時の保護、弱点の通知、外部の協力者の実行の承認、リポジトリの変数 `PRODUCTION_URL`、Vercel の連携・本番のブランチ・環境の値 `VITE_PUBLIC_SITE_URL`・ツールバーを切る・計測を有効にしない・フォークの保護）、戻し方の手順
- [x] `docs/third-party-assets.md`：Tabler Icons（MIT）の出どころと許諾、使った絵の名前（project.md の決まり：素材の出どころを記録）
- [x] `code-summary.md`・`traceability.json`・`source-manifest.json` を書く
- ストーリー：US6.6・US4.3

## ストーリーと手順の対応

| ストーリー | 手順 |
|---|---|
| US1.1 初期の5種類と曜日カレンダー | Step 3〜5・9〜15 |
| US3.1 毎週の曜日、1つの曜日に5種類まで | Step 3〜5・9〜15 |
| US4.1 初期値の週の印の表示（U1 の部分） | Step 3〜5・9〜14 |
| US4.2 スマートフォンの並び | Step 12〜15 |
| US4.3 アイコンと名前を並べ、色だけに頼らない | Step 3〜5・12〜14・17 |
| US5.1 一覧表と A4 横（U1 の部分） | Step 12〜15 |
| US6.1 保存と再表示 | Step 6〜8・12〜15 |
| US6.6 外部へ送らない仕組み | Step 2・6〜8・15・16 |

## Assumptions & Open Questions

- [assumption] Tabler Icons の React の部品は、使った絵だけがビルドに入る（使わない絵は入らない）。Step 16 の大きさの確かめで 200KB を超えたら、使う絵だけを SVG として取り込む形に変える。
- [assumption] Vercel のコミットの値をビルドで読めることは、最初のプレビューで `<meta name="app-version">` の中身を見て確かめる（cicd-pipeline.md の仮定）。
- [assumption] 通しのテストの WebKit は、手元（macOS）と CI（Ubuntu）の両方で Playwright が入れるものを使う。
- [assumption] 作業のブランチと GitHub・Vercel の準備（external-dependency-map.md）は、コードを作ることとは別で、本人が行う。コードは手元で作り、手元でテストとビルドが通るところまでをこの段階で行う。
