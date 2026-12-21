<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs. Add observations at the review step, not by editing here directly.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-11-29T10:34:01Z — Q2=B の収集日の例は架空の組み合わせにし、実在の自治体の日程と誤解されないよう「例です」の案内を初回に出す形にした。

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-11-30T00:00:00Z — 本人の指示で「今週の週カレンダー」を「日付を出さない曜日カレンダー」に変更（表記：月 | [燃]燃えるゴミ、火 | [第1週][P]プラスチック）。承認済みの scope-document・intent-backlog・feasibility 資料の該当行も合わせて直した。

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-11-29T10:34:01Z — Q9=C（基準は決めない）だが、色を自由に変えられるため「色だけに頼らずアイコンと名前を並べる」は守る前提とした。白黒印刷でも読めることと一致する。

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-11-29T10:34:01Z — 週の始まり（月曜）と、1種類に毎週と第N週を混ぜない扱いは仮定。用意するアイコンの数と絵柄は後の段階で決める。
