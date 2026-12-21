# コードを作る計画（code-generation-plan） — U3 言語と設定の守り（u3-language-and-safety）

## Summary

- Builds: ブラウザの言語での表示と言語の切り替え（日本語・英語、保存する）、「収集日は例です」の案内、保存できない・読み込めなかった・新しい版の警告のカード、壊れた内容を開いただけで消さない守り、「最初の状態に戻す」
- Touches: `src/i18n/`（新しく detectLanguage.ts、Localization.ts・messages.ts を変える）、`src/storage/SettingsStorage.ts`（`protected`）、`src/ui/`（新しく LanguageSwitch・NoticeList・NoticeCard・ResetButton・browserLanguages、CalendarScreen を変える）、`src/styles/app.css`、`src/test-setup.ts`、`playwright.config.ts`、`package.json` の `test:e2e`、`e2e/u3-language-and-safety.spec.ts`、既存のテストの直し
- Tests: 単体と画面の部品のテスト 約70件を足す（Vitest・React Testing Library）、通しのテスト 7本 × 2ブラウザ（Playwright）

参照：
- U3 の設計
  - `construction/u3-language-and-safety/functional-design/`（entities.md・rules.md・functional-spec.md・frontend-components.md）
  - `nfr-requirements/`
  - `nfr-design/`（performance-design.md・security-design.md・logical-components.md）
  - `infrastructure-design/`（infrastructure-specification.md・cicd-pipeline.md・monitoring-design.md）
- 約束 `inception/contract-design/contract-summary.md`（C1 の Localization・SettingsStorage・GarbageCatalog.resetToDefaults、C4 の clearTitle、reset_flow、新しい版の読み取り専用）
- 決定 `inception/domain-design/decisions.md`（ADR-006・ADR-007）
- 作業単位 `inception/units-generation/unit-of-work.md`・`unit-of-work-story-map.md`、要件 `inception/requirements-analysis/requirements.md`
- U4 の計画 `construction/u4-print-finish/code-generation/code-generation-plan.md`（層の分け方とテストの土台をそのまま使う）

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

U1・U2・U4 と同じ当てはめ方です。

| Contract の層 | このページでの層 | フォルダ |
|---|---|---|
| Data model / database behavior | データの形と判定。ブラウザの言語の判定（`detectLanguage`） | `src/i18n/detectLanguage.ts` |
| Repository / data access | 保存の層。守りの状態 `protected`（unreadable・reportUnreadable で true、書き込みの成功で false） | `src/storage/SettingsStorage.ts` |
| Business logic | 文言の層。Localization の `fallback`・表示の言語・`setLanguage`・`loadSection`、U3 の文言 | `src/i18n/Localization.ts`・`messages.ts` |
| API / endpoint | **当てはまらない**。サーバーも外部との通信もない（project.md の決まり）。U1 と同じ | — |
| Frontend behavior | 画面の部品。新しく LanguageSwitch・NoticeList・NoticeCard・ResetButton を作り、CalendarScreen（起動の順・言語・カード・最初の状態に戻す）を変える | `src/ui/` |

カバレッジ 80% の対象は U1 と同じ `src/domain/`・`src/storage/`・`src/i18n/` です。`detectLanguage.ts` は `src/i18n/` に置くので、そのまま対象に入ります。`vitest.config.ts` の `thresholds.lines: 80` は変えません。

## 既存のファイルの扱い

- 次のファイルは変えない：`.gitignore`・`README.md`・`LICENSE`・`.mcp.json`、`vercel.json`、`.github/workflows/`、`index.html`、`scripts/post-deploy-check.mjs`。
- 保存の形（schemaVersion 1）と区分の中身は変えない。
- U1 の BR4.5 の短い失敗の知らせ（`save-failed`）は、U3 から警告のカードに置き換える（U3 の BR3.4）。それを確かめている既存のテスト（`CalendarScreen.test.tsx` の U2・U4 の部分、U1・U2 の通しのテスト）は、カードを確かめる形に直す。`SavedToast` の「保存しました」は残す。
- 既存のテストは日本語の文言を確かめているので、`src/test-setup.ts` で `navigator.languages` を `['ja-JP']` に固定し、`playwright.config.ts` の `use` に `locale: 'ja-JP'` を置く（infrastructure-design の cicd-pipeline.md）。
- `package.json` の `test:e2e` は `playwright test`（e2e/ の全体）にする。

## 手順

### Step 1: 作りの骨組みの確認

- [x] U1・U2・U4 の作り（`package.json`・設定ファイル・フォルダの分け方）をそのまま使い、新しい依存部品は入れない（NFR8.4）
- [x] `package.json` の `test:e2e` を `playwright test` にする（NFR9.11）。`test:unit`・`test:coverage` の対象は変えない
- ストーリー：全体の土台

### Step 2: テストの道具の確認と、この作業単位のコマンドの記録

- [x] `src/test-setup.ts` に、`navigator.languages` を `['ja-JP']`、`navigator.language` を `'ja-JP'` に固定する処理を足す（既存のテストの日本語の前提を保つ）
- [x] `playwright.config.ts` の `use` に `locale: 'ja-JP'` を足す
- [x] Red の前に、`unit-test-instructions.md` の手順0のコマンドで、既存の全テストが通ったままであることを確かめる
- ストーリー：US6.6（テストの土台）

### Step 3: データの形と判定 — Red

- [x] `src/i18n/detectLanguage.test.ts`（新しく）を書き、失敗することを記録する
  - `[]` → `en`、`['ja']` → `ja`、`['ja-JP']` → `ja`、`['JA']` → `ja`、`['en-US']` → `en`、`['fr', 'ja']` → `en`（先頭だけを見る）、`['jav']` → `en`（`ja` か `ja-` で始まるものだけ）
- ストーリー：US1.3

### Step 4: データの形と判定 — Green

- [x] `src/i18n/detectLanguage.ts`（新しく）を、テストが通るだけ作る
- ストーリー：US1.3

### Step 5: データの形と判定 — Refactor

- [x] テストを通したまま整える
- ストーリー：同上

### Step 6: 保存の層 — Red

- [x] `src/storage/SettingsStorage.test.ts` に足し、失敗することを記録する
  - 最初は `status().protected` が false
  - 壊れた JSON・版の番号が読めない値で `load()` すると true
  - `reportUnreadable` で true
  - 保護中に `save` が成功すると false、`unreadable` は true のまま
  - 保護中に書き込みが失敗すると true のまま
  - 新しい版（`readOnly`）では `protected` は false のまま、`save` は `NEWER_VERSION_READ_ONLY`（U1 のまま）
  - 記録に保存内容の文字（秘密の印）が出ない（NFR5.11）
- ストーリー：US6.3

### Step 7: 保存の層 — Green

- [x] `src/storage/SettingsStorage.ts` に `protected` を足し、`status()` で返す
- ストーリー：US6.3

### Step 8: 保存の層 — Refactor

- [x] テストを通したまま整える
- ストーリー：同上

### Step 9: 文言の層 — Red

- [x] 次のテストを書き（足し）、失敗することを記録する
  - `src/i18n/Localization.test.ts`
    - `createLocalization({ fallback: 'en' })` の表示の言語は `en`、`sectionValue()` は null
    - `loadSection('ja')` で表示が `ja`、区分が `ja`
    - `loadSection(null)`・`undefined` で表示は `fallback`、区分は null
    - `loadSection('fr')`・`1`・`[]`・1000文字の文字列は `LANGUAGE_UNKNOWN`、区分は null、表示は `fallback`
    - `setLanguage('en')` で表示と区分が `en`。`setLanguage('xx')` は `LANGUAGE_UNKNOWN` で何も変えない
    - `text`・`messageFor` が表示の言語の文言を返す
  - `src/i18n/messages.test.ts`：`language.label`・`notice.sampleSchedule`・`notice.storageUnavailable`・`notice.loadFailed`・`notice.newerVersion`・`notice.dismiss`・`reset.button`・`reset.confirm`・`reset.ok` に日本語と英語があり、文言が functional-design の frontend-components.md の表のとおり。差し込みの引数を持たない（NFR6.7）
- ストーリー：US1.2・US1.3・US6.2〜US6.5

### Step 10: 文言の層 — Green

- [x] `src/i18n/Localization.ts`：`createLocalization({ fallback })`、表示の言語は `saved ?? fallback`、`setLanguage` で両方を変える
- [x] `src/i18n/messages.ts` に U3 の文言を足す
- ストーリー：同上

### Step 11: 文言の層 — Refactor

- [x] テストを通したまま整える。カバレッジの数字を見て、`detectLanguage.ts` が報告に出ていて、決まり・保存・文言の層が 80% 以上であることを確かめる
- ストーリー：同上

### （API／通信の層は当てはまらないため、手順を置きません。理由は「層の対応」のとおり）

### Step 12: 画面の部品 — Red

- [x] React Testing Library で次のテストを書き（足し）、失敗することを記録する

`src/ui/LanguageSwitch.test.tsx`（新しく）
- ラベル「表示の言語」／「Language」で `select` が取れる。選択肢は「日本語」（`lang="ja"`）と「English」（`lang="en"`）
- 選ぶと `onChange` が選んだ言語で呼ばれる

`src/ui/NoticeCard.test.tsx`・`NoticeList.test.tsx`（新しく）
- info は `role="status"`、警告は `role="alert"`。文言は表示の言語
- 閉じるボタンの名前が「お知らせを閉じる」／「Close notice」、押すと `onDismiss`
- 出てもフォーカスが動かない
- 並び順は 保存できない → 読み込めなかった → 新しい版 → 案内

`src/ui/CalendarScreen.test.tsx`（起動の流れ：performance-design の「この手順のテスト」の6通り）
- 保存なし・`en-US` → 英語の表示と英語の初期名、案内、言語の区分の写しは null
- 言語 `en`・種類が不正・`ja-JP` → 英語の表示、英語の初期名、読み込めなかった警告、区分は `en`
- 言語 `fr`・`ja-JP` → 日本語、日本語の初期名、警告、区分は null
- 壊れた JSON・`en-US` → 英語、英語の初期名、警告
- 版 2・`en-US` → 英語、新しい版の警告
- 保存領域が使えない・`ja-JP` → 日本語、保存できない警告

`src/ui/CalendarScreen.test.tsx`（操作）
- 言語を切り替えると、選んだ直後に見出し・週の印・一覧表の空の見出しが変わり、`document.documentElement.lang` と `document.title` が変わる。種類の名前とタイトルは変わらない。区分に書かれ、「保存しました」が出る
- ブラウザの言語で `en` のとき「English」を選んでも、区分が null なら保存する
- 案内の × で案内が消え、`dismissed: true` が書かれる（「保存しました」は出ない）。種類の保存で案内が消え、種類と案内の区分が1回で書かれる。削除では消えない
- 壊れた内容で起動 → 警告のカードを閉じる → 書き込み0回・保存内容が元の文字列のまま。続けて種類を保存 → 書き込み1回、読み込めなかった警告が消える（NFR7.11）
- 版 2 で起動 → 種類の保存・言語の切り替え・最初の状態に戻す → 保存内容が変わらず、新しい版の警告が出る（閉じていても出し直す）（NFR7.12）
- 書き込みが失敗する保存領域 → 保存できない警告のカードが出る（閉じていても出し直す）。短い失敗の知らせ（`save-failed`）は出ない。表示は変えたとおり
- 最初の状態に戻す：確認が出る。やめる・Escape で書き込み0回、何も変わらない。戻すで初期の5種類（今の言語の名前）・タイトルが空・案内が出る・言語はそのまま・書き込み1回・「保存しました」
- 記録に秘密の印（種類の名前・タイトル）が出ない（NFR5.11）

既存のテストの直し
- `save-failed` を確かめている既存のテスト（U2・U4 の部分）を、警告のカード（`notice-warning-storage`）を確かめる形に直す
- ストーリー：US1.2・US1.3・US6.2〜US6.5

### Step 13: 画面の部品 — Green

- [x] `src/ui/browserLanguages.ts`（新しく、`readBrowserLanguages`）、`LanguageSwitch.tsx`・`NoticeCard.tsx`・`NoticeList.tsx`・`ResetButton.tsx`（新しく）を作る
- [x] `src/ui/CalendarScreen.tsx` を変える
  - `startUp` の順（performance-design の「起動の流れの新しい手順」1〜7）。ブラウザの言語は引数で受け取る（既定は `readBrowserLanguages()`）
  - 表示の言語の状態、`useEffect` で `lang` と `document.title`
  - カードの状態（entities.md の NoticeCards）、保存の結果での出し直し（BR3.4）、書き込みの成功で読み込めなかった警告を消す
  - 種類の保存で案内の区分も1回で書く（BR3.2）
  - 最初の状態に戻すの流れ（BR4.2、U2 の ConfirmDialog）
  - `save-failed` の知らせを出すのをやめる（成功の「保存しました」は残す）
- [x] `src/styles/app.css`：見出しの折り返し、カードの色（design-system-mapping のお知らせの色）と幅、閉じるボタン 44px、`select` 44px、戻すボタン、印刷でカードと戻すボタンと言語の切り替えを隠す
- [x] 押せる部品には frontend-components.md の `data-testid` を付ける
- ストーリー：同上

### Step 14: 画面の部品 — Refactor

- [x] テストを通したまま整える。読み上げの名前、Tab の順、効果の中の状態の更新（ESLint の `set-state-in-effect`）がないことを見直す
- ストーリー：同上

### Step 15: 通しのテスト（Playwright）

- [x] `e2e/u3-language-and-safety.spec.ts`（新しく、Chromium・WebKit）を作る。英語の流れは `test.use({ locale: 'en-US' })`
  - 流れ1：`en-US` で開く → 英語の見出しと初期名（Burnable など）と案内 → 日本語に切り替える → 1秒以内に見出しが変わる → 開き直しても日本語 → 種類の名前は英語のまま → 外への通信0件（NFR1.5・NFR3.11・NFR5.10）
  - 流れ2：`ja-JP` で開く → 日本語の表示と初期名
  - 流れ3：壊れた内容で開く → 読み込めなかった警告 → 警告を閉じて開き直す → 保存内容がそのまま → 種類を保存 → 上書きされ、警告が消える（NFR7.11）
  - 流れ4：版 2 の内容で開く → 新しい版の警告 → 種類を保存しても保存内容がそのまま（NFR7.12）
  - 流れ5：`addInitScript` で `Storage.prototype.getItem`・`setItem` を例外にして開く → 保存できない警告 → 種類を変えて表示が変わり、印刷の見た目でも出る（NFR7.15）
  - 流れ6：最初の状態に戻す → 確認 → 初期の5種類・空のタイトル・案内、言語はそのまま
  - 流れ7：幅 320px で、カードが出ていてもページの幅が画面の幅を超えない。言語の切り替えと閉じるボタンと戻すボタンが 44px 以上（NFR2.4。performance-design の6の作り方で4種類のカードすべてを測る）
- [x] 既存の U1・U2 の通しのテストで `save-failed` を確かめているところがあれば、カードを確かめる形に直す
- ストーリー：US1.2・US1.3・US6.2〜US6.5・US6.6

### Step 16: 環境とビルドの設定

- [x] `vercel.json`・`.github/workflows/`・`index.html` は変えない（infrastructure-specification.md）
- [x] `npm run size` で、200KB 以内であることを確かめる（NFR3.12）
- [x] 通しのテストの結果で、U3 の spec が Chromium と WebKit の両方で実行され、U1・U2・U4 の spec も通ったことを確かめる（cicd-pipeline.md の完了条件）
- ストーリー：US6.6・NFR3・NFR9

### Step 17: 文書と対応表

- [x] `code-summary.md`・`traceability.json`・`source-manifest.json` を書く
- ストーリー：全体

## ストーリーと手順の対応

| ストーリー | 手順 |
|---|---|
| US1.2 「収集日は例です」の案内 | Step 9〜15 |
| US1.3 ブラウザの言語での表示、英語名の初期値 | Step 3〜15 |
| US6.2 保存できないときの知らせ | Step 9〜15 |
| US6.3 壊れた内容の知らせと守り | Step 6〜15 |
| US6.4 最初の状態に戻す | Step 9〜15 |
| US6.5 言語の切り替え | Step 9〜15 |

## Assumptions & Open Questions

- [assumption] ストーリーの番号は unit-of-work-story-map.md の U3 の行（US1.2・US1.3・US6.2〜US6.5）のとおり。
- [assumption] コードは手元で作り、手元でテストとビルドが通るところまでをこの段階で行う。コミットとプッシュは本人が頼んだときだけ行う。
