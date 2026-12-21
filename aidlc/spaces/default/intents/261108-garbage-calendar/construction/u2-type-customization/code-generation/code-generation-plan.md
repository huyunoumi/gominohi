# コードを作る計画（code-generation-plan） — U2 種類のカスタマイズ（u2-type-customization）

## Summary

- Builds: 種類の追加（各曜日の［＋］）・削除・名前／アイコン（線画13個・絵文字30個）／色の変更、第1〜第5週のルール、確認の小窓と小窓の土台（ModalFrame）
- Touches: `src/domain/`（model の types・icons・emoji・graphemes、WeeklyArrangement、editorDraft）、`src/storage/`（読み込みの確かめ）、`src/i18n/messages.ts`、`src/ui/`（新しく ModalFrame・ConfirmDialog・NameInput・IconPicker・ColorPicker、既存の画面の部品に足す）、`src/styles/app.css`、`e2e/u2-type-customization.spec.ts`、`eslint.config.js`、`package.json` の `test:e2e`、`.github/pull_request_template.md`、`docs/`
- Tests: 単体と画面の部品のテスト 約110件を足す（Vitest・React Testing Library）、通しのテスト 5本 × 2ブラウザ（Playwright）

参照：
- U2 の設計 `construction/u2-type-customization/functional-design/`（entities.md・rules.md・functional-spec.md・frontend-components.md）、`nfr-requirements/`、`nfr-design/`（performance-design.md・security-design.md・logical-components.md）、`infrastructure-design/`（infrastructure-specification.md・cicd-pipeline.md・monitoring-design.md）
- 約束 `inception/contract-design/contract-summary.md`（C1〜C3）
- 作業単位 `inception/units-generation/unit-of-work.md`・`unit-of-work-story-map.md`、要件 `inception/requirements-analysis/requirements.md`
- U1 の計画 `construction/u1-walking-skeleton/code-generation/code-generation-plan.md`（層の分け方とテストの土台をそのまま使う）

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

U1 と同じ当てはめ方です。

| Contract の層 | このページでの層 | フォルダ |
|---|---|---|
| Data model / database behavior | データの形と確かめ（アイコンの記号の一覧 43個、線画と絵文字の表、書記素の数え方、下書きの確かめ） | `src/domain/model/` |
| Repository / data access | 保存の層（読み込みの確かめ：知らないアイコン・長すぎる名前・`__proto__` など） | `src/storage/`・`src/domain/model/parseGarbageTypes.ts` |
| Business logic | 決まりの層（WeeklyArrangement の31通りの週の印と確認の文、editorDraft、GarbageCatalog の add・remove を画面から使う形、文言の表） | `src/domain/`・`src/i18n/` |
| API / endpoint | **当てはまらない**。サーバーも外部との通信もない（project.md の決まり）。U1 と同じ | — |
| Frontend behavior | 画面の部品（新しく ModalFrame・ConfirmDialog・NameInput・IconPicker・ColorPicker、足すものは CalendarScreen・WeekdayCalendar・TypeBadge・TypeEditor・ScheduleInput） | `src/ui/` |

カバレッジ 80% の対象は U1 と同じ `src/domain/`・`src/storage/`・`src/i18n/` です。`vitest.config.ts` の `thresholds.lines: 80` は変えません。

## 既存のファイルの扱い

- `.gitignore`・`README.md`・`LICENSE`・`.mcp.json`：変えない。
- U1 で作ったファイル（このワークで作ったもの）は、その場で書き換える。複製は作らない。
- `src/domain/model/validateDraft.ts` の `countCharacters` は消し、`model/graphemes.ts` の `countGraphemes` に置き換える（security-design.md）。
- 保存の形（schemaVersion 1）は変えない。U1 だけの版は公開しないため（entities.md）。

## 手順

### Step 1: 作りの骨組みの確認

- [x] U1 の作り（`package.json`・設定ファイル・フォルダの分け方）をそのまま使い、新しい部品は入れない（tech-stack-decisions.md：依存の追加なし）
- [x] `package.json` の `test:e2e` を `playwright test e2e/u1-walking-skeleton.spec.ts e2e/u2-type-customization.spec.ts` に変える（NFR9.5）。ファイルは Step 15 で作る
- [x] `package.json` の `test:unit` の対象に `src/lint` を足す（Step 16 のテスト）。`test:coverage` の対象は変えない
- ストーリー：全体の土台

### Step 2: テストの道具の確認と、この作業単位のコマンドの記録

- [x] U1 の `vitest.config.ts`・`playwright.config.ts` をそのまま使う。`unit-test-instructions.md` の U2 のコマンド（下の Step で作るテストのファイルを名指し）が、Red の前に動くことを確かめる（まだないファイルを名指しすると「テストなし」で失敗するので、最初は既存の `src/domain/model/types.test.ts` を名指しして動くことを確かめる）
- ストーリー：US6.6（テストの土台）

### Step 3: データの形と確かめ — Red

- [x] 次のテストを書き（足し）、失敗することを記録する
  - `src/domain/model/types.test.ts`：`LINE_ICON_CODES` が13個、`EMOJI_ICON_CODES` が30個、重なりがなく、`ICON_CODES` が43個で entities.md の順。`isIconCode` は43個を受け、知らない記号・`__proto__`・`constructor` を受けない
  - `src/domain/model/icons.test.ts`：線画の表の鍵が `LINE_ICON_CODES` と同じ13個で、どれも部品がある
  - `src/domain/model/emoji.test.ts`（新しく）：絵文字の表の鍵が `EMOJI_ICON_CODES` と同じ30個、どれも空でない、決めた30個の文字の一覧と一致し、Unicode 11.0 より新しい絵文字（例：🪴・🪣・🪑）を含まない（NFR1.3）
  - `src/domain/model/graphemes.test.ts`（新しく）：「🧑‍🍳」「が（結合文字）」「🇯🇵」を1文字と数える、ふつうの文字、空、`Intl.Segmenter` がないときは UTF-16 の長さで数え、記録に1回だけ出す、読み込んだ時点では Segmenter を作らない（遅れて作る）
  - `src/domain/model/validateDraft.test.ts`：20書記素ちょうどは通る・21は `NAME_TOO_LONG`、空白だけは `NAME_EMPTY`、知らないアイコン → `ICON_UNKNOWN`、知らない色 → `COLOR_UNKNOWN`、第N週で週なし → `WEEK_NONE`、週0・週6、毎週なのに週がある、理由の記号の順
- ストーリー：US2.1・US2.2・US2.3・US3.2

### Step 4: データの形と確かめ — Green

- [x] `src/domain/model/types.ts`（`LINE_ICON_CODES`・`EMOJI_ICON_CODES`・`ICON_CODES`、`LineIconCode`・`EmojiIconCode`・`IconCode`）、`icons.ts`（`Record<LineIconCode, Icon>`、Tabler の部品を名前で取り込む）、`emoji.ts`（新しく、`Record<EmojiIconCode, string>`）、`graphemes.ts`（新しく、`countGraphemes`）、`validateDraft.ts`（`countGraphemes` を使う）を、テストが通るだけ作る
- ストーリー：US2.1・US2.2・US2.3・US3.2

### Step 5: データの形と確かめ — Refactor

- [x] テストを通したまま整える。`isIconCode` は配列の `includes` のまま（`in` を使わない。`__proto__` を通さないため）
- ストーリー：同上

### Step 6: 保存の層 — Red

- [x] `src/domain/model/parseGarbageTypes.test.ts`・`src/storage/SettingsStorage.test.ts` に足し、失敗することを記録する
  - 絵文字の記号・新しい線画の記号の種類を読める、知らない記号 → `CONTENT_INVALID`
  - 名前が UTF-16 で200を超える → 書記素を数える前に `CONTENT_INVALID`（粗い上限）
  - 名前に `__proto__`・`constructor`・`<img onerror>` を含むデータ、種類の id が `__proto__`、21個以上、1つの曜日に6種類、週が重なる → 種類の区分だけ初期値で開き、ほかの区分は残る（NFR7.4）
  - 第N週の種類を保存して読み直すと同じ（週の並びは小さい順）
  - 記録に名前・保存データの中身が出ない
- ストーリー：US2.1・US2.2・US3.2・US6.1

### Step 7: 保存の層 — Green

- [x] `parseGarbageTypes.ts`（`itemProblem` の中で、`draftCodes` より前に UTF-16 の粗い上限を確かめる。記号の一覧は `ICON_CODES` を読む）
- ストーリー：同上

### Step 8: 保存の層 — Refactor

- [x] テストを通したまま整える
- ストーリー：同上

### Step 9: 決まりの層 — Red

- [x] 次のテストを書き（足し）、失敗することを記録する
  - `src/domain/WeeklyArrangement.test.ts`：第1〜第5週の31通りすべての週の印（例：「第1・3・5」）、毎週は印なし、確認の文（例：「確認：第2・4週の金曜日」）、未選択なら「確認：まだ選ばれていません」、複数の曜日
  - `src/domain/editorDraft.test.ts`（新しく）：add の下書きの初期値（押した曜日・毎週・最初の線画・最初の色）、edit の下書きは種類から作る、毎週に切り替えても週を覚えていて第N週に戻すと戻る、変更ありの判定は曜日と週を集合として比べる（並びの違いは変更でない）、名前の前後の空白
  - `src/domain/GarbageCatalog.test.ts`：add は追加した順の最大＋1（最初は0）、20種類で `TYPE_LIMIT`、選んだ曜日に5種類で `WEEKDAY_FULL`、remove のあと同じ id で update → `TYPE_NOT_FOUND`、validate は editingId なしで `TYPE_LIMIT` を返す（functional-spec の流れ A）
  - `src/i18n/messages.test.ts`：U2 の文言（見出し・ボタン・確認の小窓・理由・線画13個と絵文字の名前・色の名前）に日本語と英語の両方がある、差し込みは文字をつなぐだけで、`<script>` を含む名前がそのまま文字として出る
- ストーリー：US2.4・US2.5・US3.2・US4.1

### Step 10: 決まりの層 — Green

- [x] `src/domain/WeeklyArrangement.ts`（週の印と確認の文）、`src/domain/editorDraft.ts`（新しく）、`src/domain/GarbageCatalog.ts`（必要なら add・remove の窓口を整える）、`src/i18n/messages.ts`（U2 の文言）
- ストーリー：同上

### Step 11: 決まりの層 — Refactor

- [x] テストを通したまま整える。カバレッジの数字を見て、決まりの層と保存の層が 80% 以上であることを確かめる
- ストーリー：同上

### （API／通信の層は当てはまらないため、手順を置きません。理由は「層の対応」のとおり）

### Step 12: 画面の部品 — Red

- [x] React Testing Library で次のテストを書き（足し）、失敗することを記録する
  - `src/ui/ModalFrame.test.tsx`（新しく）：`document.body` に描く、開いている間 `#root` が inert、Tab が中に閉じ込められる（最後 → 最初、Shift+Tab で最初 → 最後）、Escape で閉じる知らせ、閉じたら inert を外す、小窓の上に小窓を重ねたとき後ろから順に外す
  - `src/ui/ConfirmDialog.test.tsx`（新しく）：役割 alertdialog、開いたら「やめる」を指す、Escape・外側を押すと「やめる」と同じ、閉じると開く前の場所を指す、名前は文字として出る
  - `src/ui/NameInput.test.tsx`（新しく）：「n/20」、21文字目は入らない、貼り付けは先頭20文字、変換中は切らず確定で切る、改行を取り除く、理由の文と aria-invalid・aria-describedby
  - `src/ui/IconPicker.test.tsx`（新しく）：2つのタブ（tablist）、絵文字の記号を選んでいれば絵文字のタブで開く、矢印キーでタブと選ぶものを移る、radiogroup と aria-checked、読み上げの名前、`import * as` を使っていない（線画は13個だけ描く）
  - `src/ui/ColorPicker.test.tsx`（新しく）：10色、選んだものに ✓、矢印キー、色の名前の読み上げ、自由な入力欄がない、選んだあとすぐ印が変わる（NFR3.6）
  - `src/ui/ScheduleInput.test.tsx`：毎週／第N週のラジオ、第N週のときだけ週のボタン（aria-pressed）、確認の文が aria-live で変わる、`WEEK_NONE` の理由
  - `src/ui/TypeEditor.test.tsx`：add の見出し「種類を追加」、edit の見出し、名前の欄を指して開く、保存で add／update、理由の場所（`TYPE_LIMIT`・`ICON_UNKNOWN` は保存のボタンの上）、最初の不正な欄を指す、変更ありで閉じると確認の小窓、変更なしならそのまま閉じる、削除 → 確認 → 削除して閉じ、その曜日の［＋］を指す、二度押しで1回だけ保存し、保存に失敗しても印が戻る（finally）、外側を押しても閉じない
  - `src/ui/WeekdayCalendar.test.tsx`：各曜日の［＋］（`add-<weekday>`）、20種類・5種類のとき押せず理由を見える文字で添える、読み上げ「金曜日にゴミを追加」
  - `src/ui/TypeBadge.test.tsx`：絵文字を色の丸の上に出す、アイコンは読み上げない、名前と週を読む
  - `src/ui/CalendarScreen.test.tsx`：［＋］→ 保存でカレンダーに増える、削除で減る、0件の案内、20種類の知らせ
  - 色の明るさの差（NFR4.1・NFR4.5）は U1 の `colors.test.ts` のまま通ることを確かめる
- ストーリー：US2.1〜US2.5・US3.2・US4.1

### Step 13: 画面の部品 — Green

- [x] `src/ui/ModalFrame.tsx`・`ConfirmDialog.tsx`・`NameInput.tsx`・`IconPicker.tsx`・`ColorPicker.tsx`（新しく）、`TypeEditor.tsx`・`ScheduleInput.tsx`・`WeekdayCalendar.tsx`・`TypeBadge.tsx`・`TypeDot.tsx`・`CalendarScreen.tsx`（足す）、`src/styles/app.css`（幅 768px の切り替え、編集画面はスマートフォンで全面・パソコンで 560px、確認の小窓は 400px、ボタンは 44px 以上、320px の幅で折り返す）。押せる部品には frontend-components.md の `data-testid` を付ける
- ストーリー：同上

### Step 14: 画面の部品 — Refactor

- [x] テストを通したまま整える。読み上げの名前、Tab の順、見出しの階層を見直す
- ストーリー：同上

### Step 15: 通しのテスト（Playwright）

- [x] `e2e/u2-type-customization.spec.ts`（新しく、Chromium・WebKit）
  - 流れ1：金曜日の［＋］→ 名前・絵文字・色・第2・4週を選んで保存 → カレンダーに「第2・4」の印で出る（保存から1秒以内、NFR3.4）→ 開き直しても残る → 一覧表に出る → 編集で削除 → 消える
  - 流れ2：上限：20種類で［＋］が押せず知らせが出る、5種類の曜日の［＋］が押せない
  - 流れ3：2つのタブで別々に保存して開き直すと、後に保存したほうが残り、壊れない（NFR7.6）
  - 流れ4：幅 320px・375px・1280px で編集画面が切れず、ボタンが 44px 以上、キーボードだけで追加して保存できる
  - 流れ5：操作の間、自分のアドレス以外への通信が0件、CSP の違反が0件
- ストーリー：US2.1〜US2.5・US3.2・US4.1・US6.6

### Step 16: 環境とビルドの設定

- [x] `eslint.config.js`：既存の `no-restricted-syntax` の配列に追記する（別の設定ブロックにすると U1 の禁止が置き換わって消えるため）。対象は `@tabler/icons-react` に対する `import * as`、文字列で書いた `import('@tabler/icons-react')`、`export * from '@tabler/icons-react'`
- [x] `src/lint/iconImportRules.test.ts`（新しく）：違反の例を ESLint の API で検査し、3つとも違反になり、名前での取り込みは通ることを確かめる
- [x] `vercel.json`・`.github/workflows/ci.yml`・`post-deploy.yml`：変えない（infrastructure-specification.md）
- [x] `.github/pull_request_template.md`（新しく）：「保存の形・値の範囲を変えたか／変えたなら戻し先の版での確かめの結果」の確認欄（cicd-pipeline.md）
- [x] `npm run size` で、線画を足しても 200KB 以内であることを確かめる（NFR3.5）
- ストーリー：US6.6・NFR3・NFR6・NFR9

### Step 17: 文書と対応表

- [x] `docs/third-party-assets.md`：足した線画8個の名前（Tabler Icons、MIT）と、絵文字は端末の文字で素材を持たないこと
- [x] `docs/deployment.md`：戻し方に、公開前の互換の確かめの手順（cicd-pipeline.md の5手順）を足す
- [x] `code-summary.md`・`traceability.json`・`source-manifest.json` を書く
- ストーリー：US2.2・US6.6

## ストーリーと手順の対応

| ストーリー | 手順 |
|---|---|
| US2.1 名前 | Step 3〜5・9〜15 |
| US2.2 アイコン | Step 3〜8・12〜17 |
| US2.3 色 | Step 3〜5・12〜15 |
| US2.4 「＋」での追加、追加した順 | Step 9〜15 |
| US2.5 削除 | Step 9〜15 |
| US3.2 第1〜第5週 | Step 3〜15 |
| US4.1 あらゆる組み合わせの週の印（U2 の部分） | Step 9〜15 |

## Assumptions & Open Questions

- [assumption] 足す線画8個の Tabler の部品の名前は entities.md のとおりで、作る時点で `@tabler/icons-react` の今の版にあることを確かめる。ないものは、意味の近い別の絵にして entities.md との違いを code-summary.md に書く。
- [assumption] ESLint の禁止を確かめるテスト（Step 16）は `src/lint/` に置き、`test:unit` の対象に足す。カバレッジの対象には入れない。
- [assumption] コードは手元で作り、手元でテストとビルドが通るところまでをこの段階で行う。コミットとプッシュは本人が頼んだときだけ行う。
