# Developer Code Scan — gominohi（GOM-4、絞ったスキャン）

- 作業：`header-cleanup`（GOM-4）、リポジトリ `gominohi`、ブランチ `feature/top-align-cells`、コミット `2ec7dbd66b0ef227663ec91625874afa2905749f`
- 深さ：Minimal。テストとビルドは動かしていません（読んだだけ）。

## Developer Code Scan Results

### Scan Coverage
- **Analyzed deeply**:
  - src/ui/CalendarScreen.tsx
  - src/ui/CalendarScreen.test.tsx
  - src/ui/PrintPanel.tsx
  - src/ui/PrintPanel.test.tsx
  - src/ui/TitleInput.tsx
  - src/ui/TitleInput.test.tsx
  - src/ui/WeekdayCalendar.tsx
  - src/ui/WeekdayCalendar.test.tsx
  - src/i18n/messages.ts
  - src/i18n/messages.test.ts
  - src/styles/app.css
  - e2e/u4-print-finish.spec.ts
- **Skimmed only**: `src/ui/__fixtures__/screen.tsx`、`src/ui/LanguageSwitch.tsx`（`.visually-hidden` の前例）、`src/ui/PrintSheet.tsx`・`src/ui/PrintSheet.test.tsx`・`src/ui/TypeBadge.tsx`（GOM-2 の差分だけ）、`e2e/u1-walking-skeleton.spec.ts`・`e2e/u2-type-customization.spec.ts`・`e2e/u3-language-and-safety.spec.ts`・`e2e/u5-alignment.spec.ts`（見出し・領域名・ラベルを grep で見ただけ）、`index.html`、`docs/deployment.md`（grep だけ）
- **Left out**:
  - node_modules/
  - dist/
  - coverage/
  - test-results/
  - playwright-report/
  - AI-DLC の導入物（`.claude/` と `aidlc/` ワークスペース）

### Packages Found
- gominohi — 静的 SPA — TypeScript／React — 曜日ごとのゴミの日の表示と印刷（前回から変わりなし）

### Build System
- **Type**: npm＋Vite（前回の記録のまま。今回は開き直していない）
- **Config Files**: `package.json`、`vite.config.ts`、`vitest.config.ts`、`playwright.config.ts`
- **Build Dependencies**: 1パッケージだけ

### APIs Discovered
- 外部の API — なし。関係する窓口は部品の props と文言の鍵だけ（`calendar.heading`・`print.heading`・`print.titleLabel`）

### Frameworks & Libraries
- React 19 — 画面。Testing Library／Vitest（jsdom）— 部品のテスト。Playwright — 通しのテスト（版は `technology-stack.md` のまま）

### Test Coverage
- **Test Directories**: `src/**/*.test.ts(x)`、`e2e/`（GOM-2 で `u5-alignment.spec.ts` が増えて5ファイル）
- **Test Frameworks**: Vitest、Testing Library、Playwright
- **Coverage Config**: present（`vitest.config.ts`、画面の部品は数値の条件の外）

### Code Quality Indicators
- **Linting**: ESLint（`eslint.config.js`）、Prettier、TypeScript strict
- **CI/CD**: `.github/workflows/ci.yml`、`post-deploy.yml`
- **Documentation**: ソースのコメントは日本語で、設計の記号を引いている

### Technical Debt Signals
- 領域の読み上げ名が、見える `h2` の `aria-labelledby` だけから来ている（`WeekdayCalendar.tsx` 23〜24行、`PrintPanel.tsx` 116〜117行）。テストも同じ文言で領域を探すので、見出しを消すと両方が一緒に崩れる。
- タイトルの欄の読み上げ名は、見える `label` だけから来ている（`TitleInput.tsx` 27〜29行）。
- `calendar.heading`・`print.heading`・`print.titleLabel` はどれも1か所だけで使っている（`messages.ts` 55・171・174行）。消すと使われない鍵が残る見込み（前から `calendar.columnLabel` なども使われていない）。
- 依頼の「３０」は全角、今の文言（`print.titleLabel`、`print.titleCount`、`error.TITLE_TOO_LONG`）は半角の「30」。

## Handoff Summary
- **Intent-relevant finding**: 3つの見出しの場所。(1)「曜日カレンダー」＝`src/ui/WeekdayCalendar.tsx` 24行 `<h2 id="calendar-heading">`（`calendar.heading`）。`section` の `aria-labelledby="calendar-heading"`（23行）の名前の元。(2)「印刷」＝`src/ui/PrintPanel.tsx` 117行 `<h2 id="print-heading">`（`print.heading`）。`section` の `aria-labelledby="print-heading"`（116行）の名前の元。(3)「タイトル（任意・30文字まで）」＝`src/ui/TitleInput.tsx` 27〜29行 `<label htmlFor={inputId} className="title-input__label">`（`print.titleLabel`）。欄の読み上げ名の元。スタイルは `.card h2`（`app.css` 215〜219行、768px 以上は 835行付近）と `.title-input__label`（780〜782行）。`PrintPanel` は印刷で隠れ（`app.css` 1025行付近）、印刷の見出しは `PrintSheet` の `print-title` で別物なので、印刷の見た目は変わらない。
- **Risks / follow-up**:
  - 曜日カレンダーの `h2` を消すと、`section` は名前がなくなって region ではなくなる。`getByRole('region', { name: '曜日カレンダー' })` に頼るテストがすべて落ちる：`src/ui/__fixtures__/screen.tsx` 20〜30行（`calendarRegion`・`column`・`badgeIn`。多くの部品のテストが使う）、`WeekdayCalendar.test.tsx` 12・16〜19行、`CalendarScreen.test.tsx` 76行と `EN_REGION`（326行）、`e2e/u1` 14行、`u2` 8行、`u3` 7〜12行。名前を `aria-label` で残すか、`.visually-hidden` の `h2` にするか、テストを `data-testid="weekday-calendar"` で取るかを決める必要がある。
  - 見出しの階層のテスト（`CalendarScreen.test.tsx` 66〜79行）：`h2` を消すと h1 の次が h3（曜日）になって落ちる。`.visually-hidden` の `h2` なら保てる。
  - 印刷の見出しを「タイトル（任意・３０文字まで）」にすると、領域の名前も変わり、`getByRole('region', { name: '印刷' })`（`CalendarScreen.test.tsx` 77・131行、`PrintSheet.test.tsx` 115行）が落ちる。
  - `label` を消すときは、欄の読み上げ名を残す必要がある（例：`input` に `aria-labelledby="print-heading"`。`TitleInput` は見出しの `id` を知らないので props か id の受け渡しが要る）。`TitleInput.test.tsx` 28〜35・77〜80行と `e2e/u4-print-finish.spec.ts` 76行は、読み上げ名で欄を取っている。`aria-describedby` の文字数、30文字の上限、変換中の扱いは変えない。
  - 全角の「３０」にするか、今の半角の「30」のままにするかを確かめる。`messages.test.ts` 173行が今の文を確かめている。英語の文言もそろえる（全鍵の日英の確かめがある）。
  - `.card h2` の下の余白 8px と `.title-input` の間 4px が見た目の間隔を作っている。見出しを消した後のカードの上の空きを確かめる。
