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

- 2026-12-20T11:00:00Z — U1 の NFR Design：新しく聞くことはなく、方針のまとめだけ確認（Looks correct）。決まり・保存・画面・通し・公開の設定の層に分け、保存領域へのつなぎは1か所、不具合の受け皿を1つ置く

- 2026-12-20T11:30:00Z — レビュー NOT-READY（Major 3、Minor 2）。直した：CSP はプレビューと本番に同じ値で付けプレビューのツールバーを切る（vercel.json は2つを区別しない）、CI でも同じ headers で配る、NFR8.1〜NFR10.1 の作りを足す、記録は決まった項目だけで例外の文を出さない、error・unhandledrejection の受け口、禁止する通信の書き方の一覧。security-requirements.md の仮定も合わせて直した

- 2026-12-20T11:45:00Z — 2回目のレビュー READY（前回5件すべて解消、新しく Minor 2件）。公開後の確認を本番・成功だけに絞ること、NFR6.2 の行の書き方を直した

- 2026-12-20T10:47:00Z — U2 の NFR Design：U1 の道具と配り方の中で決めるだけなので質問なし。小窓の振る舞い（指す場所・inert・Escape・Tab の閉じ込め）は ModalFrame の1つにまとめ、TypeEditor と ConfirmDialog で使う。記号の一覧は model/types の1か所にし、線画・絵文字の表と一致することをテストする。CSP は変えない

- 2026-12-20T11:10:00Z — U2 の NFR Design レビュー READY（Major 2・Minor 3）を受けて直した：書記素の数え方は countCharacters を countGraphemes に置き換えて1か所にし、Segmenter は使うときに作る（今はモジュールの先頭で作るので、ない環境で落ちる）。記号の型を LINE_ICON_CODES と EMOJI_ICON_CODES に分ける（Record<IconCode, Icon> の型エラーを避ける）。小窓は body 直下に描き、inert は積んで外す。二度押しの印は finally で下ろす。Segmenter がない環境の読み込みの長さは NFR7.4 の例外として注記
- [u4-print-finish] 質問はなし。タイトルの処理を src/domain/printTitle.ts と PrintSheetModel.ts に移して、カバレッジの対象に入れる作りにした（NFR9.7 のレビュー指摘への対応）。印刷は押した操作の中で、時計を止める→保存→flushSync→window.print を同期で行う。
- [u4-print-finish] レビューの指摘で、壊れたタイトルの読み込みは U1 の BR4.3（1区分でも不正なら全体を初期値）に合わせた。保存の層と起動の流れは変えない。onSaveTitle は revision も返し、自分の保存を外からの変更と取り違えないようにした。
- [u3-language-and-safety] レビューで Localization の窓口（fallback）と startUp の新しい手順を明記した。起動で setLanguage を呼ばない（区分が非 null になるため）。
