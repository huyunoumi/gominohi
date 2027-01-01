# Technology Stack

版は `package.json` に書かれた範囲です（実際に入る版は `package-lock.json` で固定。前回も今回も開いていません）。GOM-2・GOM-4 のスキャンでは `package.json` を開き直しておらず、版の表は GOM-1 の全体スキャンの記録のままです。依存の向きと役割は `dependencies.md` を見てください。

## 言語と実行環境

| 項目 | 版・設定 | 場所 |
| --- | --- | --- |
| TypeScript | `^6.0.3`。`strict`、`noUncheckedIndexedAccess`、`noImplicitOverride`、`noUnusedLocals`、`verbatimModuleSyntax`、`exactOptionalPropertyTypes: false` | `tsconfig.app.json`、`tsconfig.node.json` |
| 出力の対象 | アプリ ES2022（DOM）、設定・e2e は ES2023 | 同上 |
| Node | 22（`.nvmrc`、`engines: >=22 <23`） | `.nvmrc`、`package.json` |
| モジュール | ES Modules（`"type": "module"`） | `package.json` |

## 画面

| 項目 | 版 | 使い方 |
| --- | --- | --- |
| React | `^19.3.1` | 関数の部品と Hooks。`ErrorBoundary` だけクラス |
| react-dom | `^19.3.1` | `createRoot`（記録の受け口つき）、`createPortal`、`flushSync` |
| @tabler/icons-react | `^3.60.0` | 線画のアイコン13個を名前で取り込む（MIT） |
| CSS | 1ファイル（`src/styles/app.css`、1057行） | CSS の変数、grid（曜日カレンダーの列・列の中・バッジ）、flex（バッジの中の横並び・追加のボタン・印刷の操作の領域）、`@media (min-width: 768px)`、`@media print`、`@page`。`:has()` はお知らせの `.notice-list:has(...)` だけ。768px 以上の曜日カレンダーで `grid-template-rows` と `subgrid` を使う（GOM-2）。読み上げにだけ出す `.visually-hidden` がある |

ルーター・状態管理の部品・CSS の部品・外部のフォントは使っていません。

## ビルドと配信

| 項目 | 版・設定 |
| --- | --- |
| Vite | `^8.4.4`（`vite.config.ts`：`outDir: dist`、`assetsInlineLimit: 0`、使用許諾の書き出し） |
| @vitejs/plugin-react | `^6.3.1` |
| Vercel | Hobby。`vercel.json`：`npm ci` → `npm run build`、`dist`、CSP・`X-Content-Type-Options`・`Referrer-Policy`、`/assets/` は1年の cache |

## テスト

| 項目 | 版 | 使い方 |
| --- | --- | --- |
| Vitest | `^5.1.2` | 単体・部品のテスト（jsdom）。`?raw` で CSS を文字として読むテストもある（`TypeBadge.test.tsx`） |
| @vitest/coverage-v8 | `^5.1.2` | `src/domain`・`src/storage`・`src/i18n` の行 80% |
| jsdom | `^31.3.0` | テストの DOM（配置は計算しないので、見た目の位置は確かめられない） |
| @testing-library/react | `^16.3.3` | 部品のテスト |
| @testing-library/user-event | `^14.6.15` | 操作の再現 |
| @testing-library/jest-dom | `^8.0.0` | DOM の確かめ |
| @playwright/test | `^1.66.1` | 通しのテスト（Chromium・WebKit の2つ、`ja-JP`）。`boundingBox()` で位置を測れる |

## 品質の道具

| 項目 | 版 |
| --- | --- |
| ESLint | `^9.39.5`（`@eslint/js` `^9.39.5`） |
| typescript-eslint | `^8.76.0` |
| eslint-plugin-react | `^7.37.5` |
| eslint-plugin-react-hooks | `^7.1.1` |
| globals | `^17.15.0` |
| Prettier | `^3.10.3`（`singleQuote`、`trailingComma: all`、`printWidth: 120`、`endOfLine: lf`） |
| @types/node・@types/react・@types/react-dom | `^26.6.12`・`^19.3.4`・`^19.3.0` |

## CI/CD

GitHub Actions（`ubuntu-24.04`、`actions/checkout@v7.0.1`、`actions/setup-node@v7.2.0`、`actions/upload-artifact@v7.0.2`）、Dependabot（月1回）、Vercel の GitHub 連携（プレビューと本番）。
