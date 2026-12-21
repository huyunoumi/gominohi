## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-20T05:52:41Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/inception/contract-design/contract-summary.md > C2「版の決まり」と C1 SettingsStorage（reportUnreadable / save） | Q1 は「知らない版のデータは上書きしない」と決めた。しかし components.md の ADR-006 では、保護中を抜けるのは利用者が設定を変えて確定したときで、そのとき全区分を書く（元の内容は置き換わる）。VERSION_UNKNOWN も同じ保護中として扱うと、1つ前の公開版に戻して設定を1回変えるだけで、新しい版のデータが消える。契約には、VERSION_UNKNOWN の保護が DATA_UNPARSABLE の保護と違って「抜けない」のか、`save` が保護中にどう振る舞うかが書かれていない。 | 理由の記号ごとに保護の扱いを決めて書く。VERSION_UNKNOWN は上書きしない（`save` は書かずに失敗を返し、画面は「保存されない」警告を出す）のか、ADR-006 と同じく確定で置き換えるのか。後者なら Q1 の文言を直す。あわせて `save` の保護中の動作と、利用者の操作でない書き込みをしない決まりを C1 に書く。 | New |
| R-02 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/inception/contract-design/contract-summary.md > C2「版の決まり」の「足すだけ」の変更 | 足すだけの変更では版の番号を上げず、古い版は知らない項目を持つデータを読むと決めている。ところが SettingsStorage は「各区分の写しから全体を今の版で書く」ので、戻した古い版が1回保存すると、新しい版が足した項目が黙って消える。戻し方（team.md Deployment）は「古い版に戻しても保存データを読めるか」だけを確かめる設計で、この消失は守られない。 | 次のどちらかを書く。(a) 古い版は読み込んだ未知の項目を写しに保持し、書くときにそのまま書き戻す。(b) 足す変更でも、保存の形の変更は版の番号を上げ、古い版は VERSION_UNKNOWN として扱う。あわせて公開前の確認を、読めることから「戻した版の保存で項目が消えないこと」に広げる。 | New |
| R-03 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/contract-design/contract-summary.md > C1 SettingsStorage.load | `load` は `status: unreadable` だけを返し、理由の記号（DATA_UNPARSABLE / VERSION_UNKNOWN / SHAPE_INVALID）を返さない。Q2 で決めた「記号をコンソールに出す」を `load` の失敗について実装できない。 | `load` の返り値に理由の記号を足すか、`status()` から取れるようにする。 | New |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/contract-design/contract-summary.md > 共通の約束：Result と reason_codes | 理由の記号に抜けや曖昧さがある。(1) 「毎週」と「第N週」の混在、未知の frequency に対応する記号がない（FR4.2）。(2) 名前の改行や制御文字に対応する記号がない（FR2.1）。(3) 読み込み時に ICON_UNKNOWN / COLOR_UNKNOWN と CONTENT_INVALID のどちらを使うか不明。(4) `validate` は Result を1つしか返さないため、複数の欄が同時に不正なときの優先順位が決まっていない。 | `RULE_INVALID` などの記号を足す。読み込み時にどの記号を使うかを書く。`validate` の複数不正の扱い（最初の1つを返すか、一覧を返すか）と優先順位を決める。 | New |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/contract-design/contract-summary.md > 画面に出すもの（messageFor）と Result.detail | `WEEKDAY_FULL` の画面の文には曜日が要るが、`detail` は「任意で記録用」とされ、`messageFor(reasonCode, params?)` の params が何から作られるか決まっていない。 | 画面の文に要る差し込みの値の渡し方を決める。例：`Result` に画面用の `params` を足し、`detail`（記録用）と分ける。 | New |
| R-06 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/contract-design/contract-summary.md > C1 / C2 notices 区分と最初の状態に戻す流れ（C4） | (1) `notices` 区分は CalendarScreen の持ち物だが、`loadSection` の窓口と記号の対応がなく、不正な `noticeId` や `dismissed` の型の扱いが決まっていない。(2) 「最初の状態に戻す」は `resetToDefaults`、`clearTitle`、案内の戻しと3回の保存を伴う。途中で失敗したときの扱い（部分的に戻った状態）が、どちらの Result を画面に出すかを含めて書かれていない。(3) `clearTitle` が C1 の PrintSheet と C4 の両方に出ており、持ち主が U1 か U4 か曖昧。 | `notices` の読み込み時の確かめを決める。戻す流れの途中失敗の扱いを C4 に1〜2行で書く。C1 の `clearTitle` に「持ち主 U4」と注記する。 | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| 検証ツール | 実行していない | この段階のブリーフにツールの指定がなかった。次の確認は人の目で行った：unit-of-work-dependency.md の辺4本（U2→U1、U4→U1、U3→U1、U3→U4）は C1〜C4 に対応し、輪はない。components.md の7部品の操作・SavedSettings の4区分と C1・C2 の食い違いはない。ADR-006 の保護中と ADR-007 の戻す流れは、上の2件の Major を除いて整合している。外部への送信を持つ契約はない。open questions は、何を止めるか（U1、U2）を名指ししている。 |

### Summary

契約の網羅性は良好です。辺ごとの契約があり、部品の呼び出し口は components.md と一致し、外部への送信もありません。ただし、版の決まりに2つの穴があります。VERSION_UNKNOWN の「上書きしない」が ADR-006 の「確定で置き換わる」と衝突していること。足すだけの変更が、戻した古い版の保存で消えることです。どちらも版の決まりの文面の修正で直せます。Major は2件なので READY としますが、承認の前に利用者に判断してもらってください。
