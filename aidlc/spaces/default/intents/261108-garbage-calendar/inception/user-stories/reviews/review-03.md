## Review

**Verdict:** READY
**Reviewer:** aidlc-product-lead-agent
**Date:** 2026-12-13T02:38:13Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/inception/user-stories/stories.md > US4.1 (AC4.1.2, AC4.1.3), US6.1 (AC6.1.2), US6.6 (AC6.6.3) | Must（最小版）のストーリーに、Should の機能が前提になる受け入れ基準が入っています。AC4.1.2 は「第1週だけの種類」を作る必要があります（初期値には無く、作れるのは US3.2・US2.4 だけです）。AC4.1.3 は英語表示（US1.3・US6.5）が前提です。AC6.1.2 は名前・アイコン・色・タイトル・言語の変更（US2.x・US5.2・US6.5）が前提です。AC6.6.3 は名前に `<script>` を入れる操作（US2.1）が前提です。US4.1 の INVEST 欄は「US3.2 がなくても最小版で確かめられる」と書いていますが、AC4.1.2 はそれと矛盾します。このままだと、最小版の承認時に Must の6本を全部は合格にできません。 | Must のストーリーの基準は、最小版にある機能だけで合否が出せる形にしてください。Should に依存する基準（AC4.1.2、AC4.1.3、AC6.1.2 の一部、AC6.6.3）は、対応する Should のストーリー（US3.2、US1.3 または US6.5、US2.1、US5.2）へ移すか、「この基準は US○○ の完成後に確かめる」と明記してください。US4.1 の INVEST 欄も実態に合わせて直してください。 | Resolved (reviewer) |
| R-02 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/user-stories/stories.md > US6.3 AC6.3.2 | 要件 FR7.4 は「一部だけ不正な場合も、初期値で開いたうえで、読み込めなかったことを知らせる」と定めています。しかし AC6.3.2 は「画面は止まらない。読み込めなかったことが出る」とだけ書き、どの内容で表示するかを書いていません（初期値で出すのか、読める種類だけ残すのか）。AC6.3.1 は初期値と明記しており、書き方がそろっていません。開発者が推測で決めることになり、QA も期待値を書けません。 | AC6.3.2 の Then に「初期値で表示される」（FR7.4 のとおり）を明記してください。AC6.3.3（壊れた内容を上書きしない）が一部不正のケースにも当てはまるか、1文で書いてください。 | Resolved (reviewer) |
| R-03 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/user-stories/stories.md > 一覧表と US1.3 の「要件」欄、aidlc/spaces/default/intents/261108-garbage-calendar/inception/user-stories/traceability.json > FR1.1・FR10.1 の target | traceability.json は FR1.1 と FR10.1 を US1.3 に対応づけていますが、stories.md の US1.3 の要件欄は FR9.1、FR9.2、FR9.5 だけです。AC1.3.2 は初期値の英語名と見出し・タブ名を確かめているので、内容は合っています。表記だけがそろっていません。逆に US2.1 の AC2.1.6（`<b>` が文字として出る）は NFR6 に当たりますが、NFR6 の対応先は US6.6 だけです。US2.1 の FR9.4a には、US2.1 内に対応する基準がありません（AC6.5.3 が確かめています）。 | US1.3 の要件欄に FR1.1、FR10.1 を足してください。NFR6 の対応先に US2.1 を足してください。US2.1 の FR9.4a は、AC6.5.3 が確かめることを注記するか、要件欄から外してください。 | Resolved (reviewer) |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/user-stories/stories.md > US5.1 AC5.1.3 | 「種類が20、名前20文字、全種類が同じ曜日」という状態は、最小版では種類を追加できない（US2.4 は Should）ため、画面操作では作れません。また、US5.1 の AC5.1.2 の「用紙を A4 横にして」は、アプリが A4 横を指定するのか、利用者が選ぶのかが読み取れません。 | AC5.1.3 には「保存内容を用意して確かめる」と前提の作り方を書いてください。AC5.1.2 には、アプリが用紙の向きを A4 横で指定するのか、利用者が選ぶのかを書いてください。 | Resolved (reviewer) |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/user-stories/stories.md > US4.3 AC4.3.3、US4.4 AC4.4.1 | AC4.3.3 は「画面のラフの見やすさのメモのとおり」と書くだけで、見出しの階層の中身も参照先のパスも書いていません。QA が基準を読んだだけでは確かめられません。AC4.4.1 の操作の一覧は、案内を閉じる、タイトル入力、最初の状態に戻す、保存・キャンセルを含まず、NFR4 の「すべての操作をキーボードだけで」に足りません。また Esc で閉じる（AC4.4.3）は要件に明記がなく、出どころが示されていません。 | AC4.3.3 に参照先（wireframes.md の該当メモ）と階層の期待値を書いてください。AC4.4.1 の一覧に、案内を閉じる・タイトル入力・最初の状態に戻す・保存・キャンセルを足し、AC4.4.3 の出どころ（NFR4 の解釈）を注記してください。 | Resolved (reviewer) |
| R-06 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/user-stories/stories.md > US6.3 AC6.3.5、US1.2 | AC6.3.5 の「以前の形式」は、初版には存在しないため、初版の時点ではテストできません。また、要件の仮定「複数タブで編集したら最後の保存が残る」と、英語表示での案内の文言には、対応する基準がありません。 | AC6.3.5 には「保存形式を変える版から有効になる」と明記し、初版では形式の版番号を保存しているかを確かめるにとどめてください。複数タブの仮定と英語の案内文は、基準にするか、設計の段階に送ると明記してください。 | Resolved (reviewer) |
| R-07 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/user-stories/stories.md > US6.3（AC6.3.1・AC6.3.2） | US3.3 を外して「種類には必ず曜日がある」と決めたが、保存内容に曜日が1つもない種類が入っていた場合を壊れた内容とみなすか書かれていない。 | AC6.3.2 の例に「曜日が空の種類」を加えるか、読み込み時の扱いを1文で書く。 | Resolved (reviewer) |
| R-08 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/user-stories/stories.md > US3.1 AC3.1.4 と US3.2 AC3.2.2 | AC3.1.4 は「毎週」を選んだ場合の曜日なしの保存を止める。「第N週」のときに曜日が空で週だけ選んだ場合の扱いは AC3.2.2（週が空）と分けて書かれていない。 | AC3.1.4 に「毎週・第N週のどちらでも」と書くか、第N週で曜日が空の場合の基準を足す。 | Resolved (reviewer) |
| R-09 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/user-stories/stories.md > US1.2 AC1.2.1 | 「収集日は例です」の案内文は日本語しか書かれていない。英語表示のときの文言と、英語で出ることを確かめる基準がない。 | 英語の案内文を書くか、AC1.3.2 に案内文も英語で出ることを加える。 | Resolved (reviewer) |
| R-10 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/user-stories/stories.md > ストーリー一覧（US4.1〜US4.3） | US4.4 を外したあと、US4 の番号は 4.1〜4.3 で終わっている。内容に矛盾はなく、全24本・Must 6・Should 18 の数も一覧と一致している。traceability.json の FR3.3 → US2.6、NFR4 → US4.3、requirements.md の NFR4、wireframes.md の見やすさのメモも、キーボード操作は求めないという本人の決定と合っている。残る指摘は番号の扱いだけ。 | 対応は任意。欠番がないので、このまま進めてよい。 | New |

> R-02 Reviewer note: AC6.3.2 の Then に「初期値で出て、設定を読み込めなかったことが出る」と明記された。AC6.3.3・AC6.3.4 も AC6.3.1 と AC6.3.2 の両方を対象にしている。

> R-07 Reviewer note: AC6.3.2 の例に「曜日が1つもない種類がある」が加わり、壊れた内容として扱うことが読み取れる。

> R-08 Reviewer note: AC3.2.5 が追加され、「第N週」で曜日が空の場合も保存できず理由が出る、と AC3.1.4 と同じ決まりで書かれた。

> R-09 Reviewer note: AC1.2.1 に、英語表示では同じ意味の英語の案内が出ること（文言は設計で決める）が加わった。基準として確かめられる。

### Summary

前回の Minor 4件（R-02、R-07、R-08、R-09）はすべて直っている。US4.4 を外したことで、上流の要件、トレーサビリティ、ワイヤーフレームとの間に矛盾は残っていない。開発とテストが迷わず着手できる状態なので READY とする。
