## Review

**Verdict:** READY
**Reviewer:** aidlc-product-lead-agent
**Date:** 2026-12-13T10:51:05Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/inception/refined-mockups/mockups.md > 画面 C（下の行のサービス名とアドレス 8pt）／design-system-mapping.md > 文字（補助の文字 8pt） | 要件 FR6.2 は「一覧表の文字は印刷時に 10pt 以上」としているが、Q6 で足した下の行を 8pt の灰色にしている。「補助の情報だから本文ではない」という理屈はモックアップ側にしか書かれておらず、要件との食い違いが承認されないまま残る。灰色の値と白い紙に対する明るさの差（NFR4 の 4.5:1）も書かれていない。 | 次のどちらかにする。(a) 下の行も 10pt 以上にする。(b) 要件 FR6.2 に「下の行のサービス名とアドレスは対象外」と明記し、人の承認を得る。どちらの場合も、下の行の文字色と紙に対する明るさの差（4.5:1 以上）を書く。 | Resolved (reviewer) |
| R-02 | Minor | mockups.md > 画面 C「文字の大きさ」／requirements.md > FR6.2 | FR6.2 は「収まらないときは文字を小さくせず、行の中で折り返す」。モックアップは「種類が多いときは 14pt から 10pt まで小さくし、それでも収まらなければ折り返す」で、書き方が合っていない。10pt 以上は守られているので、読み方次第でどちらも通る。 | 「14pt を既定とし、10pt を下限とする」と FR6.2 の表現をそろえる。または、14pt から 10pt に下げる条件（何種類・何文字を超えたら）を書く。AC5.1.3 のテストが同じ条件で書けるようにする。 | Resolved (reviewer) |
| R-03 | Minor | mockups.md > 画面 B-1・画面 A、「用意するアイコン」表／requirements.md > FR3.1 | FR3.1 は新しい種類の初期アイコンを「ごみ箱」とするが、モックアップはアイコン表で 1 番目を「ゴミ袋」とし、B-1 の図は 🗑 のままで、絵柄が三つに分かれている。 | 絵柄を「ゴミ袋」か「ごみ箱」のどちらかに決め、FR3.1・アイコン表・図の表記をそろえる。 | Resolved (reviewer) |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/refined-mockups/interaction-spec.md > 種類の一覧（Accessibility：行はボタン）と ▲▼ | 行全体を「ボタン」とし、その中に ▲ ▼ のボタンを入れる作りになっている。ボタンの中にボタンを入れる構造は、押す対象や読み上げが不安定になる。 | 行の「編集を開く部分」と ▲▼ を並んだ別の部品にする。または押せる範囲の分け方を明記する。 | Resolved (reviewer) |
| R-05 | Minor | interaction-spec.md > 印刷（iPhone Safari の案内）／mockups.md > 画面 A | AC5.4.1 の案内文はスマートフォン幅のときに出すと spec にあるだけで、画面 A の図にも文言（日本語・英語）にもない。 | 画面 A に案内の位置と日本語の文言を 1 行足す。英語は「作るときに訳す」と同じ扱いで構わない。 | Resolved (reviewer) |
| R-06 | Minor | mockups.md > 最小版（Must）で作る範囲 | 最小版の画面 B は「曜日の選択（毎週）と保存」だけで、閉じる・キャンセルの操作がない。印刷の下の行（アドレス）と空タイトルの既定値（FR6.3）が最小版に入るかどうかも書かれていない。 | 最小版の画面 B に「戻る／キャンセル」を含めることを書く。印刷の下の行と既定タイトルを最小版に含めるか決めて表に書く。 | Resolved (reviewer) |
| R-07 | Minor | mockups.md > 画面 A・画面 B-1（「5/20」「(5/20)」）／状態ごとの表示 | 「5/20」が名前の文字数と種類の数の両方に使われていて、見分けにくい。印刷の下の行の英語表示（サービス名）も書かれていない。保存の失敗（容量いっぱいなど、開いた後に起きるもの）と複数のタブで同時に開いたときの扱いも、状態に書かれていない。 | 種類の数は「5 / 20 種類」のようにラベルをつける。英語表示の下の行は「Garbage Day Calendar」とする。開いた後の保存失敗は warning-storage と同じ扱いか、範囲外かを一文で決める。 | Resolved (reviewer) |
| R-08 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/refined-mockups/accessibility-checklist.md > 項目4 | 項目4の「計算済み：5.34〜11.52:1」の下限が、背景を #FAFAF7 に変えた後の値と合うか確かめられない。再計算では補助の文字が背景で 6.21:1、赤のエラー文字が背景で 5.38:1、カードで 5.62:1 で、5.34 に当たる組み合わせが見当たらない。 | 項目4の範囲を、いまの色の値で計算し直した数値に書き換える（下限は 5.3 台のままでも 4.5:1 以上の条件には影響しない）。 | New |
| R-09 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/refined-mockups/mockups.md > 状態ごとの表示／週の印 | 週の印の札の背景 #F1E9E0 は暖色のベージュのままで、「淡い灰色の角丸の小さな札」という説明と、中立の線 #E7E5E0 に変えた新しい背景の方針とが少しずれている。 | 札の色を中立寄りに直すか、説明を「淡いベージュ」に合わせる。作るときに決めても構わない。 | New |

> R-01 Reviewer note: 印刷の下の行が 10pt・#6B5B4E になり、FR6.2 の 10pt 以上と合った。mockups.md と design-system-mapping.md の値が一致している。白い紙に対する明るさの差は 6.5:1 で、書かれた「6.4:1 以上」の条件を満たす。

> R-02 Reviewer note: 「多いときも小さくせず折り返す」に改まり、縮める書き方は残っていない。

> R-03 Reviewer note: 初期アイコンはごみ箱に統一されている（mockups.md の例も 🗑 で一致）。

> R-04 Reviewer note: 行のボタンの中の ▲▼ が、別の部品として並べる書き方に直った。

> R-05 Reviewer note: 画面 A に iPhone 向けの印刷案内の位置と文言があり、スマートフォンの幅のときだけ出すことが仮定として書かれている。

> R-06 Reviewer note: 最小版の画面 B に閉じる操作（戻る・×・キャンセル）が入り、既定タイトルと下の行も範囲に書かれている。

> R-07 Reviewer note: 種類の数は「5種類（最大20）」、文字数は「5/20」と分かれた。下の行の英語表示と、使用中の保存失敗の扱い（warning-storage と同じ）も書かれている。

### Summary

前回の R-01 から R-07 はすべて直っている。背景を #FAFAF7 にした変更は、方針（mockups.md）・色の表（design-system-mapping.md）・本文のコントラスト（12.26:1 と 12.82:1、再計算で一致）で整合している。残るのは数値の書き方と色の説明のずれだけで、エンジニアが質問なしに作り始められる。
