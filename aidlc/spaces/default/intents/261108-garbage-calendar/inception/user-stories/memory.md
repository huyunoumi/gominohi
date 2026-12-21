<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs. Add observations at the review step, not by editing here directly.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-12-11T00:00:00Z — 最小版の範囲を「毎週の曜日の設定まで」と解釈した。team-practices が第1〜第5週のルールを残りの機能に挙げているため。第N週の表示は初期値に含まれるので Must にした
- 2026-12-11T00:00:00Z — 英語の利用者はペルソナにせず P2 の中で扱った（Q1：A）。英語表示のストーリーは US1.3・US6.5 に置いた

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-12-11T12:00:00Z — 確認役のレビュー（READY）のあと、Major 2件と Minor の大半を直した。Must の中で Should が前提の受け入れ基準には「初版の完成時に確かめる」と明記した。英語の案内文の基準は追加していない（US1.3 の英語表示で足りると判断）
- 2026-12-13T00:00:00Z — 本人の指示で US3.3（収集日なし）を外した。種類と収集日は必ずセット。US3.1 に AC3.1.4（曜日なしでは保存できない）を足し、requirements.md の FR4.4・FR3.1 と wireframes.md の仮定も同じ内容に直した
- 2026-12-13T03:00:00Z — 本人の指示で US4.4（キーボードだけで操作する）を外した。パソコンはマウス前提。requirements.md の NFR4・FR3.3 と wireframes.md のキーボードの記述も直した。全24本

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-12-11T00:00:00Z — NFR8（費用）は N/A、NFR9（カバレッジ）・NFR10（公開後の確認）は後の段階へ送った。利用者の操作ではないため、ストーリーにすると INVEST の Valuable を満たさない

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
