<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs. Add observations at the review step, not by editing here directly.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-12-03T03:55:00Z — org.md の既定から3点を本人の答えで変更：取り込みは通常のマージ（Q1）、テストは TDD（Q4）、本番公開は main への取り込みを承認とみなす（Q8）。

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-12-03T03:55:00Z — Q7 は公開を選択。安全面の質問にチャットで答え、ハンドル名と noreply アドレス、既存2コミットの書き換え（実行時に再確認）で個人情報の公開を避ける形にした。

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-12-03T03:55:00Z — 収益化は未定（Q12）。収益化する場合は Vercel の無料プランの条件と「無料の範囲に収める」の決まりを見直す。既存2コミットを書き換える時期も未定。
