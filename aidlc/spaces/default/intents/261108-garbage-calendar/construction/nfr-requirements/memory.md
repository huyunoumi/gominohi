<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs. Add observations at the review step, not by editing here directly.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->

- 2026-12-20T10:00:00Z — U1 の NFR：Q1〜Q3 すべて A（React＋Vite＋TypeScript、CSP を付ける、通しのテストは Chromium と WebKit）。NFR を U1 の範囲で NFR1.1〜NFR10.1 に分けた。ページの大きさの上限を圧縮後200KBと仮に決めた

- 2026-12-20T11:00:00Z — U2 の NFR レビュー READY（Major 1・Minor 5）を受けて直した：絵文字は Unicode 11.0 までに絞り 🪴・🪣・🪑 を 🌱・🧽・🛋️ に入れ替え（entities.md も更新）、対象 OS の下限を明記。保存データの検査の網羅（集合の不正・__proto__・長い名前の粗い上限）、Segmenter がない環境の扱い、線画は名前付きの取り込みだけ、小窓のキーボードの確かめ、U2 の通しのテストを test:e2e に足す、CSP を変えない

- 2026-12-20T10:41:00Z — U2 の NFR：速さ・ブラウザ・大きさの上限・道具は U1 で決めてあるため質問はなし。U2 で足すもの（絵文字の表示、編集画面の幅、二度押し、2つのタブ、版を戻したときの読み込み、書記素で数える）を U1 の続きの番号 NFR1.3〜NFR10.2 にした。新しい依存部品は足さない

- 2026-12-20T10:30:00Z — レビュー READY（Minor 5件）を受けて直した：CSP の値を固定、プレビューには CSP を付けない（Vercel の差し込みとの衝突を避ける）、弱点の検査は本番に入る依存部品で深刻度「高」以上、記録に名前・タイトルが出ないことのテスト、NFR1.1 の手での確認の範囲
- [u4-print-finish] 聞き取りの質問はなし（速さ・ブラウザ・道具は U1、保存のきっかけと確かめ方は U4 の Functional Design で決定済み）。ID は U1・U2 の続き（NFR1.4〜NFR10.3）。実機の印刷は自動では確かめられないため、手順書に Firefox・Edge・iPhone・Android を足す方針にした。
- [u3-language-and-safety] U3 は聞き取りなし。ID は U4 の続き（NFR1.5〜NFR10.4）。守りの中心は「起動から最初の操作まで書き込み0回」（NFR7.11）と新しい版の読み取り専用（NFR7.12）。
