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

- 2026-12-20T00:00:00Z — Q2 の本人の答え「理由の記号はログ出力のみ、画面には出さない」を、記号はブラウザのコンソールにだけ出し（外部へ送らない）、画面には記号に対応する日本語・英語の文を出す、と解釈した。まとめの確認で本人が Looks correct

- 2026-12-20T06:10:00Z — レビュー READY（Major 2・Minor 4）を受けて直した：知らない新しい版のデータは読み取り専用（一切書かない、NEWER_VERSION_READ_ONLY）とし、ADR-006 の保護中と分けた。知らない項目は覚えて書き戻す。load が記号を返す、params・codes・RULE_MIXED・並び順・notices の確かめ・リセットは saveAll で1回、clearTitle の持ち主は U4

- 2026-12-20T06:30:00Z — 2回目のレビュー READY（前回の指摘はすべて解決、新しい Minor 4件）を受けて直した：参照行を Q2：C に、saveAll の記号と読み取り専用・知らない項目の扱い、language が null のときは成功でブラウザの言語、WEEKDAY_FULL は params.weekdays にすべての曜日
