# 公開の仕組み（infrastructure-specification） — U1 最小版（u1-walking-skeleton）

参照：U1 の作り方 `construction/u1-walking-skeleton/nfr-design/performance-design.md`・`security-design.md`・`logical-components.md`、部品の一覧 `inception/domain-design/components.md`、U1 の設計 `construction/u1-walking-skeleton/functional-design/functional-spec.md`、約束 `inception/contract-design/contract-summary.md`、回答 `infrastructure-design-questions.md`、進め方 team.md（Deployment）、決まり project.md。

このサービスにはサーバー・データベース・ログイン・計測がありません（project.md の決まり）。そのため、公開の仕組みは「静的なファイルを Vercel の無料プランで配る」ことと「GitHub の自動チェック」だけです。クラウドの資源（AWS など）は使いません。

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| 動かし方 | 静的なファイル（HTML・プログラム・スタイル・アイコン）を Vercel の配信網から配る。サーバーで動く処理はない | 利用者のデータを受け取るサーバーを作らない決まり。設定は利用者のブラウザの中だけに保存する |
| 通信の出入り | 入ってくるのはページの読み込みだけ。ページから外へ出る通信はない（CSP の `connect-src 'self'` と、通信の書き方の禁止で守る。security-design.md） | 設定や入力を外へ送らない決まり（NFR5.1） |
| 保存 | 利用者のブラウザの保存領域（localStorage）だけ。サービス側の保存はない | 決まり（ALWAYS ブラウザ内だけに保存） |
| 環境 | 手元（`npm run dev`）／プレビュー（プルリクエストごとに Vercel が自動で作る。確認用で、ステージング相当）／本番（`main` に取り込むと自動で公開。`*.vercel.app` のアドレス） | team.md の Deployment。独自ドメインは使わない |
| 環境の違い | プレビューと本番は、同じビルドの手順・同じ `vercel.json`（CSP などの指示を含む）。違うのはアドレスと、本番のアドレスを入れるビルド時の公開の設定値だけ | プレビューで確かめたものが本番と同じになるように（security-design.md） |
| 設定の書き方 | Vercel の設定はリポジトリの `vercel.json` に書き、コードと一緒に管理する。Vercel の画面で変えるのは、リポジトリの連携・ツールバーを切る設定・フォークの保護だけにし、変えた項目を README に記録する | 画面で変えた設定はコードに残らないため、記録で補う |
| 大きさ | 圧縮後 200KB 以下のページ（performance-design.md）。Vercel 無料プランの転送量・ビルド時間の上限に対して十分小さい | 無料の範囲に収める決まり（NFR8.1） |
| 費用 | 0円。GitHub の公開リポジトリ（自動チェックは無料）と Vercel の無料プラン（Hobby）だけ | 決まり（NEVER 有料のサービス） |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| Vercel（Hobby） | 配信網（cdn）とビルド | 本番のブランチは `main`。ビルドは `npm ci` のあと `npm run build`、置く場所は `dist`。Node の版はリポジトリの `.nvmrc`・`package.json` の `engines` と同じ LTS（22）に合わせる | Vercel Analytics・Speed Insights・Web Analytics は有効にしない（計測なしの決まり）。プレビューのツールバーは切る |
| Vercel の指示（`vercel.json` の `headers`） | 応答に付ける指示 | すべてのページに CSP（security-design.md の固定値）、`X-Content-Type-Options: nosniff`、`Referrer-Policy: no-referrer`。名前にハッシュが付いたファイル（`/assets/*`）は `Cache-Control: public, max-age=31536000, immutable`、HTML は `Cache-Control: public, max-age=0, must-revalidate` | 値はこの1か所だけに書く。CI の通しのテストでも同じ値を読んで付ける（cicd-pipeline.md） |
| Vercel のフォークの保護 | プレビューを作るかどうかの判断 | 他人のフォークからのプルリクエストは、本人が Vercel で許可するまでプレビューを作らない（Vercel の Git のフォーク保護を有効のままにする） | 他人のコードに Vercel の環境の値が渡らないように |
| ページの版の印 | 公開後の確認で「今公開した版」を見分ける | ビルドのときに、Vercel がビルドに渡すコミットの値を `<meta name="app-version">` としてページに埋め込む。秘密の値ではない | cicd-pipeline.md の公開後の確認 |
| 本番のアドレスの公開の設定値 | 印刷の下の欄に出すアドレス（functional-design Q1） | Vercel の環境の値 `VITE_PUBLIC_SITE_URL` に本番の `*.vercel.app` のアドレスを入れ、ビルドのときに埋め込む。秘密の値ではない | 決まった本番のアドレスは、本人が Vercel のプロジェクトを作ったときに決まる |
| GitHub（公開リポジトリ） | コードの置き場所、自動チェック | ブランチ保護（`main` への直接のプッシュ禁止、決まった自動チェックがすべて通ること）。secret scanning とプッシュ時の保護。弱点の通知（Dependabot alerts）と弱点を直す版のプルリクエスト（Dependabot security updates）。外部の協力者のプルリクエストで自動チェックを動かすには本人の承認が要る設定。リポジトリの変数 `PRODUCTION_URL`（秘密ではない） | 本人が U1 の前に準備する（external-dependency-map.md） |
| Dependabot（版の更新） | 依存部品の新しい版のお知らせ | npm の部品：月に1回、ふつうの版の更新を1つのプルリクエストにまとめる。GitHub Actions の部品：月に1回、まとめて1つ。弱点を直す版は見つかりしだい別に届く（Q2：A） | 届いたプルリクエストにも全部の自動チェックが走る |

使わないもの：データベース、キャッシュの仕組み（Vercel の配信網の分を除く）、通知の仕組み、検索、独自の DNS、負荷の分散。どれも静的なページには要りません。

## Shared Infrastructure

U1〜U4 はすべて同じ1つのページ（同じリポジトリ・同じ Vercel のプロジェクト・同じ `vercel.json`）を作ります。

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Vercel のプロジェクトと `vercel.json` | U1 | U2・U3・U4 | `vercel.json` の CSP の値を変えるときは、security-design.md の固定値もあわせて直し、レビューを受ける |
| GitHub の自動チェックの手順（`.github/workflows/`） | U1 | U2・U3・U4 | 自動チェックを外したり、失敗しても取り込める形にしたりしない（決まり） |
| 保存領域の1つの名前（C1 の窓口） | U1 | U2・U3・U4 | 読み書きは SettingsStorage の窓口だけから（contract-summary.md の C1） |

## Assumptions & Open Questions

- [assumption] Vercel のプレビューのツールバーを切る設定の場所（プロジェクトの設定の画面か、環境の値か）は、作る段階で Vercel の資料で確かめる（security-design.md の仮定を引き継ぐ）。
- [assumption] `vercel.json` の `headers` が `dist` の中のファイルの名前（`/assets/*`）に当たるかは、最初のプレビューで応答の指示を見て確かめる。
- [assumption] 本番のアドレス（`*.vercel.app` の名前）は、本人が Vercel のプロジェクトを作るときに決める。決まるまでは、印刷の下の欄にアドレスを出さない（ビルド時の値が空なら出さない）。
