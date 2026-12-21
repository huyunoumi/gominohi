## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-20T10:35:47Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/functional-design/entities.md > 冒頭の説明（版の番号は上げない）、rules.md > BR6.4 | アイコンの取りうる値を13個・30個に広げるだけだから「足すだけ」で版の番号を上げない、としている。しかし U1 のコードは、知らないアイコンの記号を含む garbageTypes 区分全体を CONTENT_INVALID として退け、初期値で始める（src/domain/GarbageCatalog.ts の loadSection）。絵文字や glass などを保存した利用者が、Vercel で直前の U1 の版に戻すと、設定が初期値に戻る。次に保存すると上書きされるおそれもある。contract-summary.md の「足すだけ」は、新しい区分・項目に初期値を決める場合の決まりで、既存の項目の値の範囲を広げる場合は想定していない。team.md の戻し方は「保存形式を変えたら、古い版で読めるかを事前に確かめる」としている。この設計はそれを確かめておらず、また確かめる手順も示していない。 | どれか1つを選んで書く。(a) 値の範囲を広げることを「保存の形を変える」扱いにし、版の番号を上げて読み替えを書く。(b) 版は上げず、戻したときの影響（U1 の版は区分全体を捨てる）を受け入れる理由と、公開前に1つ前の版で確かめる手順を rules.md の BR6.4 に足す。(c) 戻した版が読めない区分を読み取り専用にする保護を U2 の範囲に入れる。いずれの場合も、確かめる項目を Code Generation のテストに挙げる。 | New |
| R-02 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/functional-design/rules.md > BR2.2、functional-spec.md > 7 テストで重く見る境界（種類0からの追加） | 「種類が0なら addedOrder を1にする」としている。しかし U1 の entities.md は addedOrder を min 0 とし、初期値は 0 から始める。src/domain/GarbageCatalog.ts の nextOrder も最大値 -1 + 1 で、種類が0なら 0 になる。仕様とコードが食い違っており、テスト項目「addedOrder が1」は既存の実装に通らない。 | 「今ある最大値 +1、種類が0なら 0」に直すか、1にしたい理由と U1 のコードの直し方を書く。テスト項目も合わせる。 | New |
| R-03 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/functional-design/frontend-components.md > NameInput | 「21文字目は入らない、貼り付けも20文字で切る」としているが、日本語の入力（IME）で変換中の文字をどう扱うかが書かれていない。変換の途中で見た目の文字数が20を超えると、制御された入力欄が切り詰めて変換を壊すおそれがある。また HTML の maxlength は UTF-16 の長さで数えるため、絵文字の組み合わせには使えない。前後の空白が先頭の20文字に数えられる点も明示されていない。 | 変換中（composition）は切り詰めず、確定時に見た目の文字で20文字に切ると書く。maxlength は使わない。空白を含めた生の入力で20文字で切るのか、空白を除いて数えるのかを決める。テストに、変換確定時の20文字超と、家族の絵文字を含む貼り付けを足す。 | New |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/functional-design/functional-spec.md > 流れ A 6〜7、rules.md > BR1.7、frontend-components.md > 3 入力の確かめと画面の関係 | 流れ A は、6 の validate の失敗は欄の下に出し、7 の add で TYPE_LIMIT を返すと書く。しかし src の validate は、editingId がないとき種類の上限（TYPE_LIMIT）も確かめるので、TYPE_LIMIT は 6 で返る。BR1.7 の欄の対応には TYPE_LIMIT がなく、frontend-components.md の表だけが「保存のボタンの上」としている。 | TYPE_LIMIT を6の validate が返し、表示は保存のボタンの上と BR1.7 に足す。7 は add が失敗したときの予備として残すか削る。 | New |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/functional-design/rules.md > BR2.5 | 二度押しの防止を「ボタンを押せない状態にする」としている。画面の状態の更新は次の描画まで反映されないので、同じ瞬間の2回のクリックは両方通り、種類が2つ増えることがある。 | 実行中かどうかを同期で覚えるもの（ref など）で2回目を捨てると書く。テストに、同期した2回の保存・削除のクリックを足す。 | New |
| R-06 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/functional-design/frontend-components.md > TypeEditor・ConfirmDialog・IconPicker | キーボードとアクセシビリティが一部決まっていない。Escape キーで閉じたときの扱い（編集画面は dirty の確認、小窓は「やめる」）。小窓の外側を押しても閉じない編集画面と、その上に重なる確認の小窓でのフォーカスの閉じ込めと背景の無効化。2つのタブ（tablist・矢印キーでの移動）、出す週のラジオ、週のボタンの押している状態の伝え方。保存に失敗したときの欄の対応づけ（aria-invalid・aria-describedby）。interaction-spec の TypeEditor の「操作」は「マウス・タップ」だけである。 | 上の項目ごとに、役割と動きを frontend-components.md に1行ずつ足し、キーボードだけでの追加・編集・削除の確かめを受け入れの確認に入れる。 | New |
| R-07 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/functional-design/rules.md > BR3.3 | 変更があるかの比べ方で、曜日の並び順を無視するかが書かれていない。選んだ曜日を順番を変えて元に戻した場合に、変更ありと判定されるおそれがある。週の比べ方（毎週のときは週を比べない）は書いてある。 | 曜日と週は、集合として（並びを無視して）比べると書く。テストに、曜日を選び直して元と同じにした場合を足す。 | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Mermaid 構文の目視（functional-spec.md の stateDiagram 2つ・erDiagram、frontend-components.md の flowchart） | 構文上の問題なし | 日本語のラベルは引用か「:」の後ろに置かれている。文字での説明も付いている |
| traceability.json の照合 | PASS | ストーリーの AC（US2.1〜2.5、US3.2、US4.1）28件がすべて upstream_ids と coverage にある。target の BR はすべて rules.md にある。reverse の BR2.4・2.5・3.1・5.2・6.1・6.3・6.4 にも対応先がある |
| 約束 C1〜C3 との照合 | PASS（上の Major は別） | 新しい理由の記号は足していない。WEEKDAY_FULL は編集中の種類自身を数えない。保存の形は変えない |
| テストの実行 | 未実施 | Functional Design の段階で、実行するテストの指定がない。U1 の既存コードは、読んで整合を確かめただけ |

### Summary

全 AC を網羅し、C1〜C3 と U1 の決まりとも大筋で整合しており、図の構文と対応表も問題ありません。最大の懸念は、版の番号を上げずにアイコンの値を広げると、Vercel で U1 の版に戻したときに設定が初期値に戻りうる点です（Major 1件）。そのほか Minor が6件（addedOrder の食い違い、IME・二度押し・キーボード操作、TYPE_LIMIT の扱い、変更の比べ方）あり、Major は2件以下なので READY としますが、承認の前に Major を決めてください。
