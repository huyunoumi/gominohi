# 公開の仕組み（infrastructure-specification） — U3 言語と設定の守り（u3-language-and-safety）

参照：
- U1 の仕組み `construction/u1-walking-skeleton/infrastructure-design/infrastructure-specification.md`
  - Vercel Hobby の静的な配信、vercel.json の CSP と Cache-Control。U3 でもそのまま使う
- U2・U4 の仕組み（各作業単位の `infrastructure-design/infrastructure-specification.md`）
- U3 の作り `construction/u3-language-and-safety/nfr-design/`（performance-design.md・security-design.md・logical-components.md）
- U3 の中身の動き `construction/u3-language-and-safety/functional-design/functional-spec.md`
  - 言語の判定・切り替え、カード、最初の状態に戻すは、すべてページの中の流れで、通信を伴わない

U3 はページの中の機能を足すだけです。サーバー・データベース・外部のサービスは増えません。公開の仕組みは U1 と同じものを使います。この段階で質問はありません。

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| 動かす場所（compute） | U1 と同じ。Vercel Hobby の静的な配信だけ（サーバーの処理なし） | 言語の判定もブラウザの中で `navigator.languages` を読むだけ（BR1.1） |
| 通信の経路（networking） | U1 と同じ。ページの読み込みだけ。CSP（vercel.json）は変えない | 翻訳の部品や外部のフォントを読まない（NFR5.10・NFR10.4） |
| 保存（storage） | U1 と同じ。利用者のブラウザの保存領域 `gominohi-calendar:settings`（schemaVersion 1）。`language`・`notices` の区分は U1 からある。形も値の範囲も変えない | U3 は値を入れて読むだけ。古い版に戻しても読める（U2 の「戻し先の版で読めるかの確かめ」は不要） |
| 環境 | U1 と同じ。プルリクエストごとのプレビューと、`main` の本番 | team.md の Deployment |
| 設定の書き方（IaC） | U1 と同じ。vercel.json と GitHub の設定ファイル。U3 では vercel.json を変えない | CSP を変えないことは、U1 の通しのテストと公開後の確認で確かめ続ける |
| ページの言語の初期値 | `index.html` の `<html lang="ja">` はそのまま。起動後に表示の言語に合わせて変える（NFR4.11） | 読み込み中の一瞬だけ `ja` になるが、中身が描かれる前に変わる |
| 大きさ | U1 と同じ上限（圧縮後 200KB）。新しい依存部品は足さない | NFR3.12・NFR8.4 |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| Vercel（Hobby） | cdn | U1 と同じ（vercel.json の headers・Cache-Control） | U3 で設定は変えない。言語でページを分けない（同じ URL） |
| GitHub Actions | CI | U1 の ci.yml を使う。U3 の通しのテストのファイルが加わる（cicd-pipeline.md） | 新しい手順（job）は足さない |
| 利用者のブラウザの保存領域 | storage | U1 と同じ鍵・同じ版 | 起動から設定を変える操作までは書き込み0回（NFR7.11） |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| 保存領域の鍵 `gominohi-calendar:settings` | U1（SettingsStorage） | U2・U3・U4 | 保存の層のつなぎだけが触る。U3 は保存の層に `protected` を足し、起動の流れの順を変える |
| vercel.json（CSP・Cache-Control） | U1 | U2・U3・U4 | U3 では変えない |
| ci.yml・package.json のスクリプト | U1 | U2・U3・U4 | U3 は `test:e2e` の対象に U3 のファイルを足すだけ |
| docs/deployment.md（手順書） | U1 | U2・U3・U4 | U3 は変えない（保存の形を変えないため、互換の確かめは不要） |

## Assumptions & Open Questions

- [assumption] Vercel Hobby の利用条件（個人の非商用利用）は U1 のときと変わらない。
