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

- 2026-12-13T13:00:00Z — U3 は「最初の状態に戻す」でタイトルを空にするため U4 を前提にした。U2 と U3 を独立させるため、各作業単位が自分の文言を日本語・英語の両方で書く決まりにした。最小版の範囲は refined-mockups の表に合わせた（AC3.1.5 の5種類の理由も U1）

- 2026-12-13T13:20:00Z — レビュー READY（Major 2・Minor 3）を受けて直した：保存の4区分と版の読み替えの仕組みを U1 に移し、U3・U4 は版を上げない。U1 で第N週の読み込みの確かめと、編集画面で第N週の種類を開いたときの動き（週は表示のみ、そのまま残す）を決めた。U1 の完了の条件を追加。作業単位どうしの作る順の例は削除（作業単位の中の順は stage の決まりなので残す）。traceability.json は1つの対象しか書けないため U1 のままとし、対応表に説明を書いた
