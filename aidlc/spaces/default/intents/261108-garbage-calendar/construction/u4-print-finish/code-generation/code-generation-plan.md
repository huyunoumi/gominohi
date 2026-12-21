# コードを作る計画（code-generation-plan） — U4 印刷の仕上げ（u4-print-finish）

## Summary

- Builds: 一覧表のタイトル入力（30文字、0.5秒の区切り・欄を離れたとき・印刷の前に自動で保存）、印刷を押した操作の中での同期の印刷、白黒でも見分けられる印刷の見た目、スマートフォンの印刷の案内
- Touches: `src/domain/`（新しく printTitle.ts・PrintSheetModel.ts、model/types.ts）、`src/i18n/messages.ts`、`src/ui/`（新しく TitleInput・MobilePrintHint、PrintPanel・CalendarScreen・PrintSheet を変える）、`src/styles/app.css`、`e2e/u4-print-finish.spec.ts`、`package.json` の `test:e2e`、`.github/pull_request_template.md`、`docs/deployment.md`
- Tests: 単体と画面の部品のテスト 約60件を足す（Vitest・React Testing Library）、通しのテスト 5本 × 2ブラウザ（Playwright）

参照：
- U4 の設計
  - `construction/u4-print-finish/functional-design/`（entities.md・rules.md・functional-spec.md・frontend-components.md）
  - `nfr-requirements/`
  - `nfr-design/`（performance-design.md・security-design.md・logical-components.md）
  - `infrastructure-design/`（infrastructure-specification.md・cicd-pipeline.md・monitoring-design.md）
- 約束 `inception/contract-design/contract-summary.md`（C1 の PrintSheet、C4 の clearTitle）
- 作業単位 `inception/units-generation/unit-of-work.md`・`unit-of-work-story-map.md`、要件 `inception/requirements-analysis/requirements.md`
- U2 の計画 `construction/u2-type-customization/code-generation/code-generation-plan.md`（層の分け方とテストの土台をそのまま使う）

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

U1・U2 と同じ当てはめ方です。

| Contract の層 | このページでの層 | フォルダ |
|---|---|---|
| Data model / database behavior | データの形と確かめ。タイトルの整え（改行・前後の空白）と確かめ（型・UTF-16 の1000・30文字） | `src/domain/printTitle.ts`・`src/domain/model/types.ts` |
| Repository / data access | 保存の層は**変えない**（`printTitle` の区分は U1 からあり、形の確かめ `sectionShapeOk` もそのまま。security-design 3）。ここでは、壊れたタイトルで全区分が初期値になる今の動き（U1 の BR4.3）を、テストで固定するだけ | `src/storage/`（テストだけ） |
| Business logic | 決まりの層。タイトルの持ち主 PrintSheetModel（title・revision・setTitle・clearTitle・loadSection・print）と、文言の表 | `src/domain/PrintSheetModel.ts`・`src/i18n/` |
| API / endpoint | **当てはまらない**。サーバーも外部との通信もない（project.md の決まり）。U1 と同じ | — |
| Frontend behavior | 画面の部品。新しく TitleInput・MobilePrintHint を作り、PrintPanel・CalendarScreen・PrintSheet を変える | `src/ui/` |

カバレッジ 80% の対象は U1 と同じ `src/domain/`・`src/storage/`・`src/i18n/` です。`printTitle.ts` と `PrintSheetModel.ts` を `src/domain/` に置くので、そのまま対象に入ります。`vitest.config.ts` の `thresholds.lines: 80` は変えません。

## 既存のファイルの扱い

- 次のファイルは変えない：`.gitignore`・`README.md`・`LICENSE`・`.mcp.json`、`vercel.json`、`.github/workflows/`、`src/storage/SettingsStorage.ts`。
- `src/ui/PrintSheet.tsx` の `createPrintSheet`・`PrintSheetModel`・`TITLE_MAX_LENGTH` は、`src/domain/PrintSheetModel.ts`・`src/domain/model/types.ts` に移す。`PrintSheet.tsx` には画面の部品だけを残す。複製は作らない。
- `src/ui/PrintSheet.test.tsx` の `createPrintSheet` のテストは、`src/domain/PrintSheetModel.test.ts` に移す。
- 保存の形（schemaVersion 1）は変えない。

## 手順

### Step 1: 作りの骨組みの確認

- [x] U1・U2 の作り（`package.json`・設定ファイル・フォルダの分け方）をそのまま使い、新しい依存部品は入れない（NFR8.3）。`flushSync` は今の `react-dom` を使う
- [x] `package.json` の `test:e2e` に `e2e/u4-print-finish.spec.ts` を足す（NFR9.8）。ファイルは Step 15 で作る。`test:unit`・`test:coverage` の対象は変えない
- ストーリー：全体の土台

### Step 2: テストの道具の確認と、この作業単位のコマンドの記録

- [x] U1 の `vitest.config.ts`・`playwright.config.ts` をそのまま使う
- [x] Red の前に、`unit-test-instructions.md` の手順0のコマンド（既存の `src/ui/PrintSheet.test.tsx` を名指し）が動くことを確かめる
- ストーリー：US6.6（テストの土台）

### Step 3: データの形と確かめ — Red

- [x] `src/domain/printTitle.test.ts`（新しく）を書き、失敗することを記録する
  - `normalizeTitle`：`\r`・`\n`・`\r\n`・` `・` ` を除く。前後の半角・全角の空白を除く。中の空白は残す
  - `checkTitle`：次の値で確かめる
    - 30文字ちょうどは ok、31文字は TITLE_TOO_LONG
    - 前後に空白のある30文字は ok で、整えた値になる
    - 改行を含む値は ok で、改行を除いた値になる
    - 空白だけは ok で空になる
    - 家族の絵文字30個（330 単位）は ok
    - UTF-16 でちょうど1000（整えると30文字以下になる値）は ok、1001 は TITLE_TOO_LONG
    - 前後に1000を超える空白があり、整えれば1文字になる値は TITLE_TOO_LONG（整える前に `.length` で弾く）
    - 1MB の文字列は TITLE_TOO_LONG
    - 数値・null・配列・オブジェクトは SHAPE_INVALID
  - `src/domain/model/types.test.ts`：`TITLE_MAX_LENGTH` が30、`TITLE_RAW_MAX_UTF16` が1000（`NAME_RAW_MAX_UTF16` と同じ値）
- ストーリー：US5.2（タイトル）

### Step 4: データの形と確かめ — Green

- [x] `src/domain/model/types.ts` に `TITLE_MAX_LENGTH`・`TITLE_RAW_MAX_UTF16` を置く
- [x] `src/domain/printTitle.ts`（新しく）に `normalizeTitle`・`checkTitle` を、テストが通るだけ作る。数え方は U2 の `countGraphemes` を使う
- ストーリー：US5.2

### Step 5: データの形と確かめ — Refactor

- [x] テストを通したまま整える
- ストーリー：同上

### Step 6: 保存の層（起動の流れ）— Red

- [x] `src/ui/CalendarScreen.test.tsx` に足し、失敗することを記録する（保存の層のコードは変えないので、今の動きを固定するテスト。U4 の読み込みの処理に差し替えたあとで失敗しないことを確かめる）
  - 31文字のタイトルを持つ保存データで起動すると、全区分が初期値になり、読めなかった知らせが出て、画面が止まらない（NFR7.8、U1 の BR4.3）
  - 数値のタイトルでも同じ（保存の層の `sectionShapeOk` が弾く）
  - 前後に空白のある30文字と、改行を含むタイトルは読めて、見出しは整えた値になる
  - 記録（`console.warn`・`console.error`）に、目印のタイトル `秘密のタイトルXYZ…` の文字が出ない（NFR5.9）
- ストーリー：US5.2・US6.1

### Step 7: 保存の層（起動の流れ）— Green

- [x] Step 9〜10 の PrintSheetModel を使うように、`CalendarScreen.tsx` の起動の流れ（`startUp`）の取り込み先を変える。流れそのもの（区分ごとの確かめ、1つでも合わなければ全体を初期値にする）は変えない
- ストーリー：同上

### Step 8: 保存の層（起動の流れ）— Refactor

- [x] テストを通したまま整える
- ストーリー：同上

### Step 9: 決まりの層 — Red

- [x] 次のテストを書き（足し）、失敗することを記録する
  - `src/domain/PrintSheetModel.test.ts`（新しく、`src/ui/PrintSheet.test.tsx` の `createPrintSheet` のテストを移して足す）
    - 最初は `title()` が空、`revision()` が0
    - `setTitle` は整えた値を持ち、revision を1上げる。31文字は TITLE_TOO_LONG で、値も revision も変えない
    - `clearTitle` は空にして revision を上げ、いつも ok（C4。保存は呼ばない）
    - `loadSection(undefined)` は空で ok
    - `loadSection(null)`・数値は SHAPE_INVALID で空
    - `loadSection` の31文字は TITLE_TOO_LONG で空
    - `loadSection` はどの場合も revision を上げる（BR1.6）
    - `print()` は渡した関数を1回呼ぶ。決まりの層の中で `window` に触れない
  - `src/i18n/messages.test.ts`：`print.titleLabel`・`print.titlePlaceholder`・`print.titleCount`・`print.mobileHint` に日本語と英語がある。例の文字が個人の情報（番地・人名・電話・メール）を促さない。`print.titleCount` の差し込みで「n/30」になる
- ストーリー：US5.1・US5.2

### Step 10: 決まりの層 — Green

- [x] `src/domain/PrintSheetModel.ts`（新しく）：`createPrintSheet(printFn)` を移し、`revision`・`clearTitle` を足す。`setTitle`・`loadSection` は `checkTitle` を使う
- [x] `src/i18n/messages.ts` に U4 の文言4つを足す
- ストーリー：同上

### Step 11: 決まりの層 — Refactor

- [x] テストを通したまま整える。カバレッジの数字を見て、`printTitle.ts`・`PrintSheetModel.ts` が報告に出ていて、決まりの層が 80% 以上であることを確かめる
- ストーリー：同上

### （API／通信の層は当てはまらないため、手順を置きません。理由は「層の対応」のとおり）

### Step 12: 画面の部品 — Red

- [x] React Testing Library で次のテストを書き（足し）、失敗することを記録する。時計は `vi.useFakeTimers` を使う

`src/ui/TitleInput.test.tsx`（新しく）
- ラベル「タイトル（任意・30文字まで）」で欄が取れる。文字数「n/30」が `aria-describedby` で結び付いている（NFR4.9）
- 属性が `autocomplete="off"`・`spellcheck="false"`・`autocapitalize="off"`・`autocorrect="off"` で、`name` がない（NFR5.7）
- 31文字目は入らない。貼り付けは先頭30文字。改行は取り除く
- 変換中は切らず、確定で切る（Chrome の順番で `compositionend` の前に `input` が来る場合を含む）
- 1文字入れた直後（時計を進めずに）文字数が変わる（NFR3.8）

`src/ui/PrintPanel.test.tsx`（新しく）
- 0.4秒では `onSaveTitle` を呼ばない。0.5秒で1回だけ呼ぶ。続けて入れると、最後の入力から0.5秒後に1回
- 変換中は時計をかけない
- 欄を離れたら、すぐ1回保存する
- 同じ値はもう一度書かない。ただし前回が失敗なら、同じ値でも書く（NFR7.9）
- 印刷を押すと、次の順番で同期に進む：時計を止める → 未保存なら `onSaveTitle` → `onPrint`（NFR3.9）
- 保存に失敗しても `onPrint` を呼ぶ
- 返された revision を覚え、そのあとの描き直しで欄の文字を上書きしない
- 外から revision が上がると、時計を止めて欄を置き換える。そのあと時計を1秒進めても保存しない（NFR7.10、clearTitle のあと）
- 部品が消えると時計を止める

`src/ui/MobilePrintHint.test.tsx`（新しく）
- 案内の文（`print-mobile-hint`）を出す。言語で文が変わる
- 見せる・隠すはスタイル（767.98px 以下）なので、ここでは描くことだけを確かめる

`src/ui/PrintSheet.test.tsx`
- タイトルが空なら見出しはサービス名（表示中の言語）、あれば整えた値（BR1.2）
- `<img src=x onerror=alert(1)>`・`<b>燃</b>` のタイトルが文字として出て、img・b の要素が作られない（NFR6.6）

`src/ui/CalendarScreen.test.tsx`
- 入力 → 0.5秒 → 保存領域に書かれる → 開き直すと欄と見出しに出る
- 印刷を押すと、印刷の関数の偽物の中で読んだ見出しが新しいタイトルで、偽物が1回呼ばれる（`flushSync`、NFR3.9）
- 書き込みが失敗する保存領域でも、知らせが出て、欄の文字が残り、印刷の関数が呼ばれる。次に欄を離れると、同じ値で書き込みがもう一度呼ばれる（NFR7.9）
- 記録にタイトルの文字が出ない（NFR5.9）
- ストーリー：US5.1〜US5.4

### Step 13: 画面の部品 — Green

- [x] `src/ui/TitleInput.tsx`・`MobilePrintHint.tsx`（新しく）を作る
- [x] 次の部品を変える
  - `src/ui/PrintPanel.tsx`：タイトル欄・時計・印刷の流れ。props は language・title・titleRevision・`onSaveTitle(title) => { result, revision }`・onPrint
  - `src/ui/CalendarScreen.tsx`：PrintSheetModel を決まりの層から使う。表示用の写し（title・revision）を持つ。`onSaveTitle` は `setTitle` → `storage.save('printTitle', …)` → 写しの更新。印刷は `flushSync` で写しを読み直してから `printSheet.print()`
  - `src/ui/PrintSheet.tsx`：画面の部品だけにする
- [x] `src/styles/app.css` を変える
  - `.print-panel` の中を縦並び・幅100%にする。欄とボタンは 44px 以上
  - 案内は 767.98px 以下だけ見せる
  - 印刷で `.print-panel`・`.notice`・`.modal-backdrop`・`[data-testid="print-mobile-hint"]` を隠す
  - `.print-sheet .type-dot { border: 0.5pt solid #555 }`、`.print-sheet .type-dot__emoji { font-size: 11pt }`
  - `zoom` や `transform: scale` は使わない
- [x] 押せる部品には frontend-components.md の `data-testid`（`title-input`・`title-count`・`print-mobile-hint`）を付ける
- ストーリー：同上

### Step 14: 画面の部品 — Refactor

- [x] テストを通したまま整える。読み上げの名前、Tab の順、`flushSync` の警告がテストの出力に出ていないことを見直す
- ストーリー：同上

### Step 15: 通しのテスト（Playwright）

- [x] `e2e/u4-print-finish.spec.ts`（新しく、Chromium・WebKit）を作る。印刷を押す前に `window.print` を何もしない関数に差し替える
  - 流れ1：タイトルを入れる → 0.5秒待つ → 開き直す → 欄に残る → 印刷の見た目（`emulateMedia({ media: 'print' })`）で、見出しにタイトルが出る。画面の部品（操作の領域・知らせ・小窓・案内）は見えない
  - 流れ2：上限のデータ（20種類、ある曜日に5種類、長い名前、30文字のタイトル）で、次のことを確かめる
    - Chromium：`page.pdf({ format: 'A4', landscape: true })` が1ページ
    - WebKit：`.print-sheet` の高さが 190mm 以下
    - 両方：計算後の文字の大きさが 10pt 以上、印刷の色の丸の枠線が 0.5pt（NFR1.4・NFR4.8）
  - 流れ3：幅 320px でページの幅が画面の幅を超えない。タイトル欄・印刷ボタンが 44px 以上。案内は 320px で見え、1280px で見えない（NFR2.3）
  - 流れ4：`<img src=x onerror=alert(1)>` のタイトルで開き直しても、`dialog` の出来事が0件、CSP の違反が0件（NFR6.6）
  - 流れ5：流れ1の操作の間、自分のアドレス以外への通信が0件（NFR5.8）
- ストーリー：US5.1〜US5.4・US6.6

### Step 16: 環境とビルドの設定

- [x] `vercel.json`・`.github/workflows/ci.yml`・`post-deploy.yml` は変えない（infrastructure-specification.md）
- [x] `.github/pull_request_template.md` に「印刷の見た目を変えたか／変えたなら実機の印刷の確かめの結果（未確認の環境も書く）」の確認欄を足す（cicd-pipeline.md）
- [x] `npm run size` で、200KB 以内であることを確かめる（NFR3.10）
- [x] 通しのテストの結果で、U4 の spec が Chromium と WebKit の両方で実行されたことを確かめる（cicd-pipeline.md の完了条件）
- ストーリー：US6.6・NFR3・NFR9

### Step 17: 文書と対応表

- [x] `docs/deployment.md` に「公開前の印刷の確かめ」を足す（cicd-pipeline.md の手順0〜5：開き方、パソコン4種、白黒、iPhone、Android、結果の書き方）
- [x] `code-summary.md`・`traceability.json`・`source-manifest.json` を書く
- ストーリー：US5.4・US6.6

## ストーリーと手順の対応

| ストーリー | 手順 |
|---|---|
| US5.1 A4 横1枚の印刷・PDF（U4 は仕上げと1枚に収まる確かめ） | Step 9〜15 |
| US5.2 一覧表のタイトル | Step 3〜15 |
| US5.3 白黒でも見分けられる | Step 13〜15 |
| US5.4 スマートフォンからの印刷 | Step 12〜17 |

## Assumptions & Open Questions

- [assumption] ストーリーの番号は unit-of-work-story-map.md の U4 の行（US5.1 の仕上げ・US5.2 タイトル・US5.3 白黒・US5.4 スマートフォン）のとおり。
- [assumption] 「最初の状態に戻す」の画面（clearTitle を呼ぶ側）は U3 で作る。U4 では clearTitle と、revision が外から変わったときの PrintPanel の動きまでを作ってテストする。
- [assumption] コードは手元で作り、手元でテストとビルドが通るところまでをこの段階で行う。コミットとプッシュは本人が頼んだときだけ行う。
