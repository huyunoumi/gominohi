<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs. Add observations at the review step, not by editing here directly.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

- 2026-12-20T10:35:00Z — U2 は ui の作業単位だが、traceability の対象を BR の番号で示すため entities.md と rules.md も作った。rules.md の中で U1 の決まりを番号で書くと U2 の決まりの抜けと見なされたため、U1 の決まりは名前で書くことにした

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

- 2026-12-20T10:35:00Z — U2 の確認事項は Q1〜Q3 すべて A（Q3 の「AS」は A の打ち間違いと本人が確認）。アイコンは画面のデザインの12種類にリサイクルの印を足した13種類にし、缶は素材集にないので「×の付いたごみ箱」で代えた。絵文字は文字そのものではなく emoji- の記号で保存し、保存の形（C2）と版の番号を変えずに済ませた。2つのタブはあとの保存が残る（作りを簡単に保つ）

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->

- 2026-12-20T09:00:00Z — U1 の確認事項は Q1〜Q3 すべて A。entities・rules（BR1.1〜BR6.4）・functional-spec・frontend-components・traceability を作った。AC4.1.2・AC4.1.3・AC6.1.2 は後の作業単位で確かめる（N/A）、AC4.2.3・AC4.2.4 は build-and-test へ。編集画面を開いたときのフォーカスは、U1 では名前の欄が入力できないので曜日の選択の最初にした

- 2026-12-20T10:45:00Z — U2 レビュー READY（Major 1・Minor 6）を受けて直した：アイコンの値の範囲を広げても版の番号を上げない理由（U1 だけの版は公開しない）と公開前の確かめ BR6.5、addedOrder の始まりを U1 の作りに合わせて0、名前は書記素で数え変換中は切らない、TYPE_LIMIT は validate で返す、二度押しは同期の印で捨てる、曜日・週は集合で比べる、キーボードと読み上げの決まり

- 2026-12-20T09:30:00Z — レビュー READY（Minor 7件）を受けて直した：状態図の抜け2つ、U1 の reportUnreadable は保護中にしない、版の番号の境界（整数・1以上）、AC5.1.3 は通しのテストの道具で印刷の見た目を測る、「保存できませんでした」は自動で消さない、U1 の表示は日本語のみ（ブラウザの言語による決定は U3）、表示文の曜日が複数のときの書き方
- [u4-print-finish] 一覧表の A4 横・7列・文字の大きさは U1 で作成済みのため、U4 はタイトルの入力・保存と、印刷の仕上げ（色の丸の枠線、絵文字の大きさ、画面の部品をすべて隠す確かめ）に絞った。回答 Q1〜Q4 はすべて A。タイトルの入力は U2 の名前の入力と同じ作り（変換が終わってから切る、maxlength なし）にそろえた。
- [u4-print-finish] レビュー1回目（NOT-READY、Major 4件）を受けて直した。印刷は押した操作の中で同期に保存→flushSync→print、タイトルは React の状態として持つ。clearTitle は約束 C4 の文面が C1 の reset_flow と食い違っていたので、持ち主の U4 として C4 を「保存しない・いつも ok」に直し、変更の記録を contract-summary.md に残した（Deviation）。入力欄と保存値の同期に版の番号（titleRevision）を使う決まり BR1.6 を足した。
- [u3-language-and-safety] 回答は Q1〜Q5 すべて A。言語の区分を先に読む（初期値の名前を表示の言語で入れるため。今のコードは catalog を言語の読み込み前に作っている）。保護中の守りを解くのは設定を変える操作だけで、警告のカードを閉じても書かない。
