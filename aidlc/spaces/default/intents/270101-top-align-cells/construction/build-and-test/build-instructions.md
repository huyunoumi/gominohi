# ビルドの手順（GOM-2：曜日カレンダーのゴミの表示をそろえる）

## 前もって必要なもの

- Node.js：`.nvmrc` の版（`nvm use` で合わせる）
- 依存の部品：`npm ci`
- 通しのテストを初めて動かすとき：`npx playwright install chromium webkit`
- 環境変数や秘密の値は要りません。サーバーもデータベースもありません。

## ビルド

```
npm run build
```

- `dist/` に本番用のファイルができます。
- 大きさの確かめ：`npm run size`（gzip 後の合計で上限 200KB）

## ビルドのあとの確かめ

```
npm run format:check
npm run lint
npm run typecheck
npm run test:unit
npm run test:coverage
npm run test:e2e
```

- `npm run test:e2e` は、`playwright.config.ts` の設定で本番用ビルドを手元で開き、Chromium と WebKit で動かします。

## この作業で変えたもの

- `src/ui/TypeBadge.tsx`・`src/ui/PrintSheet.tsx`・`src/styles/app.css` と、それぞれのテスト、`e2e/u5-alignment.spec.ts`（新規）
- ビルドの設定・依存の部品・環境の設定は変えていません。

## うまくいかないとき

- 通しのテストでブラウザが見つからない：`npx playwright install chromium webkit` を実行します。
- 整形の確かめで失敗する：`npx prettier --write <ファイル>` で、そのファイルを整えてから動かし直します。
- 画面の行がそろわない：幅 768px 以上では CSS の `subgrid` を使います。古いブラウザ（Chrome 117 未満、Safari 16 未満）では対応していません。
