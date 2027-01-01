# Code Structure

## フォルダの構成

```text
./
├── index.html               ページの入れ物（<meta name="app-version">、#root）
├── src/
│   ├── main.tsx             入口：全体の不具合の受け口、createRoot、StrictMode
│   ├── App.tsx              ErrorBoundary で CalendarScreen を包む。localStorage を渡す
│   ├── vite-env.d.ts        VITE_PUBLIC_SITE_URL・VITE_APP_VERSION の型
│   ├── test-setup.ts        テストの準備（jest-dom、ブラウザの言語を ja-JP に固定）
│   ├── ui/                  画面の部品（22個。GOM-1 で AddTypeButton が増えた）とその隣のテスト、__fixtures__/screen.tsx
│   ├── domain/              決まりの層（種類の一覧・並び・下書き・タイトル）
│   │   └── model/           型・記号の一覧・確かめ・初期値・アイコン・色・絵文字・書記素
│   ├── i18n/                文言の表（日英）、表示の言語、ブラウザの言語の判定
│   ├── storage/             localStorage の窓口と保存の層
│   ├── diagnostics/         記録（console.warn）を出す1か所
│   ├── lint/                ESLint の決まりのテスト
│   └── styles/app.css       すべてのスタイル（画面・768px 以上・印刷）。1057行
├── e2e/                     Playwright の通しのテスト（単位 U1〜U4 ごと＋GOM-2 の u5-alignment）
├── scripts/                 配信・大きさの確かめ・公開後の確認（Node の .mjs）
├── docs/                    公開の手順と素材の出どころ
└── .github/                 CI・公開後の確認・dependabot・PR のひな形
```

## ファイルの分類

| 分類 | ファイル |
| --- | --- |
| Model/Entity | `src/domain/model/types.ts`、`defaults.ts`、`icons.ts`、`emoji.ts`、`colors.ts` |
| Service/UseCase | `src/domain/GarbageCatalog.ts`、`WeeklyArrangement.ts`、`PrintSheetModel.ts`、`editorDraft.ts`、`printTitle.ts`、`src/i18n/Localization.ts` |
| Utility/Helper | `src/domain/model/validateDraft.ts`、`parseGarbageTypes.ts`、`graphemes.ts`、`src/i18n/detectLanguage.ts`、`src/ui/browserLanguages.ts`、`src/ui/useRovingRadio.ts` |
| Repository/DAO | `src/storage/SettingsStorage.ts`、`src/storage/browserStore.ts` |
| Controller/Handler（画面） | `src/ui/CalendarScreen.tsx`（画面全体の持ち主）と `src/ui/*.tsx` の部品 |
| Middleware 相当 | `src/ui/ErrorBoundary.tsx`、`src/ui/globalErrors.ts`、`src/diagnostics/log.ts` |
| Configuration | `package.json`、`tsconfig*.json`、`vite.config.ts`、`vitest.config.ts`、`playwright.config.ts`、`eslint.config.js`、`.prettierrc.json`、`vercel.json`、`.nvmrc` |
| Static/Asset | `src/styles/app.css`、`src/i18n/messages.ts`（文言の表） |
| Test | `src/**/*.test.ts(x)`（41）、`src/**/__fixtures__/`、`e2e/*.spec.ts`（5。GOM-2 で `u5-alignment.spec.ts` が増えた） |
| 道具 | `scripts/serve-dist.mjs`、`scripts/check-bundle-size.mjs`、`scripts/post-deploy-check.mjs` |

## 依存の向き

```mermaid
flowchart LR
  ui["src/ui"] --> domain["src/domain"]
  ui --> i18n["src/i18n"]
  ui --> storage["src/storage"]
  ui --> diag["src/diagnostics"]
  domain --> model["src/domain/model"]
  domain --> i18n
  i18n --> model
  i18n --> domain
  storage --> model
  storage --> diag
  model --> diag
```

テキストでの代わり：`ui` は `domain`・`i18n`・`storage`・`diagnostics` を使う。`domain` は `model` と `i18n`（`messages` の文言と `Language` の型）を使う。`i18n/Localization.ts` は `domain/model/defaults`・`types` と `domain/WeeklyArrangement`（`weekdayLong`）を使う。`storage` は `model` の型と `diagnostics` を使う。`model/graphemes.ts` は `diagnostics` に記録を出す。ファイル同士の循環はない（`WeeklyArrangement` → `messages`、`Localization` → `WeeklyArrangement` の一方向）が、フォルダの単位では `domain` と `i18n` が互いを参照している。

## スタイルの作り（`src/styles/app.css`、1057行）

1ファイルの中を、コメントの見出し（`/* ---- … ---- */`）で部品ごとに区切っています。並びは「画面の骨組み（60行〜、`.visually-hidden` は 79〜89行）→ 言語・お知らせ・戻す → カード・ボタン（207〜235行、`.card h2` は 215〜219行）→ 曜日カレンダー（237行〜）→ 種類のバッジ（276行〜）→ 編集画面 → 追加のボタン（647行〜）→ 保存の知らせ → 印刷の操作の領域（762〜805行、`.title-input__label` は 780〜782行）→ 768px 以上の上書き（812〜930行）→ `@page`・印刷（932〜1057行）」です（GOM-2 のあとの行番号）。

- 小さい幅を基本に書き、`@media (min-width: 768px)` の中で上書きする（モバイルファースト）。
- 色は `:root` の CSS の変数（`--color-*`）。色の丸の値は `colors.ts` と同じで、`TypeBadge.test.tsx` が `app.css?raw` を文字として読んで突き合わせる。
- クラス名は BEM に近い形（`calendar-column__day`、`type-badge--print`、`add-type__button`）。
- 曜日カレンダーの並びは CSS grid（`.calendar-grid`・`.calendar-column`・`.calendar-column__items`・`.type-badge`）、バッジの中の横並びは flex（`.type-badge__body`）。768px 以上は subgrid で曜日をまたいで行をそろえる（GOM-2）。並びの詳しい様子は `architecture.md` の「曜日カレンダーの並び（GOM-2 のあと）」。

## 書き方の決まり

- ファイル名：部品・オブジェクトは PascalCase（`WeekdayCalendar.tsx`、`GarbageCatalog.ts`）、関数の集まりは camelCase（`editorDraft.ts`）。テストは隣に `*.test.ts(x)`。
- 決まりの層は `create*()` の関数でオブジェクトを作り、失敗は例外でなく `Result`（`ok()`／`fail(code)`）で返す（`types.ts`）。
- 部品は名前つきの export、props は `interface …Props`。文言は `messageText(language, key)` で引く。
- 領域は `section` に `aria-labelledby` で見える `h2` の `id`（`calendar-heading`・`print-heading`）を結んで名前を付け、欄は `label` の `htmlFor` で名前を付ける。見た目に出さない名前は `.visually-hidden`（`LanguageSwitch`）。
- テストの探し方は `data-testid`（例：`add-type`、`type-badge-<id>`、`calendar-column-<曜日>`、`weekday-calendar`、`print-button`）と、役割・読み上げ名。
- コメントは日本語で、設計の記号（BR・NFR・FR・ADR、GOM-1 の FR など）を引く。
