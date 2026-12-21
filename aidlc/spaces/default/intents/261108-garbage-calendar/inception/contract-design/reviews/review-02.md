## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-20T05:57:30Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/inception/contract-design/contract-summary.md > C2「版の決まり」と C1 SettingsStorage（reportUnreadable / save） | Q1 は「知らない版のデータは上書きしない」と決めた。しかし components.md の ADR-006 では、保護中を抜けるのは利用者が設定を変えて確定したときで、そのとき全区分を書く（元の内容は置き換わる）。VERSION_UNKNOWN も同じ保護中として扱うと、1つ前の公開版に戻して設定を1回変えるだけで、新しい版のデータが消える。契約には、VERSION_UNKNOWN の保護が DATA_UNPARSABLE の保護と違って「抜けない」のか、`save` が保護中にどう振る舞うかが書かれていない。 | 理由の記号ごとに保護の扱いを決めて書く。VERSION_UNKNOWN は上書きしない（`save` は書かずに失敗を返し、画面は「保存されない」警告を出す）のか、ADR-006 と同じく確定で置き換えるのか。後者なら Q1 の文言を直す。あわせて `save` の保護中の動作と、利用者の操作でない書き込みをしない決まりを C1 に書く。 | Resolved (reviewer) |
| R-02 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/inception/contract-design/contract-summary.md > C2「版の決まり」の「足すだけ」の変更 | 足すだけの変更では版の番号を上げず、古い版は知らない項目を持つデータを読むと決めている。ところが SettingsStorage は「各区分の写しから全体を今の版で書く」ので、戻した古い版が1回保存すると、新しい版が足した項目が黙って消える。戻し方（team.md Deployment）は「古い版に戻しても保存データを読めるか」だけを確かめる設計で、この消失は守られない。 | 次のどちらかを書く。(a) 古い版は読み込んだ未知の項目を写しに保持し、書くときにそのまま書き戻す。(b) 足す変更でも、保存の形の変更は版の番号を上げ、古い版は VERSION_UNKNOWN として扱う。あわせて公開前の確認を、読めることから「戻した版の保存で項目が消えないこと」に広げる。 | Resolved (reviewer) |
| R-03 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/contract-design/contract-summary.md > C1 SettingsStorage.load | `load` は `status: unreadable` だけを返し、理由の記号（DATA_UNPARSABLE / VERSION_UNKNOWN / SHAPE_INVALID）を返さない。Q2 で決めた「記号をコンソールに出す」を `load` の失敗について実装できない。 | `load` の返り値に理由の記号を足すか、`status()` から取れるようにする。 | Resolved (reviewer) |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/contract-design/contract-summary.md > 共通の約束：Result と reason_codes | 理由の記号に抜けや曖昧さがある。(1) 「毎週」と「第N週」の混在、未知の frequency に対応する記号がない（FR4.2）。(2) 名前の改行や制御文字に対応する記号がない（FR2.1）。(3) 読み込み時に ICON_UNKNOWN / COLOR_UNKNOWN と CONTENT_INVALID のどちらを使うか不明。(4) `validate` は Result を1つしか返さないため、複数の欄が同時に不正なときの優先順位が決まっていない。 | `RULE_INVALID` などの記号を足す。読み込み時にどの記号を使うかを書く。`validate` の複数不正の扱い（最初の1つを返すか、一覧を返すか）と優先順位を決める。 | Resolved (reviewer) |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/contract-design/contract-summary.md > 画面に出すもの（messageFor）と Result.detail | `WEEKDAY_FULL` の画面の文には曜日が要るが、`detail` は「任意で記録用」とされ、`messageFor(reasonCode, params?)` の params が何から作られるか決まっていない。 | 画面の文に要る差し込みの値の渡し方を決める。例：`Result` に画面用の `params` を足し、`detail`（記録用）と分ける。 | Resolved (reviewer) |
| R-06 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/contract-design/contract-summary.md > C1 / C2 notices 区分と最初の状態に戻す流れ（C4） | (1) `notices` 区分は CalendarScreen の持ち物だが、`loadSection` の窓口と記号の対応がなく、不正な `noticeId` や `dismissed` の型の扱いが決まっていない。(2) 「最初の状態に戻す」は `resetToDefaults`、`clearTitle`、案内の戻しと3回の保存を伴う。途中で失敗したときの扱い（部分的に戻った状態）が、どちらの Result を画面に出すかを含めて書かれていない。(3) `clearTitle` が C1 の PrintSheet と C4 の両方に出ており、持ち主が U1 か U4 か曖昧。 | `notices` の読み込み時の確かめを決める。戻す流れの途中失敗の扱いを C4 に1〜2行で書く。C1 の `clearTitle` に「持ち主 U4」と注記する。 | Resolved (reviewer) |
| R-07 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/contract-design/contract-summary.md > 冒頭の参照行（3行目） | 回答の参照が「Q1：A、Q2：A」のままです。本人が確定した Q2 は C（成功か失敗か＋理由の記号を、画面には出さず記録だけにする）で、本文は C の内容になっています。参照行だけが古く、読む人を迷わせます。 | 参照行を「Q1：A、Q2：C」に直す。 | New |
| R-08 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/contract-design/contract-summary.md > C1 SettingsStorage.saveAll と reset_flow | `saveAll` の Result に返す記号が書かれていません。新しい版（読み取り専用）のときに `NEWER_VERSION_READ_ONLY` を返すかどうかも、知らない項目を書き戻すかどうかも明記がありません。「最初の状態に戻す」を読み取り専用や保護中の状態で行った場合の挙動が実装者の判断に残ります。 | `saveAll` の Result の記号を `save` と同じ一覧で書き、読み取り専用のときは書かないこと、知らない項目は戻しても残すか消すかを一文で決める。 | New |
| R-09 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/contract-design/contract-summary.md > C1 Localization.loadSection と C2 language | 保存データの `language` は `null`（選んでいない）を取れますが、`loadSection` が `null` を受け取ったときの結果（ok なのか `LANGUAGE_UNKNOWN` なのか）が決まっていません。初回起動はこの経路を必ず通ります。 | `null` は ok（ブラウザの言語で決める等）と明記する。 | New |
| R-10 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/contract-design/contract-summary.md > Result `params` と `WEEKDAY_FULL` | 複数の曜日を選んで、複数の曜日がいっぱいのとき、`params` の weekday が1つだけなのか、どれを指すのかが決まっていません。`codes` は記号しか持たないため、各曜日の文言を出せません。 | 最初に満杯の曜日1つを `params` に入れる、または曜日の一覧を入れる、のどちらかに決める。 | New |

> R-01 Reviewer note: 新しい版は読み取り専用の別の状態になり、`save` は `NEWER_VERSION_READ_ONLY` を返し、書き込みは一切しません。ADR-006 の保護は、読めないデータ（`DATA_UNPARSABLE`）だけに適用されます。C2 の「版の決まり」と C1 の `status.readOnly` が整合しています。

> R-02 Reviewer note: SettingsStorage が知らない区分・項目を覚えて書き戻す決まりが C2 に入りました。公開前の確認にも「保存しても新しい版の項目が消えない」が加わっています。

> R-03 Reviewer note: `load` は status（ok / missing / unreadable / newer / unavailable）と code を返します。

> R-04 Reviewer note: `RULE_MIXED`、`order_of_codes`、validate 用の `codes`、`CONTENT_INVALID` の detail、改行を入力時に取り除く決まりが入りました。

> R-05 Reviewer note: `params` が Result に加わり、`WEEKDAY_FULL` の例で使い方が示されています。

> R-06 Reviewer note: `CalendarScreen.loadSection`、reset の流れ（register のあと saveAll を1回）、`clearTitle` の持ち主が U4（C4）であることが書かれました。

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| なし（このステージには検証ツールの指定がありません） | 実行なし | 約束の参照（C1〜C4、ADR-006・ADR-007、記号の一覧と C3 の文言）を人の目でたどって確かめました。壊れた参照や循環は見つかりませんでした（C4 は U4 から U3 への一方向）。 |

### Summary

前回の Major 2件と Minor 4件はすべて直っています。直したことで新しく入った問題は、いずれも軽微な書き漏らしです（参照行の Q2 の誤り、`saveAll` の結果の記号、`language: null` の読み込み、`params` の複数曜日）。READY ですが、承認前に直しておくと実装者の判断が減ります。
