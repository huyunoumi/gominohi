# 公開の仕組み（infrastructure-specification） — U2 種類のカスタマイズ（u2-type-customization）

参照：
- U1 の仕組み `construction/u1-walking-skeleton/infrastructure-design/infrastructure-specification.md`（Vercel Hobby の静的な配信、vercel.json の CSP と Cache-Control。U2 でもそのまま）
- U2 の作り `construction/u2-type-customization/nfr-design/`（performance-design.md・security-design.md・logical-components.md）
- U2 の中身の動き `construction/u2-type-customization/functional-design/functional-spec.md`（追加・編集・削除はすべてページの中の流れで、通信を伴わない）
- 部品の設計 `inception/domain-design/components.md`、約束 `inception/contract-design/contract-summary.md`

U2 はページの中の機能を足すだけです。サーバー・データベース・外部のサービスは増えず、公開の仕組みは U1 と同じものを使います。この段階で質問はありません。

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| 動かす場所（compute） | U1 と同じ。Vercel Hobby の静的な配信だけ（サーバーの処理なし） | U2 の機能はすべて利用者のブラウザの中で動く |
| 通信の経路（networking） | U1 と同じ。ページの読み込みだけ。CSP（vercel.json）は変えない | 線画はプログラムの中の絵、絵文字は端末の文字で、外への通信は増えない（NFR5.6） |
| 保存（storage） | U1 と同じ。利用者のブラウザの保存領域 `gominohi-calendar:settings`（schemaVersion 1）。形は変えない | 保存の値（アイコンの記号）の範囲が広がるだけ（NFR7.7） |
| 環境 | U1 と同じ。プルリクエストごとのプレビューと、`main` の本番 | team.md の Deployment |
| 設定の書き方（IaC） | U1 と同じ。vercel.json と GitHub の設定ファイル。U2 で vercel.json は変えない | CSP を変えないことは、U1 の通しのテストと公開後の確認で確かめ続ける |
| 大きさ | U1 と同じ上限（圧縮後 200KB）。線画は名前付きで13個だけ取り込む | NFR3.5 |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| Vercel（Hobby） | cdn | U1 と同じ（vercel.json の headers・Cache-Control） | U2 で設定の変更なし |
| GitHub Actions | CI | U1 の ci.yml に、U2 の通しのテストのファイルと ESLint の決まりが加わる（cicd-pipeline.md） | 新しい手順（job）は足さない |
| 利用者のブラウザの保存領域 | storage | U1 と同じ鍵・同じ版 | 書き込みは保存の1回だけ |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| 保存領域の鍵 `gominohi-calendar:settings` | U1（SettingsStorage） | U2・U3・U4 | 保存の層のつなぎだけが触る。U2 は保存の形を変えない |
| vercel.json（CSP・Cache-Control） | U1 | U2・U3・U4 | U2 では変えない。変えるときはその作業単位の設計で決め、公開後の確認の値も一緒に変える |
| ci.yml・package.json のスクリプト | U1 | U2・U3・U4 | U2 は `test:e2e` の対象に U2 のファイルを足すだけ |

## Assumptions & Open Questions

- [assumption] Vercel Hobby の利用条件（個人の非商用利用）は U1 のときと変わらない。
