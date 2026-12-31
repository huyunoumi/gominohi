# 実装の計画：追加ボタンを1つにする（GOM-1）

## Summary

- Builds: 曜日ごとの［＋］7個をなくし、曜日カレンダーと印刷の間に「＋ ゴミの種類を追加」ボタンを1つ置く。追加の画面は曜日を選ばずに開く
- Touches: `src/ui/WeekdayCalendar.tsx`・`src/ui/CalendarScreen.tsx`・`src/ui/TypeEditor.tsx`・新規 `src/ui/AddTypeButton.tsx`・`src/domain/editorDraft.ts`・`src/domain/GarbageCatalog.ts`・`src/i18n/messages.ts`・`src/styles/app.css` と、それぞれのテスト・`e2e/u2-type-customization.spec.ts`
- Tests: 単体・画面部品のテストを新しく約10件（要件ごとに1件以上）、既存テストの書き換え約15件、通しのテストの流れ4本の書き換え

## 入力

- 要件：`aidlc/spaces/default/intents/261231-single-add-button/inception/requirements-analysis/requirements.md`（FR1〜FR4、NFR1〜NFR4）
- 今の作り：`aidlc/spaces/default/codekb/gominohi/`（`component-inventory.md` の `WeekdayCalendar`・`CalendarScreen`・`TypeEditor`）
- express の進め方なので、ユーザーストーリーと Unit はありません。各手順は要件の ID に結び付けます。

## 作業のブランチ

- `main` から `feature/single-add-button` を切って作業する（team.md の GitHub Flow）。コミットとプッシュは、本人に頼まれたときに行う。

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
- API：サーバーはない（project.md の決まり）。
- 環境・ビルドの設定：変えない（新しい部品を足さない）。

## 手順

### Step 1: 作業のブランチを用意する
- [x] `main` を最新にし、`feature/single-add-button` を切る。（NFR4）

### Step 2: テストの道具が動くことを確かめる
- [x] 下書き・目録・文言・画面部品のテストを、ファイルを指定して動かせることを確かめる（コマンドは `unit-test-instructions.md`）。変更前に全部通ることを記録する。（NFR4）

### Step 3: 処理（下書き・目録）— Red
- [x] `src/domain/editorDraft.test.ts`：`createAddDraft()` が曜日を選ばない下書き（`weekdays: []`）を返すテストに書き換える。（FR2.1）
- [x] `src/domain/editorDraft.test.ts`：曜日を選ばない下書きを確かめると `WEEKDAY_NONE` になるテストを足す（今ある `validateDraft` を通す）。（FR2.2）
- [x] `src/domain/GarbageCatalog.test.ts`：新しい `canAdd()` が、19種類では ok、20種類では `TYPE_LIMIT` を返すテストを足す。5種類ある曜日があっても ok のままであることも確かめる。（FR3.1）
- [x] `src/domain/GarbageCatalog.test.ts`：5種類ある曜日を含む下書きを `add` すると `WEEKDAY_FULL` で断られ、ほかの曜日だけなら入るテストを足す（今ある確かめを固定する）。（FR3.2）
- [x] 動かして、失敗することを記録する。

### Step 4: 処理 — Green
- [x] `src/domain/editorDraft.ts`：`createAddDraft()` を引数なしにし、`weekdays: []` を返す。
- [x] `src/domain/GarbageCatalog.ts`：`canAdd()`（20種類のときだけ `TYPE_LIMIT`）を足し、曜日ごとの `canAddTo(weekday)` を消す。型の定義も合わせる。
- [x] `src/ui/ScheduleInput.test.tsx` の `createAddDraft('fri')` を、曜日を選んだ下書きを作る形に直す（テストのための下書きの作り方だけを直す）。
- [x] Step 3 のテストが通ることを確かめる。

### Step 5: 処理 — Refactor
- [x] 使われなくなった型・関数・注釈を消し、テストが通ったままであることを確かめる。

### Step 6: 文言 — Red
- [x] `src/i18n/messages.test.ts`：`calendar.add` が日本語「ゴミの種類を追加」・英語「Add garbage type」であること、`calendar.addFull` がないこと、`calendar.empty` に「曜日の［＋］」「day's [+]」が残っていないことを確かめるテストを足す。（FR1.3、FR4.2）
- [x] 動かして、失敗することを記録する。

### Step 7: 文言 — Green・Refactor
- [x] `src/i18n/messages.ts`：`calendar.add` を「ゴミの種類を追加」／"Add garbage type" にする。`calendar.addFull` を消す。`calendar.empty` を「ゴミの種類がありません。「ゴミの種類を追加」から追加してください」／"There are no garbage types. Add one with the "Add garbage type" button." にする。
- [x] テストが通ることを確かめる。

### Step 8: 画面部品 — Red
- [x] 新規 `src/ui/AddTypeButton.test.tsx`：
  - 「＋」と「ゴミの種類を追加」の文字が出て、読み上げの名前もその文字であること（英語では "Add garbage type"）。（FR1.3、NFR2）
  - 押すと `onAdd` が呼ばれること。（FR2.1）
  - `disabled` のとき押せず、理由「種類は20までです」がボタンに結び付いて出ること。（FR3.1、NFR2）
  - `data-testid="add-type"` が付いていること。
- [x] `src/ui/WeekdayCalendar.test.tsx`：曜日の列の中に追加ボタンが1つもないことを確かめるテストに書き換え、［＋］についての4件を消す。（FR1.1）
- [x] `src/ui/TypeEditor.test.tsx`：追加の画面が、曜日の選択がすべて外れた状態で開くこと、そのまま保存すると「曜日を選んでください」が出て `onSave` の結果が保存されないことを確かめる形に書き換える（今の 143〜154 行のあたり）。（FR2.1、FR2.2）
- [x] `src/ui/CalendarScreen.test.tsx`：
  - 追加ボタンが画面に1つだけで、曜日カレンダーと印刷の部分の間にあること（並びの順を確かめる）。（FR1.1、FR1.2）
  - 追加ボタンを押すと追加の画面が開き、曜日が選ばれていないこと。（FR2.1）
  - 20種類のとき押せず理由が出て、5種類ある曜日があっても19種類以下なら押せること。（FR3.1）
  - 5種類ある曜日を選んで保存すると種類が増えず「〇曜日はすでに5種類あります」が出ること。（FR3.2）
  - 追加の画面でやめると、新しい追加ボタンにフォーカスが戻ること。（FR4.1）
  - 種類をすべて削除すると、直した案内が出て、フォーカスが新しい追加ボタンに移ること。（FR4.1、FR4.2）
  - 今の［＋］についてのテスト（111〜151 行のあたり）を、これらに置き換える。
- [x] 動かして、失敗することを記録する。

### Step 9: 画面部品 — Green
- [x] 新規 `src/ui/AddTypeButton.tsx`：記号「＋」（読み上げでは隠す）と文字の横長のボタン。押せないときは `disabled` にし、理由を `aria-describedby` で結び付ける。`data-testid="add-type"`。
- [x] `src/ui/WeekdayCalendar.tsx`：`AddButton`・`onAdd`・`addState`・`AddState` を消す。
- [x] `src/ui/TypeEditor.tsx`：`mode: 'add'` から `weekday` をなくし、`createAddDraft()` を使う。
- [x] `src/ui/CalendarScreen.tsx`：
  - `EditTarget` と `FocusTarget` の `add` から曜日をなくす。`findFocusTarget` は `add-type` を探す。
  - `openAdd()` は `catalog.canAdd()` が ok のときだけ開く。`addState` を消す。
  - `WeekdayCalendar` と `PrintPanel` の間に `AddTypeButton` を置く。押せないのは `atLimit` のとき。
  - `TypeEditor` の `key` と `weekday` の渡し方を直す。削除のあとの戻し先も `{ kind: 'add' }` にする。
- [x] `src/styles/app.css`：`.calendar-column__add` と曜日ごとの `.add-button` の指定を、新しいボタンの指定に置き換える。印刷では出さない（`.screen-only` の中に置くので、今の印刷の指定のままで出ない）。（NFR1）
- [x] Step 8 のテストが通ることを確かめる。

### Step 10: 画面部品 — Refactor
- [x] 使われなくなった注釈・型・スタイルを消し、テストが通ったままであることを確かめる。

### Step 11: 通しのテストを直す
- [x] `e2e/u2-type-customization.spec.ts` の流れ1・2・4・5を、`add-type` を押して追加の画面で曜日を選ぶ形に直す。流れの中で「5種類ある曜日の［＋］が押せない」を確かめていた所は、「保存のときに案内が出る」確かめに置き換える。（FR1〜FR3）
- [x] 印刷のプレビュー（`@media print`）に追加ボタンが写らないことを、通しのテストの印刷の確かめに1行足す。（NFR1）

### Step 12: 全体の確かめ
- [x] `npm run format:check && npm run lint && npm run typecheck && npm run test:unit && npm run test:coverage && npm run build && npm run size && npm run test:e2e` がすべて通ることを確かめる。行カバレッジ 80%・大きさ 200KB の上限は変えない。（NFR3、NFR4）

### Step 13: 記録
- [x] `code-summary.md` と `traceability.json` を書く。

## 要件と手順の対応

| 要件 | 手順 |
| --- | --- |
| FR1.1 | Step 8・9（WeekdayCalendar・CalendarScreen）、Step 11 |
| FR1.2 | Step 8・9（CalendarScreen の並び） |
| FR1.3 | Step 6・7、Step 8・9（AddTypeButton） |
| FR2.1 | Step 3・4、Step 8・9（TypeEditor・CalendarScreen） |
| FR2.2 | Step 3・4、Step 8・9（TypeEditor） |
| FR3.1 | Step 3・4、Step 8・9（AddTypeButton・CalendarScreen） |
| FR3.2 | Step 3・4、Step 8・9（CalendarScreen）、Step 11 |
| FR4.1 | Step 8・9（CalendarScreen） |
| FR4.2 | Step 6・7、Step 8・9（CalendarScreen） |
| NFR1 | Step 9（スタイル）、Step 11 |
| NFR2 | Step 8・9（AddTypeButton） |
| NFR3 | Step 12（保存の部品に触れない。既存の保存のテストが通る） |
| NFR4 | Step 2、Step 12 |
