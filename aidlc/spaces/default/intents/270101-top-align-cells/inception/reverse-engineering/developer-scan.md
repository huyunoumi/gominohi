# Developer Code Scan — 270101-top-align-cells（GOM-2）

作業 GOM-2「曜日カレンダー内のゴミ表示エリアは、縦軸にTOPにアラインを揃える。第◯週があると日にちごとで横軸でもずれてしまうので、揃えたい。」のための、リポジトリ `gominohi` の絞ったスキャン（Focused scan）の結果です。対象のコミットは `53d352b7311f85b0653a0f823a457504d495b511`（`develop` に GOM-1 が入った状態）。テスト・ビルド・プログラムは動かしていません。画面の見た目は、CSS とマークアップを読んで判断したもので、ブラウザでは確かめていません。

## Developer Code Scan Results

### Scan Coverage
- **Analyzed deeply**:
  - `src/ui/WeekdayCalendar.tsx`
  - `src/ui/WeekdayCalendar.test.tsx`
  - `src/ui/TypeBadge.tsx`
  - `src/ui/TypeBadge.test.tsx`
  - `src/ui/TypeDot.tsx`
  - `src/ui/AddTypeButton.tsx`
  - `src/ui/AddTypeButton.test.tsx`
  - `src/ui/PrintSheet.tsx`
  - `src/styles/app.css`
  - `src/domain/WeeklyArrangement.ts`
  - `src/domain/model/defaults.ts`
- **Skimmed only**:
  - `src/ui/CalendarScreen.tsx`（GOM-1 の差分と、160〜428行の編集の開閉・描画の部分だけ）
  - `src/domain/GarbageCatalog.ts`、`src/domain/editorDraft.ts`、`src/ui/TypeEditor.tsx`（GOM-1 の差分だけ）
  - `src/domain/model/types.ts`（`WeekdayItem`・`WeekdayColumn` の型だけ）
  - `e2e/u1-walking-skeleton.spec.ts`（幅ごとの並びを測る「流れ2」だけ）、`e2e/u2-type-customization.spec.ts`（GOM-1 の差分だけ）、`e2e/u3-language-and-safety.spec.ts`・`e2e/u4-print-finish.spec.ts`（大きさを測る所を検索しただけ）、`playwright.config.ts`
  - `src/ui/` の残りの部品（ファイルの一覧と行数だけ）
  - `src/i18n/messages.ts`（GOM-1 の差分だけ。スナップショットの範囲外なので深くは読んでいない）
- **Left out**:
  - `node_modules/`
  - `dist/`
  - `coverage/`
  - `test-results/`
  - AI-DLC 自体の導入物（`.claude/`、`aidlc/`）

### Packages Found
- `gominohi` — 静的な1ページのアプリ（SPA）— TypeScript／React — 曜日ごとのゴミ出しの決まりを表示・印刷する（前回の記録どおり。変わりなし）

### Build System
- **Type**: Vite＋npm（変わりなし。今回は設定を開き直していない）
- **Config Files**: `package.json`、`vite.config.ts`、`vitest.config.ts`、`playwright.config.ts` ほか（CodeKB の `technology-stack.md`）
- **Build Dependencies**: 1つのパッケージだけ

### APIs Discovered
- 外部の API — なし — 0（変わりなし）
- 画面の部品の窓口 — `src/ui/WeekdayCalendar.tsx` — props 4つ（`columns`・`language`・`types?`・`onEdit`）。GOM-1 で `onAdd`・`addState` と `AddState` の export がなくなった
- 画面の部品の窓口 — `src/ui/AddTypeButton.tsx`（GOM-1 で新しく追加）— props 3つ（`language`・`disabled`・`onAdd`）

### Frameworks & Libraries
- React — `^19.3.1` — 画面
- CSS（1ファイル `src/styles/app.css`、1012行）— grid と flex、`@media (min-width: 768px)`、`@media print`

### Test Coverage
- **Test Directories**: `src/**/*.test.ts(x)`（隣に置く）、`e2e/`
- **Test Frameworks**: Vitest＋jsdom＋Testing Library、Playwright（Chromium・WebKit）
- **Coverage Config**: present（`vitest.config.ts`。画面の部品は数値の条件の外）
- 見た目のそろいを確かめるテストは今はない。`e2e/u1-walking-skeleton.spec.ts` の「流れ2」が `calendar-column-mon`・`calendar-column-tue` の `boundingBox()` で列の x・y を比べているだけで、列の中のゴミの位置は測っていない。jsdom では配置を計算しないので、部品のテストでは位置を確かめられない（`TypeBadge.test.tsx` は `app.css?raw` を文字として読み、規則の有無を確かめるやり方を使っている）

### Code Quality Indicators
- **Linting**: ESLint（`eslint.config.js`）・Prettier（変わりなし）
- **CI/CD**: `.github/workflows/ci.yml` ほか（変わりなし）
- **Documentation**: CSS の区切りのコメントは日本語で、設計の記号（BR・NFR）を引いている

### Technical Debt Signals
- `.calendar-column` は grid なのに、行の大きさ（`grid-template-rows`）も `align-content` も決めていない（`src/styles/app.css` 245〜253行）。幅 768px 以上では7列が同じ高さに伸びるので、中身の少ない列では余った高さが行に配られ、ゴミの並びが下にずれる見込み（下の Handoff Summary）。
- バッジの「第◯週」の印は、バッジの中の別の行として描く（`TypeBadge.tsx` 20行、`.type-badge` の `display: grid`、`app.css` 278〜289行）。印のあるバッジだけ1行分高くなり、列どうしで高さがそろわない。
- `messages.ts` の `calendar.columnLabel` は今も使われていない（前回から）。

## Handoff Summary
- **Intent-relevant finding**:
  1. **縦のずれ（TOP にそろわない）**：幅 768px 以上で `.calendar-grid` は `grid-template-columns: repeat(7, minmax(0, 1fr))`（`app.css` 830〜833行）で、`align-items` を決めていないので、7つの `.calendar-column` は一番高い列の高さに伸びる。`.calendar-column` 自身も `display: grid`（245〜253行）で、子は曜日の見出し `h3.calendar-column__day` と `ul.calendar-column__items`（または `p.calendar-column__none`）の2行。`align-items: start` はあるが `align-content` がないので、既定の `normal`（grid では stretch と同じ）のまま、余った高さが2つの自動の行に分けて配られる。その結果、ゴミの少ない列ほど見出しの行が高くなり、ゴミの並び（`ul`）が下にずれる見込み。768px 未満（縦7行、各行は `48px 1fr` の1行の grid）では、行の高さが中身で決まるのでこのずれは起きない。直す候補：`.calendar-column` に `align-content: start`（または `grid-template-rows: auto 1fr`）。
  2. **横のずれ（第◯週の有無）**：`arrange()`（`src/domain/WeeklyArrangement.ts` 53〜67行）は週の指定があるとき `weekMark`（例：「[第2・4週]」）を入れ、`TypeBadge` の `BadgeContent`（`src/ui/TypeBadge.tsx` 17〜27行）はそれを `span.week-mark` として `.type-badge__body`（色の丸＋名前）の上の別の行に描く。`.type-badge` は `display: grid; gap: 2px; min-height: 44px; padding: 4px 6px`（`app.css` 278〜289行）、`.week-mark` は 13px の文字（311〜318行）。印のないバッジは高さが約 44px、印のあるバッジは約 60px になる見込み。各列の `ul` は `display: grid; gap: 4px`（267〜274行）で、列をまたいで行をそろえる仕組み（共通の行や subgrid）はないので、同じ順番のゴミでも、上に印のあるバッジがある列だけ下にずれ、色の丸と名前の高さもずれる。初期値では金曜日（燃えないゴミ [第2・4週]）と土曜日（古紙 [第1・3週]）に印があり（`src/domain/model/defaults.ts`）、最初の表示からずれが出る。
  3. **ほかにも横のずれを生む所**：幅 768px での1列は約 90px と狭く、`.type-badge__name` は折り返す（`overflow-wrap: anywhere`）。長い名前で2行になったバッジも高くなるので、第◯週の印だけをそろえても、名前の行数の違いによるずれは残る。全部をそろえるには、列をまたいで「n 番目のゴミ」の行の高さを共通にする作り（例：`.calendar-grid` を行つきの grid にして `subgrid` を使う、または行ごとの描画に変える）が要る。
  4. **印刷の一覧表**：`PrintSheet` は `<td>` に `vertical-align: top`（`app.css` 947〜952行）があるので、縦は上にそろっている。ただしバッジは画面と同じ `BadgeContent` で、印のある種類だけ1行高くなるので、横のずれは印刷でも同じように起きる。今回の作業に印刷を含めるかは決まっていない。
- **Risks / follow-up**:
  - 上の判断は CSS とマークアップを読んだ見込みで、ブラウザで実際に測ってはいない。直す前に、幅 1280px などで各列の最初のバッジの `boundingBox().y` を比べて確かめるとよい（e2e の「流れ2」と同じ測り方が使える）。
  - 見た目のそろいは jsdom の部品テストでは確かめられない。TDD（team.md）で進めるなら、先に失敗するテストは Playwright（Chromium・WebKit）で、列ごとの最初のバッジの上端、または同じ順番のバッジの色の丸の上端を比べる形になる。
  - 幅 768px 未満の縦7行の見た目（曜日名の `padding-top: 10px` でバッジの真ん中に合わせている：255〜265行）と、印刷の1ページに収まる決まり（`e2e/u4-print-finish.spec.ts`、`e2e/u1-walking-skeleton.spec.ts` の PDF 1ページ）を壊さないこと。印の行を全部のバッジに確保すると、印刷の高さが増える。
  - `.type-badge` のボタンの大きさ（44px 以上：`e2e/u3-language-and-safety.spec.ts` の `expectAtLeast44`）を保つこと。
  - GOM-1 のボタン（`.add-type`、`app.css` 638〜671行）は曜日カレンダーの外（`section.card.calendar` の後ろ）にあるので、列の並びには影響しない。
