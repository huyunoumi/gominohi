## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-21
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u3-language-and-safety/functional-design/functional-spec.md > 流れ A 手順2〜4、rules.md > BR1.2 | 初期値の5種類の名前を表示の言語で入れる手順が、`missing`・`unavailable`・`newer` の場合について書かれていない。現在の `GarbageCatalog` は作った時点で `applyDefaults(options.language())` を実行し、`loadSection` は `ok` のときにしか呼ばれない。そのため、保存がない初回（AC1.3.2 の主ケース）は、言語を先に読む手順を守っても、名前が日本語のまま残る恐れがある。現行の `startUp` は `createLocalization` と `createGarbageCatalog` を言語の決定より前に行っている。 | 手順2〜3で、「言語の決定は `createGarbageCatalog` より前に行う」か、「`ok` 以外の結果のときも決めた言語で `catalog.resetToDefaults(language)` を呼ぶ」かのどちらかを決めて書く。あわせて、`missing`・`unavailable`・`newer`・`unreadable` それぞれで英語の初期名が入ることを、テストの観点に加える。 | New |
| R-02 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u3-language-and-safety/functional-design/functional-spec.md > 流れ A 手順4、rules.md > BR1.2、entities.md > DisplayLanguage | 区分の一部が不正で全区分を初期値にするとき（U1 の BR4.3。現行コードは `localization.loadSection(null)` で言語も `null` に戻す）、保存されていた有効な言語（例：`en`）を残すのか、ブラウザの言語に戻すのかが、成文化されていない。手順4の「言語の区分が不正なときは、言語もブラウザの言語で決める」は、有効な言語は残るとも読める。一方で U1 の BR4.3 は全区分を初期値にする。残す場合は、保護中の最初の書き込みで言語の区分に何を書くかも決まっていない（`saved` の値がそのまま書かれるのか、`null` になるのか）。どちらで作っても、利用者が選んだ言語を黙って失うか、BR4.3 と矛盾する。 | 「他の区分が不正でも、有効な言語の区分は保つ（BR4.3 の例外）」か「言語も初期値（`null`、ブラウザの言語）に戻す」かを1つ決めて、BR1.2 と流れ A に書く。保護中の書き込みで言語の区分に何を書くかも書き、テストの観点に加える。 | New |
| R-03 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u3-language-and-safety/functional-design/rules.md > BR3.2・BR3.4 | 案内の × は、`unavailable` や `newer` では必ず保存に失敗する。BR3.2・BR3.4 のとおりなら、案内を閉じるたびに「保存できませんでした」の知らせが出る。さらに、利用者が閉じた警告のカードも出し直される。警告のカードと失敗の知らせの両方が `role="alert"` なので、読み上げも重なる。流れ C 手順3の「案内を閉じただけのときは『保存しました』は出さない」は、成功時だけの話に見える。 | 案内の × で書けなかったときは、失敗の知らせを出さず、カードの出し直しだけにするか、逆にするかを決める。警告のカードと失敗の知らせの読み上げが重ならないようにも決める。 | New |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u3-language-and-safety/functional-design/rules.md > BR2.1・BR2.2、entities.md > StorageStatus | 保護中の守りは、画面側（`CalendarScreen`）が自動で書かないことで成り立っている。`SettingsStorage.save` と `saveAll` は `protected` を見ずに書ける。書き込みに成功したとき、`unreadable` フラグを戻すのかも書かれていない。現行の `status()` は `protected: false` を返す。 | `protected` を実際に立てる実装と、書き込み成功時に `protected` と `unreadable` を戻すかどうかを rules.md に書く。「起動時の自動の書き込みが一度も起きない」ことを確かめるテストの観点を足す。 | New |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u3-language-and-safety/functional-design/rules.md > BR1.3 | 「今と同じ言語を選んだときは何もしない」ため、ブラウザの言語で `en` になっている利用者は、「English」を選んでも言語を保存できない（`saved` が `null` のまま）。後でブラウザの言語が変わると、表示が変わる。 | 今の言語と同じ値を選んだときでも、`saved` が `null` なら保存する、と決める。意図的に保存しないなら、その旨を書く。 | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| traceability sensor | 依頼の説明では PASS。`traceability.json` を読んで、AC1.2.1〜AC6.5.3 の 20 件すべてに対応先があることを確かめた | AC6.3.5 は N/A（初版は対象外）で、stories.md の注記と一致する。`reverse` の N/A は他の作業単位のID への参照で、問題ない |
| 上流との突き合わせ（手作業） | ADR-006・ADR-007、contract-summary の `reset_flow`・`clearTitle`・新しい版の読み取り専用、U4 の BR1.6、U1 の BR4.4・BR4.5 と矛盾なし | 守りを解く操作は ADR-006 より広いが、Q1 で A と決まっている。新しい版は ADR-006 の保護中とは別の状態として扱われている |
| 既存コードとの突き合わせ（`SettingsStorage.ts`・`Localization.ts`・`CalendarScreen.tsx`・`GarbageCatalog.ts`） | 2 件の Major（起動の順、BR4.3 と言語）と、Minor 3 件 | 実装はできるが、上の2点は実装者が推測で決めることになる |

### Summary

AC の網羅、ADR-006/007 との整合、`reset_flow`・`clearTitle`・新しい版の読み取り専用の扱いは健全で、実装できる設計。ただし Major が 2 件ある（READY の条件は Major 2 件まで）。初回起動での初期名の言語（`GarbageCatalog` が作成時に名前を決める）と、一部不正で全区分を初期値にするときの言語の扱いは、実装前に1行ずつ決めて書くとよい。
