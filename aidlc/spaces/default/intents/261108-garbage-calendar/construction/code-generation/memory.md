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
- [u2-type-customization] 開発者エージェントへの指示が長すぎて渡せず、本人の選択（「このまま私が作る」）で会話の中で直接、計画と TDD の順に作った。小窓を重ねたときの inert は、子の effect が先に動くため描いた順の番号で並べ直して直した。testid は U1 の `type-editor-*` を残し、仕様の `editor-*` との違いを code-summary.md に記録した。検証のコマンドは最後まで通った（単体367件、処理の行カバレッジ 99.17%、gzip 85.42KB、通しのテスト19件成功・1件は計画どおり省略）。
- [u4-print-finish] 計画どおり TDD で作り、確かめのコマンドは終了コード 0（425件・e2e 29件）。Chromium は計算後の枠線を1pxに切り上げるため、e2e の基準を1px以下にした。PrintPanel は revision が自分の保存より大きいときだけ外からの変更とみなす（親の描き直しの遅れで欄を上書きしないため）。生の U+2028 は正規表現の構文を壊すので、文字コードの集合で取り除く。
- [u3-language-and-safety] Deviation: 英語の初期名 Recyclables (bottles & cans) が名前の上限20文字を超え、英語で保存すると開き直すたびに読み込み失敗になる食い違いが見つかった。本人の判断で Recyclables に短くし、要件・ストーリー・U1 の entities.md も直した。初期名の長さのテストを足した。
