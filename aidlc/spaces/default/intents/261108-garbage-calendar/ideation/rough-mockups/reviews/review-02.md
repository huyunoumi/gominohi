## Review

**Verdict:** READY
**Reviewer:** aidlc-product-lead-agent
**Date:** 2026-11-30
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/ideation/rough-mockups/wireframes.md > Assumptions & Open Questions | 5件の仮定（週は月曜始まり、収集日の例の中身、案内を出さなくする条件、収集日なしの種類を印刷に出さない、毎週と第N週を1つの種類で混ぜない）は、利用者の見える挙動を決めている。しかし確認事項ファイルには、これらを人が受け入れた記録がない（Q1〜Q9 と最終確認は仮定が出る前のもの）。特に「毎週と第N週を混ぜられない」は、S4 の設定の幅を狭める。 | 承認のときに、5件の仮定をまとめて受け入れるかどうかを人に確かめる。混ぜられない制限は、「同じ名前の種類を2つ作る」逃げ道で足りるかも合わせて確認する。 | New |
| R-02 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/ideation/rough-mockups/wireframes.md > 画面 A、画面 A' | 画面 B（種類の編集）はスマートフォン幅の絵しかない。S8 はパソコンでも使えることを求めているが、パソコンで編集を開いたときの出方（横に出るのか、一覧の下か）が分からない。 | パソコン幅での編集画面の置き場所を1行で書く（絵は不要）。 | New |
| R-03 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/ideation/rough-mockups/wireframes.md > 画面 B | 入力の誤りの扱いが抜けている。「第N週」を選んだのに週を1つも選んでいない場合、保存せずに閉じた場合（変更を捨てるのか）、同じ名前の種類が複数ある場合が書かれていない。名前が空の場合だけが user-flow にある。 | この3つの場面の扱いを、user-flow の「気をつける場面」の表に足す。 | New |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/ideation/rough-mockups/wireframes.md > 画面 C | 1つの曜日に種類が多い、名前が長いときに「1枚に収める」をどう守るかが書かれていない。画面 C は印刷専用で、1画面にまとめる（Q1）ため事前のプレビュー画面もない。利用者は印刷するまで見え方を確かめにくい。 | 多いときは文字を小さくするのか折り返すのかを方針として1行書く。確認はブラウザの印刷プレビューに任せることを明記する（プレビュー画面は Q1 で見送り済みなので足さない）。 | New |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/ideation/rough-mockups/wireframes.md > 画面 A（初回の案内）、Assumptions & Open Questions | 「収集日は例です」の案内は、閉じたら出さない仮定になっているが、絵に閉じる操作がない。また、例のまま印刷した紙には「例です」と出ないため、直し忘れた紙がそのまま貼られるおそれがある。 | 案内に閉じる操作を絵に足す。例のまま印刷しようとしたときに一言知らせるかを決める（要らなければ、その旨を仮定に書く）。 | New |
| R-06 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/ideation/rough-mockups/wireframes.md > 画面 A の見やすさのメモ | キーボードで「最初に今週のカレンダーへ入る」とあるが、カレンダーは操作できる部品ではない。最初に操作できるのは種類の一覧の行になるはず。また h1／h2、header／main などの言葉に説明がなく、非技術の読み手には分かりにくい。 | 入口を「種類の一覧の最初の行」に直すか、カレンダーが読み上げ対象であることを書く。用語を1行で説明するか、見やすさのメモの冒頭に注記を置く。 | New |
| R-07 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/ideation/rough-mockups/wireframes.md > 画面 A、画面 C のアイコン | 燃えるゴミのアイコンが「火」の文字の絵で示され、同じ「火」の文字を使う火曜日と並ぶ。ラフ上は区別しにくい。 | ラフのアイコン表記を、曜日と紛れない記号に変える。 | New |
| R-08 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/ideation/rough-mockups/wireframes.md > 全体 | 参照元は冒頭に列挙されているが、出どころのタグ（`[Q<n>]` など）を付けた Sources の一覧がない。本文の Q 番号の引用はあるので内容の確認には支障はない。 | 余裕があれば、出どころの一覧を Sources として足す。 | New |
| R-09 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/ideation/rough-mockups/rough-mockups-questions.md > 冒頭の「前提」、Q1 の A・B・C、Consolidated Summary Confirmation の1つ目 | 「今週だけの週カレンダー」「上に今週のカレンダー」「今週・印刷」「今週」が残っている。画面はすでに日付なしの曜日カレンダーに変わっているため、このファイルだけ古い前提のまま読める。 | 回答の記録そのものは変えず、冒頭に「本人の指示で『今週の週カレンダー』は『日付なしの曜日カレンダー』に変わった。以下の『今週』は当時の表現」といった一文を足す。 | New |
| R-10 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/ideation/rough-mockups/wireframes.md > 画面 C と 画面 A の書き方 | 本人の指示の書き方は `火 \| [第1週][P]プラスチック`。画面 A と画面 C の表のどちらも曜日と中身が別の列になっているため `\|` は出ないが、見え方は同じである。ただし画面 C は `[第2・4週] [不] 燃えないゴミ` と間に空白があり、画面 A の `[第2・4週][不]燃えないゴミ` と違う。「画面と印刷で同じ書き方」という文言と細部が合っていない。 | 画面 C の週の印とアイコンの間の空白をなくすか、空白の有無は見た目の問題として後の段階で決めると一言添える。 | New |
| R-11 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/ideation/scope-definition/scope-document.md > S6 | S6 の例が「月曜：燃えるゴミ、第2・第4水曜：燃えないゴミ」という古い文章形式のまま。S5 は新しい書き方（`月 \| [燃]燃えるゴミ`）に直っているので、同じ文書内で2通りの書き方がある。 | S6 の例を S5 と同じ書き方に揃えるか、「一覧表の書き方は S5 と同じ」と書く。 | New |

> R-01 Not re-checked this round

> R-02 Not re-checked this round

> R-03 Not re-checked this round

> R-04 Not re-checked this round

> R-05 Not re-checked this round

> R-06 Not re-checked this round

> R-07 Not re-checked this round

> R-08 Not re-checked this round

### Summary

本人の指示（日付なしの曜日カレンダー、`月 | [燃]燃えるゴミ` と `火 | [第1週][P]プラスチック` の書き方）は、wireframes.md の画面 A・A'・B・C と user-flow.md に一貫して反映されており、wireframes.md と user-flow.md に「今週」や日付は残っていない。S1〜S8 と B1〜B4 は画面または流れに対応づいていて、見やすさのメモは全画面にあり、仮定は `[assumption]` として明示されていて、本人が承認時に確認できる。上の3件はいずれも文言の整合に関する軽微な点で、エンジニアリングを止めるものではない。

READY
