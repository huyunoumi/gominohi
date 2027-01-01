# ビルドの手順（GOM-4）

## 前もって必要なもの

- Node.js（版は `.nvmrc` のとおり）
- 依存部品：`npm ci`
- 通しのテストを動かすとき：Playwright の Chromium・WebKit（`npx playwright install chromium webkit`）

## ビルド

ブランチ `feature/header-cleanup` で、リポジトリの直下から次を動かします。

```bash
npm run build
npm run size
```

- `npm run build`：型チェックのあと、Vite で `dist/` を作ります。
- `npm run size`：`dist/assets` の gzip 後の大きさの合計が 200KB 以下かを確かめます（`scripts/check-bundle-size.mjs`）。

## 整形・静的チェック・型チェック

```bash
npm run format:check
npm run lint
npm run typecheck
```

## 今回の変更で増えた設定

なし。依存部品、ビルドの設定、CSP（`vercel.json`）は変えていません。
