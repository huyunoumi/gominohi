## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-20T08:11:24Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/functional-design/functional-spec.md > 状態の移り変わり > 編集画面（TypeEditor）と保存領域（SettingsStorage） | 状態図に抜けがある。TypeEditor の Invalid 状態から「保存を押す」遷移がない（確かめが通れば Closed、通らなければ Invalid のままのはずだが、Editing に戻らないと再保存できない書き方になっている）。SettingsStorage でも ReadyDefaults で保存に失敗したときの行き先がない。実装者が推測することになる。 | Invalid からの「保存を押す」（成功なら Closed、失敗なら Invalid のまま）を足す。ReadyDefaults からの書き込み失敗（SaveFailed へ）も足す。 | New |
| R-02 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/functional-design/functional-spec.md > 流れ1 手順3、rules.md > BR4.3 | C1 では `reportUnreadable` は「保護中にする」、`status` は `protected` を返すと決めている。一方 U1 の設計は保護を U3 に送り（Q2：A）、reportUnreadable を「知らせる」としか書いていない。U1 でのこの2つの窓口の動き（記録するだけか、protected を true にするか、保存を止めないか）が書かれていない。 | U1 での reportUnreadable と status().protected の動きを一文で決める（例：記録に出すだけで protected は常に false、保存は止めない。U3 で保護を足す）。 | New |
| R-03 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/functional-design/rules.md > BR4.2 | C2 は版の番号が「数でない・負など、版として読めないもの」を unreadable（DATA_UNPARSABLE）とするが、BR4.2 は「数でない」としか書いていない。0・負・小数の境界が決まっておらず、境界テスト（team.md の重点）が書けない。 | 版の番号の有効な範囲（1以上の整数）を書き、0・負・小数・文字列を DATA_UNPARSABLE にすると決める。 | New |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/functional-design/rules.md > BR5.4、traceability.json > AC5.1.3 | AC5.1.3 は BR5.4（1枚に収まる）に対応づけているが、U1 で何をもって確かめるかが決まっていない。stories.md は「データを渡すテスト」としているが、単体テストの画面環境では A4 横1枚に収まるかは測れない。「収まらないことがテストで分かったら」という書き方は、確かめる手段がないまま通ってしまう。 | 通しのテスト（ブラウザ上の印刷表示）で測る項目にするか、確かめを U4 に送ると明記する。U1 で確かめる範囲（文字の大きさ 10pt 以上と折り返しの指定、上限データでの表示）を分けて書く。 | New |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/functional-design/functional-spec.md > Assumptions & Open Questions、rules.md > BR4.5 | 「保存できませんでした…」の知らせも「保存しました」と同じ2秒で消える想定になっている。設定が残らないという重要な知らせが2秒で消えると、読み取りが間に合わない利用者がいる。 | 失敗の知らせは成功より長く出す、または利用者が閉じるまで出すと決める。表示の長さを BR4.5 に書き、テストできる形にする。 | New |
| R-06 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/functional-design/rules.md > BR2.1・BR4.3、functional-spec.md > 流れ1 手順2 | ブラウザの言語による初期の言語の決め方（FR9.2）と英語の初期名を U1 で作る書き方になっている。unit-of-work.md は FR9.2 と初期5種類の英語名を U3 の作るものにしており、C1 の Localization.loadSection の記述とのあいだで持ち主がずれている。U1 のあいだは、英語のブラウザで開くと切り替えの手段がない英語画面になる。 | U1 でブラウザの言語判定を作るのかを明記する（C1 に従って作るなら、unit-of-work.md の U3 の項との違いと、U1 で確かめる範囲を書く）。作らないなら、U1 は常に日本語で始めると決める。 | New |
| R-07 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/functional-design/rules.md > BR3.3 | 収集ルールの表示文の書き方が一部しか決まっていない。英語で曜日が3つ以上のとき（例：Mon, Wed & Fri）と、第N週で曜日が複数のときの並べ方・区切りが書かれていない。BR3.2 は週の印だけを決めている。 | 曜日が1つ・2つ・3つ以上の場合の日本語と英語の書き方を表にして決め、テストの例にする。 | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| validate（ステージ定義の検証ツール） | 実行していない | この依頼では検証ツールの指定がなかったため、成果物を読んで、受け入れ基準とBRの対応と、C1〜C3 との整合を人手で確かめた。 |
| traceability の人手照合 | 問題なし | stories.md の8本のストーリーの受け入れ基準31件すべてが traceability.json の coverage にある。BR1.1〜BR6.4 の全 BR が coverage か reverse のどちらかに載っている。 |
| C1〜C3 との整合 | 概ね整合 | 理由の記号の順序・storageKey・schemaVersion・知らない項目の書き戻し・読み取り専用は C2 と一致する。newer の知らせ文だけ C2 の文言と違うが、Q3：A で決まっており、BR4.4 に U3 へ送ると書いてある。 |

### Summary

U1 の流れ、状態、BR、受け入れ基準との対応は、C1〜C3 と要件に沿っていて、実装者が大きく迷う点はありません。Critical と Major はなく、状態図の抜け、reportUnreadable の U1 での動き、版の番号の境界、1枚に収まる確かめの手段、失敗の知らせの長さ、言語判定の持ち主、表示文の書き方の7点は、直すと実装とテストが書きやすくなる Minor です。
