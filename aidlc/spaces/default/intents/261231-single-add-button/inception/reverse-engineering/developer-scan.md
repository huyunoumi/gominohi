# 開発者のコードスキャン（reverse-engineering）

- 対象リポジトリ：`gominohi`（作業フォルダの直下。記録のないプロジェクト直下のリポジトリ）
- スナップショットのコミット：`8a5bd2e988776160376d0e82cb8070ca22457ed3`
- 実施日：2027-01-01
- 範囲：リポジトリ全体（初回のスキャン、ストアは NO_STORE）
- 作業の意図：GOM-1「ごみ追加ボタンは各日にちではなく、追加ボタンを曜日カレンダーと印刷の間に１つだけ用意する」

## Developer Code Scan Results

### Scan Coverage
- **Analyzed deeply**:
  - `src/App.tsx`、`src/main.tsx`、`src/vite-env.d.ts`、`src/test-setup.ts`
  - `src/ui/`（部品のソースすべて。`CalendarScreen.tsx`・`WeekdayCalendar.tsx`・`TypeEditor.tsx`・`PrintPanel.tsx` は1行ずつ）
  - `src/ui/WeekdayCalendar.test.tsx`、`src/ui/CalendarScreen.test.tsx`（1〜180行）、`src/ui/TypeEditor.test.tsx`（120〜164行）、`src/ui/__fixtures__/screen.tsx`
  - `src/domain/`（`GarbageCatalog.ts`・`WeeklyArrangement.ts`・`PrintSheetModel.ts`・`editorDraft.ts`・`printTitle.ts`）
  - `src/domain/model/`（`types.ts`・`validateDraft.ts`・`parseGarbageTypes.ts`・`defaults.ts`・`icons.ts`・`emoji.ts`・`colors.ts`・`graphemes.ts`）
  - `src/i18n/`（`messages.ts`・`Localization.ts`・`detectLanguage.ts`）
  - `src/storage/`（`SettingsStorage.ts`・`browserStore.ts`）
  - `src/diagnostics/log.ts`
  - `src/styles/app.css`（全体の選択子の一覧と、186〜265行・540〜860行）
  - `e2e/u2-type-customization.spec.ts`（全体）
  - `scripts/`（`check-bundle-size.mjs`・`post-deploy-check.mjs`・`serve-dist.mjs`）
  - `.github/`（`workflows/ci.yml`・`workflows/post-deploy.yml`・`dependabot.yml`・`pull_request_template.md`）
  - `docs/`（`deployment.md`・`third-party-assets.md`）
  - 設定：`package.json`・`tsconfig.json`・`tsconfig.app.json`・`tsconfig.node.json`・`vite.config.ts`・`vitest.config.ts`・`playwright.config.ts`・`eslint.config.js`・`vercel.json`・`index.html`・`.nvmrc`・`.prettierrc.json`・`.prettierignore`・`.gitignore`・`README.md`
- **Skimmed only**:
  - `src/**/*.test.ts(x)` のうち上に挙げた以外（ファイルの一覧と行数、テスト名、追加ボタンを指す箇所の検索だけ）
  - `src/domain/model/__fixtures__/`、`src/storage/__fixtures__/`（名前と使われ方だけ）
  - `src/lint/iconImportRules.test.ts`（テスト名だけ）
  - `e2e/u1-walking-skeleton.spec.ts`・`e2e/u3-language-and-safety.spec.ts`・`e2e/u4-print-finish.spec.ts`（テスト名と、追加ボタンの参照がないことの検索だけ）
  - `LICENSE`（あることだけ）
- **Left out**:
  - `node_modules/`（依存部品）
  - `dist/`（ビルドの出力）
  - `coverage/`（カバレッジの出力）
  - `test-results/`（Playwright の出力）
  - `package-lock.json`（自動生成の固定ファイル。版は `package.json` の範囲で記録）
  - AI-DLC 自体の導入物（`.claude/`、`aidlc/`、`.gitignore` の AI-DLC の区画、`.mcp.json`）

### Packages Found
- `gominohi-calendar`（`package.json`、版 0.1.0、private）— 単一のフロントエンドのアプリ — TypeScript／React — 曜日ごとのゴミ出しの決まりを表示・印刷する、ブラウザだけで動くページ。モノレポではない。

### Build System
- **Type**: npm ＋ Vite 8（`tsc -b && vite build`）。Node 22（`.nvmrc`、`engines: >=22 <23`）
- **Config Files**: `package.json`、`vite.config.ts`（使用許諾の書き出しプラグイン `thirdPartyLicenses` と各プログラム先頭の注記 `postBanner`、`assetsInlineLimit: 0`）、`tsconfig.json`／`tsconfig.app.json`（`src`、strict）／`tsconfig.node.json`（設定ファイルと `e2e`）、`vitest.config.ts`、`playwright.config.ts`、`eslint.config.js`、`.prettierrc.json`、`vercel.json`
- **Build Dependencies**: 単一パッケージのため、パッケージ間の依存はない。`npm run build` → `dist/`。`npm run size` と `npm run test:e2e`（`scripts/serve-dist.mjs` が `dist/` を `vercel.json` の headers 付きで配る）は `dist/` に依存する。

### APIs Discovered
- HTTP の API — なし（サーバー・データベースなし。`fetch` などの通信は ESLint で禁止）
- ブラウザ保存の形 — `src/storage/SettingsStorage.ts` — localStorage の鍵 `gominohi-calendar:settings`、`schemaVersion: 1`、区分4つ（`garbageTypes`・`language`・`printTitle`・`notices`）
- 部品の窓口（React の props）— `src/ui/` — 21 個の部品
- 決まりの層の窓口 — `src/domain/` — `GarbageCatalog`（9 個のメソッド）、`PrintSheetModel`（6 個）、`WeeklyArrangement` の関数（7 個）、`editorDraft` の関数（7 個）
- 文言の表 — `src/i18n/messages.ts` — 日本語・英語の2言語

### Frameworks & Libraries
- React — `^19.3.1` — 画面
- react-dom — `^19.3.1` — 描画（`createRoot`、`createPortal`、`flushSync`）
- @tabler/icons-react — `^3.60.0` — 線画のアイコン13個（MIT）
- TypeScript — `^6.0.3` — 型（strict、`noUncheckedIndexedAccess`）
- Vite — `^8.4.4`、@vitejs/plugin-react — `^6.3.1` — ビルド
- Vitest — `^5.1.2`、@vitest/coverage-v8 — `^5.1.2`、jsdom — `^31.3.0` — 単体・部品のテスト
- @testing-library/react — `^16.3.3`、@testing-library/user-event — `^14.6.15`、@testing-library/jest-dom — `^8.0.0` — 部品のテスト
- @playwright/test — `^1.66.1` — 通しのテスト（Chromium・WebKit）
- ESLint — `^9.39.5`、typescript-eslint — `^8.76.0`、eslint-plugin-react — `^7.37.5`、eslint-plugin-react-hooks — `^7.1.1` — 静的チェック
- Prettier — `^3.10.3` — 整形

### Test Coverage
- **Test Directories**: `src/**`（ソースの隣に `*.test.ts(x)`、40 ファイル）、`e2e/`（4 ファイル）
- **Test Frameworks**: Vitest＋jsdom＋Testing Library、Playwright
- **Coverage Config**: present（`vitest.config.ts`：v8、対象 `src/domain/**`・`src/storage/**`・`src/i18n/**`、行 80% の下限）

### Code Quality Indicators
- **Linting**: ESLint 9（`eslint.config.js`。typescript-eslint strict、React、Hooks。通信と `dangerouslySetInnerHTML` の禁止、アイコンの取り込み方の決まり）。Prettier（`.prettierrc.json`）
- **CI/CD**: `.github/workflows/ci.yml`（整形 → ESLint → 型 → 単体 → カバレッジ → ビルド → 大きさ 200KB → `npm audit` → Playwright）、`.github/workflows/post-deploy.yml`（`main` へのプッシュ後に本番のページの版・CSP を確かめ、失敗したら課題を作る）、`.github/dependabot.yml`（月1回、npm と Actions）。Vercel は GitHub 連携でプレビューと本番を自動で公開
- **Documentation**: `README.md` は2行だけ。`docs/deployment.md`（設定・公開・戻し方）と `docs/third-party-assets.md`（素材の出どころ）はくわしい。ソースのコメントは日本語で、設計の記号（BR・NFR など）を引いていて丁寧

### Technical Debt Signals
- TODO・FIXME・HACK・`eslint-disable`・`@ts-ignore` は 0 件（`src`・`e2e`・`scripts`・設定ファイルを検索）
- `src/ui/CalendarScreen.tsx` が 430 行で、起動・保存・言語・お知らせ・初期化・編集の開閉・フォーカスの戻し先をすべて持つ（大きめの部品）
- `src/styles/app.css` が 1005 行の1ファイル（部品ごとに分かれていない）
- `ErrorBoundary` の表示は日本語だけ（`src/ui/ErrorBoundary.tsx` 28行目のコメント「U1 の表示は日本語だけ」）
- `README.md` が英語の2行だけで、開発の手順は `docs/deployment.md` にしかない
- dependabot で ESLint 10・TypeScript 7 の大きな版上げを止めている（`.github/dependabot.yml` 11〜21行）。部品が対応したら手で上げる必要がある

## Handoff Summary
- **Intent-relevant finding**:
  - 追加ボタン［＋］は、いま曜日の列ごとに1つずつ、計7個ある。`src/ui/WeekdayCalendar.tsx` の `AddButton`（21〜55行）を、各列（`calendar-column-<曜日>`）の種類の並びの下に描く（95〜102行）。`data-testid="add-<曜日>"`、読み上げ名は `calendar.add`（「{weekday}にゴミを追加」）、押せないときは理由（`calendar.addFull`「この曜日は5種類です」／`calendar.addLimit`「種類は20までです」）を隣に出して `aria-describedby` で結ぶ。
  - 押せるかは `CalendarScreen.addState(weekday)`（347〜351行）が `GarbageCatalog.canAddTo(weekday)`（`src/domain/GarbageCatalog.ts` 104〜108行）で曜日ごとに決める。20種類なら `TYPE_LIMIT`、その曜日が5種類なら `WEEKDAY_FULL`。
  - 押すと `openAdd(weekday)`（343〜345行）が `editing = { mode: 'add', weekday }` にし、`TypeEditor`（mode `add`、`weekday` 必須。`src/ui/TypeEditor.tsx` 31〜32行）が `createAddDraft(weekday)`（`src/domain/editorDraft.ts` 29〜31行）で**その曜日を選んだ状態**の下書きを作る。
  - 編集画面を閉じたあとのフォーカスの戻し先も曜日つき：`FocusTarget` の `{ kind: 'add', weekday }` と `findFocusTarget` が `[data-testid="add-<曜日>"]` を探す（`CalendarScreen.tsx` 165〜179行）。追加を閉じたとき（224〜225行）と削除のあと（339行）はその曜日の［＋］に戻る。
  - 画面の並び：`<main className="app__main">`（372〜399行）の中が、空のときの案内 `empty-notice` → 上限の知らせ `limit-notice` → `WeekdayCalendar`（`section.card.calendar`、見出し「曜日カレンダー」）→ `PrintPanel`（`section.card.print-panel`、見出し「印刷」）→ `ResetButton` の順。`.app__main` は縦の grid で間は 16px（`app.css` 201〜205行）。GOM-1 の新しいボタンは、この `WeekdayCalendar` と `PrintPanel` の間に1つ入ることになる。どちらも `.screen-only` の中なので、印刷には出ない。
  - スタイル：`.calendar-column__add`・`.add-button`・`.add-button:disabled`・`.add-button__reason`（`app.css` 638〜664行）。幅 768px 未満の列は `grid-template-columns: 48px 1fr` の2列（245〜253行）で、［＋］はその grid に自動で置かれる。
- **Risks / follow-up**:
  - 追加の下書きは曜日を1つ選んだ状態で始まる。ボタンが1つになると曜日を渡せないため、最初の曜日をどうするか（何も選ばない／決まった曜日を選ぶ）を決める必要がある。何も選ばないと、選ばずに保存したとき `WEEKDAY_NONE`（「曜日を選んでください」）になる。`createAddDraft(weekday)` と `TypeEditor` の `mode: 'add'` の型が曜日を必須にしている。
  - 押せない条件：曜日ごとの `WEEKDAY_FULL` は、ボタン1つでは押す前に判断できない。20種類（`TYPE_LIMIT`）だけをボタンで止め、曜日がいっぱいかは保存のときの確かめ（`validateDraft` の `WEEKDAY_FULL`、編集画面の曜日の欄にエラーを出す）に任せる形が素直。`canAddTo(weekday)` の使い道がなくなる（決まりの層のテストは残る）。
  - フォーカスの戻し先（追加をやめたとき・削除のあと）を、新しい1つのボタンに変える必要がある。
  - 文言：`calendar.add` は曜日入りの読み上げ名、`calendar.empty` は「曜日の［＋］から追加してください」と案内している。どちらも直す必要がある（`messages.test.ts` は鍵の一覧を確かめている）。
  - 直す必要のあるテスト：`src/ui/WeekdayCalendar.test.tsx`（「各曜日の［＋］」の4件）、`src/ui/CalendarScreen.test.tsx`（111〜151行の追加・空・上限）、`src/ui/TypeEditor.test.tsx`（143〜154行「削除は確認してから行い、その曜日の［＋］を指す」）、`e2e/u2-type-customization.spec.ts`（流れ1・2・4・5が `add-<曜日>` を使う）。
  - 保存の形（`gominohi-calendar:settings`）と印刷の見た目は変わらない見込み。PR のひな形の「変えていない」に印を付けられる。
  - 決まり（ブラウザ内だけに保存・計測なし・外部への通信なし）とはぶつからない。
