# ビルドの手順（build-instructions） — ゴミの日カレンダー

参照：各作業単位の `construction/*/code-generation/code-summary.md`・`unit-test-instructions.md`、`docs/deployment.md`（手元での確かめ）、`.github/workflows/ci.yml`。

## 必要なもの

- Node.js：`.nvmrc` の版（CI と同じ）。npm は Node に付いてくるもの。
- 通しのテスト用のブラウザ：Playwright の Chromium と WebKit。
- 秘密の値・環境の値：なし。サーバー・データベースもない（project.md の決まり）。設定ファイルは、リポジトリにある `vite.config.ts`・`vitest.config.ts`・`playwright.config.ts`・`vercel.json` だけ。

## 依存部品を入れる

```bash
npm ci
```

```bash
npx playwright install chromium webkit
```

本番のページに入る依存部品は `react`・`react-dom`・`@tabler/icons-react` の3つだけ。U2〜U4 では増やしていない（NFR8.2〜NFR8.4）。

## ビルド

```bash
npm run build
```

- `tsc -b`（型の確かめ）のあとに `vite build` を行い、`dist/` を作る。
- 失敗の見分け方：終了コードが 0 でなければ失敗。型の誤りは `tsc` の出力に出る。

## ビルドの確かめ

```bash
npm run size
```

- 圧縮後の合計が 200KB 以下であることを確かめる（NFR3.3）。超えると終了コード 1。

```bash
node scripts/serve-dist.mjs
```

- `dist/` を `http://127.0.0.1:4173/` で配る。`vercel.json` と同じ指示（CSP など）が付く。ブラウザで開くと、曜日カレンダーが出る。

## CI と同じ順番の確かめ（手元で全部）

```bash
npm run format:check && npm run lint && npm run typecheck && npm run test:unit && npm run test:coverage && npm run build && npm run size && npm run test:e2e
```

CI（`.github/workflows/ci.yml`）では、この順番に加えて `npm audit --omit=dev --audit-level=high` を、ビルドの後・通しのテストの前に動かす。

## うまくいかないとき

| 症状 | 見るところ・直し方 |
|---|---|
| `npm ci` が失敗する | Node の版が `.nvmrc` と合っているか。`package-lock.json` を手で変えていないか |
| 通しのテストでブラウザが見つからない | `npx playwright install chromium webkit` を動かす |
| 通しのテストのポート 4173 が使われている | ほかの配信を止める。手元では、すでに動いている配信をそのまま使う（`reuseExistingServer`） |
| 通しのテストが英語の画面で落ちる | `playwright.config.ts` の `locale: 'ja-JP'` が消えていないか（U3 からブラウザの言語で表示が変わる） |
| 単体のテストが英語の文言で落ちる | `src/test-setup.ts` のブラウザの言語の固定（`ja-JP`）が消えていないか |
| `npm run size` が失敗する | `@tabler/icons-react` を丸ごと取り込んでいないか（ESLint の決まりでも止まる） |
