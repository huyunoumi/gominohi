# 自動チェックの設定（ci-config） — ゴミの日カレンダー

参照：
- 確認事項 `ci-pipeline-questions.md`
- ビルドとテスト `construction/build-and-test/`（`build-instructions.md`・`test-results.md`）
- 各作業単位の `infrastructure-design/cicd-pipeline.md`

## 結論

CI はすでにあり、足りています。U1 で作り、U2〜U4 ではテストの中身だけを足してきました。この段階では、設定ファイルを変えません。

Build and Test で動かしたコマンドは、すべて CI の手順に入っています。下の「Build and Test との対応」のとおりです。

## 設定ファイル

| ファイル | 役割 | 動くきっかけ |
|---|---|---|
| `.github/workflows/ci.yml` | 取り込み前の自動チェック（ジョブ名 `checks`） | すべてのプルリクエスト、`main` へのプッシュ |
| `.github/workflows/post-deploy.yml` | 本番の公開後の確かめ（ページが開ける・版・CSP）。失敗したら本人に課題を作る | Vercel の本番の公開が成功したとき、手で動かしたとき |
| `.github/dependabot.yml` | 依存部品の版の更新（npm と GitHub Actions、月に1回まとめて） | 月に1回 |
| `.github/pull_request_template.md` | 取り込み前の確認の欄（印刷の見た目を変えたときの実機の確かめを含む） | プルリクエストを作るとき |

## `ci.yml` の手順

| 順番 | 手順 | コマンド | 失敗の条件 |
|---|---|---|---|
| 1 | 準備 | `actions/checkout`（資格情報を残さない）、`actions/setup-node`（`.nvmrc` の版）、`npm ci` | 入れられない |
| 2 | 整形 | `npm run format:check` | 形の違うファイルがある |
| 3 | 静的チェック | `npm run lint` | 違反がある（`dangerouslySetInnerHTML`・通信の書き方・アイコンの丸ごとの取り込みの禁止を含む） |
| 4 | 型チェック | `npm run typecheck` | 型の誤りがある |
| 5 | 単体・画面の部品のテストとカバレッジ | `npm run test:unit`、`npm run test:coverage` | テストの失敗、または行カバレッジが 80% 未満 |
| 6 | ビルド | `npm run build` | 失敗する |
| 7 | ページの大きさ | `npm run size` | 圧縮後 200KB を超える |
| 8 | 弱点の検査 | `npm audit --omit=dev --audit-level=high` | 本番の部品に深刻度「高」以上の弱点がある |
| 9 | 通しのテスト | `npx playwright install --with-deps chromium webkit`、`npm run test:e2e` | 1つでも失敗する。失敗したら Playwright の報告を7日間残す |

安全のための設定：
- `permissions: contents: read` にしている。
- `pull_request_target` は使わず、秘密の値も使わない。他人のフォークからのプルリクエストにも、秘密の値は渡らない。
- 同じブランチで新しい実行が始まると、古い実行を止める（`concurrency`）。
- 30分で打ち切る。
- 使う Actions は、版の番号を固定している。

## Build and Test との対応

| Build and Test のコマンド（test-results.md） | CI の手順 |
|---|---|
| `npm run format:check`・`npm run lint`・`npm run typecheck` | 2・3・4 |
| 各作業単位の `npx vitest run …`（31 のコマンド。どれも `test:unit` の対象のフォルダに入る） | 5（`npm run test:unit`） |
| `npx vitest run --coverage src/domain src/storage src/i18n` | 5（`npm run test:coverage`） |
| `npm run build`・`npm run size` | 6・7 |
| `npm audit --omit=dev --audit-level=high` | 8 |
| 各作業単位の `npx playwright test e2e/…`、`npm run test:e2e` | 9（`playwright test` が `e2e/` のすべてを動かす） |
| `measure-load.mjs`（開く速さ） | CI には入れない。理由は下の「CI に入れないもの」 |

## ブランチと取り込み

GitHub Flow で進める。作業ごとに `main` から短いブランチを切り、プルリクエストで通常のマージをする。

`main` のブランチ保護（GitHub の画面で本人が設定する。`docs/deployment.md`「画面で行う設定」）：
- 直接のプッシュを禁止し、プルリクエストを必須にする。
- 必須のチェックは、CI の `checks` と Vercel のプレビューのビルド。
- レビューの承認は必須にしない（ひとり開発）。

## 作ったものの置き場

使わない。Vercel が GitHub と連携して、次のように動く。
- プルリクエストごとにプレビューを作る。
- `main` に取り込むと、本番に公開する。

本番のアドレスは、リポジトリの変数 `PRODUCTION_URL` に入れる。秘密の値ではない。

## CI に入れないもの

| もの | 理由 | 代わりの確かめ |
|---|---|---|
| 開く速さ（NFR3.1・NFR3.2） | CI の機械の速さが揺れるため、合否の基準にすると、関係のない変更で落ちる | Build and Test で `measure-load.mjs` で測った。大きさの上限（手順7）で、遅くなる主な原因を止める |
| 実機・Edge・Firefox | GitHub Actions では動かせない（実機がない）。Edge と Firefox は、team.md で自動の対象を Chromium と WebKit に決めた | 本人が手で確かめる（`docs/deployment.md`） |
| 本番のページの確かめ | 公開のあとでないとできない | `post-deploy.yml` |
