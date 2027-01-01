# 実装の計画：曜日カレンダーのゴミの表示をそろえる（GOM-2）

## Summary

- Builds: 曜日カレンダーの各列のゴミを上にそろえ、第◯週の印を名前の下に移して、印のないゴミにも同じ高さの空きを取る。印刷の一覧表も同じにする
- Touches: `src/ui/TypeBadge.tsx`・`src/styles/app.css` と `src/ui/TypeBadge.test.tsx`・新規 `e2e/u5-alignment.spec.ts`（必要なら `src/ui/PrintSheet.test.tsx`・`src/ui/WeekdayCalendar.test.tsx`）
- Tests: 画面部品のテストを約4件、実ブラウザの通しのテストを約4件新しく書く。既存のテストはすべて通ったままにする

## 直しの依頼（2027-01-01）

- 本人の依頼：「横のラインが揃っていません。添付画像の赤いラインがを参考にしてください。」
- スクリーンショットでは、火曜の1番目の名前（資源ゴミ（びん・缶・ペットボトル））が2行に折り返しています。そのため、火曜の2番目のゴミが、金曜の2番目より下にずれています。赤い線は「各曜日の2番目・3番目のゴミが、同じ高さの行に並ぶ」ことを示しています。
- これで要件 FR2.3（名前が2行になる高さの違いはそろえなくてよい）は変わります。**各曜日の n 番目のゴミは、曜日をまたいで同じ行に並べる**ことにします。ある行で一番高いゴミ（名前が2行など）に、その行のほかの曜日も合わせます。この計画では、変えたあとの要件を **FR2.3（変更）** と呼びます。画面と印刷の両方に当てはめます。
- Step 1〜11 は、最初の作りで済んでいます。直しは Step 12〜17 で行います。

## 入力

- 要件：`aidlc/spaces/default/intents/270101-top-align-cells/inception/requirements-analysis/requirements.md`（FR1〜FR3、NFR1〜NFR5）
- 今の作り：`aidlc/spaces/default/codekb/gominohi/` と `aidlc/spaces/default/intents/270101-top-align-cells/inception/reverse-engineering/developer-scan.md`（`WeekdayCalendar`・`TypeBadge`・`PrintSheet`・`app.css` の `.calendar-column`・`.type-badge`・`.week-mark`）
- express の進め方なので、ユーザーストーリーと Unit はありません。各手順は要件の ID に結び付けます。

## 作業のブランチ

- `develop` を最新にし、`feature/top-align-cells` を切って作業する（team.md の git flow）。コミット・プッシュ・プルリクエストは、本人に頼まれたときに行う。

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

## 当てはまらない層

- データモデル・保存（Data model / Repository）：保存の形は変えない（NFR3）。`SettingsStorage` と `schemaVersion` には触れない。
- 処理（Business logic）：週の印の作り方（`WeeklyArrangement.arrange()` の `weekMark`）と並び順は変えない。
- API：サーバーはない（project.md の決まり）。
- 環境・ビルドの設定：変えない（新しい部品を足さない）。

## 手順

### Step 1: 作業のブランチを用意する
- [ ] `develop` を最新にし（`git pull --ff-only origin develop` 相当）、`feature/top-align-cells` を切る。作業ツリーにある AI-DLC の記録の変更はそのまま持ち越す。（NFR4）

### Step 2: テストの道具が動くことを確かめる
- [ ] 画面部品のテストと通しのテストを、ファイルを指定して動かせることを確かめる（コマンドは `unit-test-instructions.md`）。変更前に全部通ることを記録する。（NFR4）

### Step 3: 画面部品（バッジの中の並び）— Red
- [ ] `src/ui/TypeBadge.test.tsx`：
  - 印のあるゴミで、週の印（`.week-mark`）が名前（`.type-badge__name` を含む `.type-badge__body`）より**後**に並ぶこと（DOM の順番で確かめる）。（FR2.2）
  - 印のないゴミにも、印と同じ場所に空きの要素（`.week-mark.week-mark--empty`）があり、読み上げからは隠れていること（`aria-hidden="true"`、文字は空）。（FR2.1、FR2.2、NFR2）
  - 画面のバッジの読み上げの名前（`aria-label`）が今と同じであること。（NFR2）
  - 印刷用（`variant="print"`）でも、印が名前の後に並び、印のないゴミに空きの要素があること。（FR3.1）
- [ ] 動かして、失敗することを記録する。

### Step 4: 画面部品 — Green
- [ ] `src/ui/TypeBadge.tsx` の `BadgeContent`：色の丸と名前（`.type-badge__body`）を先に、週の印を後に描く。印がないときは `<span className="week-mark week-mark--empty" aria-hidden="true" />` を描く。
- [ ] Step 3 のテストが通ることを確かめる。

### Step 5: 画面部品 — Refactor
- [ ] 部品の先頭の注釈（「週の印（あれば）＋色の丸の上のアイコン＋名前」）を新しい並びに合わせて直し、テストが通ったままであることを確かめる。

### Step 6: 見た目（実ブラウザ）— Red
- [ ] 新規 `e2e/u5-alignment.spec.ts`（Chromium・WebKit、幅 1024px）。初期値に、ゴミが1つの曜日と3つの曜日、印のあるゴミとないゴミが混ざる設定を `localStorage` に入れてから開く：
  - 縦：どの曜日の列も、最初のゴミの上端の位置が同じ（差 1px 以内）。（FR1.1）
  - 高さ：名前が1行の、印のあるゴミと印のないゴミの高さが同じ（差 1px 以内）。そのため、2番目のゴミの上端も曜日をまたいでそろう。（FR2.1）
  - 場所：印のあるゴミで、印の上端が名前の下端より下にある。（FR2.2）
  - 印刷（`emulateMedia({ media: 'print' })`）：一覧表の中で、印のあるゴミと印のないゴミの高さが同じで、印が名前の下にある。（FR3.1）
- [ ] 動かして、失敗することを記録する（今の作りでは縦・高さ・場所のどれかが外れるはず）。

### Step 7: 見た目 — Green
- [ ] `src/styles/app.css`：
  - `.calendar-column` に `align-content: start` を足し、列が伸びても中身を上に詰める。（FR1.1）
  - `.type-badge` の中の並びを「色の丸と名前 → 週の印」にし、`.week-mark--empty` に印と同じ高さ（行の高さ・上下の余白）を取る。見た目は透明にし、背景や枠を付けない。（FR2.1、FR2.2）
  - `.print-sheet .week-mark` と `.print-sheet .week-mark--empty` も同じ考えでそろえる。（FR3.1）
  - 要素に直接 `style` を書かず、クラスだけで直す。（NFR5）
- [ ] Step 6 のテストが通ることを確かめる。

### Step 8: 見た目 — Refactor
- [ ] 重なった指定や使われなくなった指定を整理し、Step 6 と既存の通しのテストが通ったままであることを確かめる。

### Step 9: 今の見た目を守る確かめ
- [ ] 既存の通しのテストで、幅 768px 未満の縦7行の見た目（u1「流れ2」）、44px 以上・幅 320px ではみ出さないこと（u3）、印刷が A4 横1ページに収まること（u1・u4）が通ることを確かめる。外れたら、テストの条件は変えずに CSS を直す。（NFR1、FR3.2）

### Step 10: 全体の確かめ
- [ ] `npm run format:check && npm run lint && npm run typecheck && npm run test:unit && npm run test:coverage && npm run build && npm run size && npm run test:e2e` がすべて通ることを確かめる。行カバレッジ 80%・大きさ 200KB の上限は変えない。（NFR3、NFR4）

### Step 11: 記録
- [ ] `code-summary.md` と `traceability.json` を書く。

### Step 12: 行をそろえる（実ブラウザ）— Red
- [x] `e2e/u5-alignment.spec.ts` に足す。幅 1024px で、1つの曜日の1番目の名前が2行に折り返す設定を入れる。例：火曜の1番目に長い名前、火曜・金曜にそれぞれ2〜3件。
  - 画面：2番目・3番目のゴミの上端が、その順番のゴミがある曜日すべてで同じ（差 1px 以内）。（FR2.3（変更））
  - 印刷（`emulateMedia({ media: 'print' })`）：一覧表でも、2番目・3番目のゴミの上端が曜日をまたいで同じ（差 1px 以内）。（FR2.3（変更）、FR3.1）
- [x] 動かして、失敗することを記録する。

### Step 13: 印刷の表 — Red（画面部品）
- [x] `src/ui/PrintSheet.test.tsx`：一覧表の本体（`tbody`）の行の数が、一番多い曜日のゴミの数と同じであること。n 行目の各曜日のセルに、その曜日の n 番目のゴミがあり、ない曜日のセルは空であること。ゴミのない曜日は、1行目に「なし」が出ること。どの曜日にもゴミがないときは1行で、すべて「なし」であること。（FR2.3（変更）、FR3.1）
- [x] 動かして、失敗することを記録する。

### Step 14: Green
- [x] `src/ui/PrintSheet.tsx`：本体を「ゴミの順番ごとに1行」にする。行の数は、一番多い曜日の数（最低1）。n 行目の各セルに、その曜日の n 番目の `TypeBadge` を置き、ない曜日は空のセルにする。「なし」は1行目に置く。
- [x] `src/styles/app.css`：幅 768px 以上の曜日カレンダーを、曜日をまたいで行を共有する形にする（`grid-template-rows: subgrid`）。
  - `.calendar-grid`：7列に加えて、行を「曜日の名前の1行＋ゴミ `PER_WEEKDAY_MAX`（5）行」にする。
  - `.calendar-column`：6行すべてにまたがり（`grid-row: span 6`）、行を `subgrid` で受け継ぐ。
  - `.calendar-column__items`：2〜6行目にまたがり、行を `subgrid` で受け継ぐ。各 `li` が1行ずつに入る。
  - ゴミのない行が余白を作らないよう、行の間の `gap` は 0 にし、間隔は `li` の余白で取る。
  - 幅 768px 未満の縦7行の見た目は変えない（指定は 768px 以上の範囲だけに書く）。
  - 印刷の表の行の間隔は、今の見た目に近くし、A4 横1ページに収める。（FR3.2）
  - 要素に直接 `style` を書かず、クラスだけで直す。（NFR5）
- [x] Step 12・13 のテストと、これまでの `e2e/u5-alignment.spec.ts` のテストが通ることを確かめる。

### Step 15: Refactor と今の見た目を守る確かめ
- [x] 要らなくなった指定を整理する。幅 768px 未満の縦7行（u1「流れ2」）、44px 以上・幅 320px ではみ出さないこと（u3）、印刷が A4 横1ページに収まること（u1・u4）が、テストの条件を変えずに通ることを確かめる。（NFR1、FR3.2）

### Step 16: 全体の確かめ
- [x] `npm run format:check`・`npm run lint`・`npm run typecheck`・`npm run test:unit`・`npm run test:coverage`・`npm run build`・`npm run size`・`npm run test:e2e` を1つずつ動かし、すべて通ることを確かめる。行カバレッジ 80%・大きさ 200KB の上限は変えない。（NFR3、NFR4）

### Step 17: 記録
- [x] `code-summary.md` に直しの内容を足し、`traceability.json` を直しに合わせて更新する（FR2.3 の行の対象を、行をそろえる実装とテストにする）。

## 要件と手順の対応

| 要件 | 手順 |
| --- | --- |
| FR1.1 | Step 6・7（`.calendar-column`） |
| FR2.1 | Step 3・4（空きの要素）、Step 6・7（高さ） |
| FR2.2 | Step 3・4（並び）、Step 6・7（場所） |
| FR2.3（変更） | Step 12〜14（曜日をまたいで行をそろえる：画面と印刷） |
| FR3.1 | Step 3・4（印刷用のバッジ）、Step 6・7（印刷の見た目）、Step 13・14（印刷の行） |
| FR3.2 | Step 9・15（A4 横1ページ） |
| NFR1 | Step 9・15 |
| NFR2 | Step 3・4（読み上げ） |
| NFR3 | Step 10（保存の部品に触れない。既存の保存のテストが通る） |
| NFR4 | Step 2、Step 10 |
| NFR5 | Step 7 |
