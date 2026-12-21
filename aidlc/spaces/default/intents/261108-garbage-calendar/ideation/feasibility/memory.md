<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs. Add observations at the review step, not by editing here directly.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

- 2026-11-27T01:43:23Z — 「第N週」をその月のN回目の曜日と仮定; 多くの自治体の数え方に合わせたが、カレンダー行で数える解釈もあるため要件で確定する。

## Deviations
- 2026-11-27T01:43:23Z — AWS 関連の質問と support agents（AWS・コンプライアンス）の評価を省略; 公開先が Vercel に決まっており、協力者の参加もオフのため。コンプライアンス観点は Q6 と仮定 A4 で代替した。
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
- 2026-11-27T01:43:23Z — 共有リンク取り込み時に既存設定を上書きするか追加するか; Q5 では取り込みのみ決定、扱いは要件で決める（I2）。
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
