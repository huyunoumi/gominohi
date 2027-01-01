# コード生成の計画：GOM-4 見出しの整理

## Summary

- Builds: 「曜日カレンダー」の見出しをなくし、印刷の見出しを「タイトル（任意・30文字まで）」にして、タイトル欄のラベルをなくす
- Touches: `src/ui/WeekdayCalendar.tsx`、`src/ui/PrintPanel.tsx`、`src/ui/TitleInput.tsx`、`src/i18n/messages.ts`、`src/styles/app.css` と、それぞれのテスト（`e2e/u6-header-cleanup.spec.ts` を追加）
- Tests: 部品のテスト 約9本を追加・書き換え（TDD）、通しのテスト 1本（2ブラウザ）を追加、今あるテストの探し方の直し

## 前提と作業場所

- git flow に従い、`origin/develop`（`19e3957`、GOM-2 の PR #11 を取り込み済み）から `feature/header-cleanup` を切って作業します。
- 要件：`inception/requirements-analysis/requirements.md` の FR1〜FR3、NFR1〜NFR4。前提 A1〜A3 も含みます。
- 保存の形（`gominohi-calendar:settings`、schemaVersion 1）、印刷した紙（`PrintSheet`）、CSP は変えません。
- もとからあるファイル（`.gitignore`、`README.md`、`docs/` など）には手を付けません。

## 決めたつくり

1. **曜日カレンダー（FR1・NFR1・NFR2）**
   - `WeekdayCalendar` の `<h2 id="calendar-heading">` を消します。
   - `section` は `aria-labelledby` をやめて、`aria-label={messageText(language, 'calendar.heading')}` にします（前提 A1）。
   - 曜日の見出しは `h3` から `h2` にします（前提 A3）。クラス `calendar-column__day` はそのまま使います。
2. **CSS（NFR4）**
   - `.card h2` を `.card > h2` にします（215行と、768px 以上の835行）。こうしないと、曜日の `h2` にカードの見出しの大きさと余白が付いてしまいます。
   - 使わなくなる `.title-input__label` は消します。
3. **印刷の見出し（FR2）**
   - `messages.ts` の `print.heading` を次のように変えます。
     - 日本語：`タイトル（任意・30文字まで）`
     - 英語：`Title (optional, up to 30 characters)`
   - 要素 `<h2 id="print-heading">` はそのまま使います。
4. **タイトル欄（FR3）**
   - `TitleInput` から `<label>` を消します。
   - 新しい必須の props `labelledBy: string` を足し、`input` に `aria-labelledby={labelledBy}` を付けます。
   - `PrintPanel` は `labelledBy="print-heading"` を渡します。
   - `aria-describedby`（文字数）、30文字の上限、変換中の扱いは変えません。
   - 使わなくなる `print.titleLabel` の文言は消します（前提 A2）。

## 手順

- [x] **Step 1**（準備）`git switch -c feature/header-cleanup origin/develop` で作業ブランチを作ります。作業ツリーにある AI-DLC の記録の変更は、そのまま持っていきます。
- [x] **Step 2**（テストの道具の確認）下の「部品のテストのコマンド」を一度動かし、今のコードで通ることを確かめます（`unit-test-instructions.md`）。
- [x] **Step 3**（文言 — Red）`src/i18n/messages.test.ts` を書き換えます。
  - `print.heading` が日本語・英語で新しい文字になること（FR2.1）
  - `print.titleLabel` がもう無いこと（`U4_KEYS` から外す）
  - ここでテストを動かし、失敗することを記録します。
- [x] **Step 4**（文言 — Green）`src/i18n/messages.ts` の `print.heading` を変え、`print.titleLabel` を消します。
- [x] **Step 5**（タイトル欄 — Red）`src/ui/TitleInput.test.tsx` を書き換えます。
  - ハーネスに見出し（`<h2 id>`）を置き、`labelledBy` で欄の読み上げ名がその見出しになること（FR3.2）
  - `label` 要素が無く、画面に `タイトル（任意・30文字まで）` の文字が欄の中に出ないこと（FR3.1）
  - 文字数の説明のつながり、上限、変換中のテストは、探し方だけ直して残します（FR3.3）。
  - 英語のラベルのテストは、英語の見出しから名前が付くことを確かめる形に書き換えます。
  - ここでテストを動かし、失敗することを記録します。
- [x] **Step 6**（タイトル欄 — Green）`TitleInput.tsx` から `label` を消し、`labelledBy` を足します。`PrintPanel.tsx` で `labelledBy="print-heading"` を渡します。
- [x] **Step 7**（印刷のカード — Red）`src/ui/PrintPanel.test.tsx` にテストを足します。
  - 印刷の領域の見出しが `タイトル（任意・30文字まで）` で、カードの中でその文字が1回だけ出ること（FR2.1・FR3.1）
  - タイトル欄が同じ名前で見つかること（FR3.2・NFR1）
  - 英語でも同じこと（FR2.1）
  - ここでテストを動かし、失敗するものを記録します（Step 6 で通っているものはそう書きます）。
- [x] **Step 8**（印刷のカード — Green）Step 7 が通るまで直します。
- [x] **Step 9**（曜日カレンダー — Red）`src/ui/WeekdayCalendar.test.tsx` を書き換えます。
  - 「見出し（h2）の領域を作る」のテストを書き換えます。領域が名前「曜日カレンダー」で見つかり、その中に「曜日カレンダー」の見出しも文字も無いこと（FR1.1・NFR1）。
  - 英語の `Weekly calendar` でも同じこと。
  - 曜日の見出しは `h2` で7つ並ぶこと（NFR2）。
  - `app.css` の `.card h2` が子の要素だけに効く書き方（`.card > h2`）になっていること。CSS の文字を読むテストで確かめます。
  - ここでテストを動かし、失敗することを記録します。
- [x] **Step 10**（曜日カレンダー — Green）`WeekdayCalendar.tsx` の `h2` を消し、`aria-label` を付け、曜日の見出しを `h2` にします。`app.css` の `.card h2`（2か所）を `.card > h2` にし、`.title-input__label` を消します。
- [x] **Step 11**（画面全体 — Red→Green）`src/ui/CalendarScreen.test.tsx` を新しい形に直します。
  - 見出しの階層のテスト（66〜79行）を直します。階層がとばないこと、領域を名前で見つけること、印刷の領域名が新しい文字であること（NFR2・FR2.1）。
  - 曜日の見出しの段を `level: 2` に直します（20行・449行）。
  - 印刷の領域を新しい名前で探すように直します（131行）。
  - `src/ui/PrintSheet.test.tsx` の115行も、新しい名前で探すように直します。
  - ほかに落ちるテストがあれば、探し方だけを直します。何を確かめるかは変えません（FR1.2・FR2.2）。
- [x] **Step 12**（通しのテスト — Red→Green）`e2e/u6-header-cleanup.spec.ts` を新しく作ります（Chromium・WebKit）。
  - 画面に「曜日カレンダー」の文字が出ないこと（FR1.1）
  - 印刷のカードの見出しが「タイトル（任意・30文字まで）」で1回だけ出て、欄がその名前で見つかり、打ち込んで再読み込みしても残ること（FR2.1・FR3.1〜FR3.3）
  - 幅 375px と 1280px の画面の撮影を `test-results/` に残すこと（NFR4。目で確かめる用）
  - 今ある通しのテスト（u1〜u5）が通ることも確かめます（FR1.2・FR2.2）。
- [x] **Step 13**（整理）通った状態のまま、要らなくなったコメントや名前を整えます。例：`WeekdayCalendar.tsx` の先頭の説明、`TitleInput.tsx` の説明。
- [x] **Step 14**（確認と記録）次を動かします。
  - 整形・静的チェック・型チェック：`npm run format:check`、`npm run lint`、`npm run typecheck`
  - 部品のテスト（スコープ付き）
  - `unit-test-instructions.md` のコマンド

  そのあと、`code-summary.md` と `traceability.json` を書きます。

## 要件と手順の対応

| 要件 | 手順 |
|---|---|
| FR1.1 | Step 9・10・12 |
| FR1.2 | Step 11・12 |
| FR2.1 | Step 3・4・7・8・11・12 |
| FR2.2 | Step 11・12 |
| FR3.1 | Step 5・6・7・12 |
| FR3.2 | Step 5・6・7・12 |
| FR3.3 | Step 5・6・12 |
| NFR1 | Step 7・9・10 |
| NFR2 | Step 9・10・11 |
| NFR3 | Step 14（全体の確認は Build and Test） |
| NFR4 | Step 10・12 |

## Testing Contract

```json
{
  "version": 1,
  "methodology": "tdd",
  "source": "team",
  "ordering": "テストできる層（例：収集ルールの判定ロジック、ブラウザ保存の読み書き、画面部品）ごとに、まず失敗するテストを書き、次にそのテストが通るまで実装し、通ったら整理（リファクタリング）してから次に進みます。",
  "scope": "express",
  "test_strategy": "minimal",
  "project_type": "brownfield",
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
    "strategy": "minimal",
    "strategy_volume": [
      "One verifiable test per requirement at the narrowest effective level.",
      "At least one happy-path unit test per component.",
      "Unit tests are the default; a bugfix/security scope floor may require an integration or E2E regression when that is the narrowest level that reproduces the defect."
    ],
    "scope_floor": [
      "Keep the existing test suite green.",
      "This scope adds no extra new-test floor beyond the selected test strategy."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "tdd",
    "runner_step": "Verify the existing test runner/configuration and record the exact unit-scoped command.",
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
      "Verify the existing test runner/configuration and record the exact unit-scoped command.",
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
  "input_sha256": "sha256:dfd57b329e221fcbd1b147d7fb775e52962247e042c4027aec4cafbd36fca86b",
  "contract_sha256": "sha256:21a4592c168862d0e90a196999c32762628d767a56e56c54e720c59438bb1786"
}
```

当てはまらない層：データのつくり、保存の読み書き、判定の処理、API はこの変更で触らないので、Red/Green/Refactor の手順を置きません。テストできる層は「画面の部品」と「文言（`messages.ts`）」です。それぞれ Red → Green → Refactor の順で進めます（Step 3〜13）。
