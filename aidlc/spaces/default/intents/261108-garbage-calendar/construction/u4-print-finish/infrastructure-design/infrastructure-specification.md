# 公開の仕組み（infrastructure-specification） — U4 印刷の仕上げ（u4-print-finish）

参照：
- U1 の仕組み `construction/u1-walking-skeleton/infrastructure-design/infrastructure-specification.md`
  - Vercel Hobby の静的な配信、vercel.json の CSP と Cache-Control。U4 でもそのまま使う
- U2 の仕組み `construction/u2-type-customization/infrastructure-design/infrastructure-specification.md`
- U4 の作り `construction/u4-print-finish/nfr-design/`（performance-design.md・security-design.md・logical-components.md）
- U4 の中身の動き `construction/u4-print-finish/functional-design/functional-spec.md`
  - タイトルの保存と印刷は、すべてページの中の流れで、通信を伴わない

U4 はページの中の機能を足すだけです。サーバー・データベース・外部のサービスは増えません。公開の仕組みは U1 と同じものを使います。この段階で質問はありません。

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| 動かす場所（compute） | U1 と同じ。Vercel Hobby の静的な配信だけ（サーバーの処理なし） | タイトルの保存も印刷も PDF の作成も、利用者のブラウザの中で動く（BR2.5） |
| 通信の経路（networking） | U1 と同じ。ページの読み込みだけ。CSP（vercel.json）は変えない | PDF はブラウザの印刷画面で作るため、外への通信は増えない（NFR5.8・NFR10.3） |
| 保存（storage） | U1 と同じ。利用者のブラウザの保存領域 `gominohi-calendar:settings`（schemaVersion 1）。`printTitle` の区分は U1 からある。形も値の範囲も変えない | タイトルは文字列のままで、上限は30文字（BR1.1） |
| 環境 | U1 と同じ。プルリクエストごとのプレビューと、`main` の本番 | team.md の Deployment |
| 設定の書き方（IaC） | U1 と同じ。vercel.json と GitHub の設定ファイル。U4 では vercel.json を変えない | CSP を変えないことは、U1 の通しのテストと公開後の確認で確かめ続ける |
| 大きさ | U1 と同じ上限（圧縮後 200KB）。新しい依存部品は足さない | NFR3.10・NFR8.3 |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| Vercel（Hobby） | cdn | U1 と同じ（vercel.json の headers・Cache-Control） | U4 で設定は変えない |
| GitHub Actions | CI | U1 の ci.yml を使う。U4 の通しのテストのファイルが加わる（cicd-pipeline.md） | 新しい手順（job）は足さない |
| 利用者のブラウザの保存領域 | storage | U1 と同じ鍵・同じ版 | タイトルの書き込みは、0.5秒の区切り・欄を離れたとき・印刷の前の3つのきっかけだけ |
| 利用者のブラウザの印刷画面 | 印刷・PDF の作成 | `@page { size: A4 landscape; margin: 10mm }`（U1 のまま） | 外のサービスは使わない |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| 保存領域の鍵 `gominohi-calendar:settings` | U1（SettingsStorage） | U2・U3・U4 | 保存の層のつなぎだけが触る。U4 は保存の層と起動の流れを変えない |
| vercel.json（CSP・Cache-Control） | U1 | U2・U3・U4 | U4 では変えない |
| ci.yml・package.json のスクリプト | U1 | U2・U3・U4 | U4 は `test:e2e` の対象に U4 のファイルを足すだけ |
| docs/deployment.md（手順書） | U1 | U2・U4 | U4 は実機の印刷の確かめの手順を足す |

## Assumptions & Open Questions

- [assumption] Vercel Hobby の利用条件（個人の非商用利用）は U1 のときと変わらない。
