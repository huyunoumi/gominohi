# ビルドの手順（GOM-1：追加ボタンを1つにする）

## 前もって必要なもの
- Node.js：`.nvmrc` に書いてある版（`nvm use` で合わせる）
- 依存部品の入れ方：`npm ci`
- 通しのテストを初めて動かすとき：`npx playwright install chromium webkit`
- 環境変数・秘密の値：要りません（サーバーも外部サービスも使いません）

## ビルドと確かめ
リポジトリの直下で、次の順に動かします。CI（`.github/workflows/ci.yml` の `checks`）でも同じ順です。

| 順 | コマンド | 確かめること |
| --- | --- | --- |
| 1 | `npm run format:check` | Prettier の整形どおりか |
| 2 | `npm run lint` | ESLint の指摘がないか |
| 3 | `npm run typecheck` | TypeScript（strict）の型の誤りがないか |
| 4 | `npm run test:unit` | 単体テスト・画面部品のテスト（Vitest＋jsdom） |
| 5 | `npm run test:coverage` | 処理の行カバレッジが 80% 以上か |
| 6 | `npm run build` | 本番用ビルド（`dist/`）ができるか |
| 7 | `npm run size` | gzip 後の合計が 200 KB 以下か |
| 8 | `npm run test:e2e` | 実ブラウザ（Chromium・WebKit）での通しのテスト |

この作業だけを手早く確かめるときは、`unit-test-instructions.md` の範囲を絞ったコマンドを使います。

## うまくいかないとき
- `test:e2e` でブラウザが見つからない：`npx playwright install chromium webkit` を動かします。
- WebKit の通しのテストが 30 秒の時間切れで落ちる：並列の数が多いと WebKit の起動が遅れることがあります。`npx playwright test --project=webkit --workers=1` で動かし直して、本当に壊れているのかを見分けます。時間切れの設定は変えません。
- `size` が上限を超える：上限は下げも上げもしません。増えた分の原因を調べます。
