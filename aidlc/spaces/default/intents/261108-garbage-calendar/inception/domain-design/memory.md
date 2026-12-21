<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs. Add observations at the review step, not by editing here directly.

## Interpretations

- 2026-12-13T14:20:00Z — サーバー・データベースなし（project.md）なので、部品はすべてブラウザの中で動くプログラム。保存先（ブラウザの保存領域）は部品ではなく外部の依存として扱う。質問は部品の境界5点（種類と収集ルール、決まりと画面、保存、言語、印刷と画面）に絞った
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->

- 2026-12-13T12:20:00Z — レビュー（NOT-READY、重大3・軽微3）を受けて直した：保存の部品は形だけを確かめ、中身は持ち主が確かめる。全体を1つで書き、壊れた内容は利用者が変えるまで守る（ADR-006）。初期値の名前は言語の部品、「最初の状態に戻す」の流れはメイン画面（ADR-007）。編集画面は並びの部品の表示文を使う。要件と部品の対応表を追加し、対応表の対象を部品名だけにした。各 ADR に採らなかった案を2つずつ書いた
