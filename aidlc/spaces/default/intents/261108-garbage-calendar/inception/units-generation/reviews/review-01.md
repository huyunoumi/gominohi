## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-13T12:25:47Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/inception/units-generation/unit-of-work.md > U3「SettingsStorage：…古い版の読み替えの仕組み」、および unit-of-work-dependency.md > 作業単位どうしのつなぎ「保存のまとまり」 | 古い版を読み替える仕組みを作るのは U3 と書かれている。一方、依存の資料は「区分を足すときは版の番号を上げ、古い版を読み替える」としていて、U4 はタイトルの区分を足すので、そこで版を上げる必要がある。しかし U4 は U3 より前に作られ（U3 が U4 を前提にしている）、U3 を前提にしない。そのため、U4 を単独で作ったとき、U1 が保存した版を読み替える仕組みがどこにもない。U4 が U3 の仕組みを必要としていることが前提の関係に表れていない。 | 読み替えの仕組みを U1 に移すか、U4 が自前で最小限の読み替えを持つと書く。U3 が足す区分（言語・案内）の読み替えは U3 が受け持つ、と持ち主を分けて書く。いずれにしても U4 が U3 なしで単独に通るようにする。 | New |
| R-02 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/inception/units-generation/unit-of-work.md > U1「GarbageCatalog」「TypeEditor」と U2「GarbageCatalog：第N週の確かめ」 | U1 の初期値には第N週の種類（金＝第2・4週、土＝第1・3週）が入っていて、保存・再読み込みもする。そのため U1 の GarbageCatalog は、読み込んだ第N週の種類を確かめて受け入れる必要がある。ところが「第N週の確かめ」は U2 の作業として書かれている。また、U1 の編集画面は「毎週」だけを扱うため、金曜・土曜の種類を押して保存したときの動き（第N週のままか、毎週に変わるか、保存できないか）が書かれていない。U1 の「保存 → 開き直し」の通しの動きがここで決まらない。 | U1 に第N週の種類の読み込み・確かめ・表示を含めると明記し、U2 は第N週の入力と、あらゆる組み合わせの確かめの追加だけにする。U1 の編集画面が第N週の種類を開いたときの扱いを、1行で決めて書く。 | New |
| R-03 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/units-generation/traceability.json > coverage の US4.1・US5.1 | 対応表では US4.1 は U1 と U2、US5.1 は U1 と U4 の両方が作ると書かれているが、traceability.json では target が U1 だけになっている。U2 と U4 が受け持つ部分（AC4.1.2、AC5.1.3）が、機械の対応表からは見えない。 | US4.1 と US5.1 に U2・U4 の対応も記録する。形式が1つのユニットしか持てない場合は、複数の作業単位に分かれるストーリーを別の項目に分ける。 | New |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/units-generation/unit-of-work-dependency.md > 同時に作れる組み合わせ、および unit-of-work-story-map.md > 作業単位の中で作る順 | 「U1 → U2 → U4 → U3」など具体的な作る順の例と、各 Unit の中の作る順が書かれている。この段階は前提の関係だけを書くことになっていて、作る順は Delivery Planning の仕事である。例は「どれにするかは次の段階」と断ってあるが、順番の記述として残ると次の段階の判断を縛りかねない。 | 具体的な順の例と「作業単位の中で作る順」の節を削除し、「U2 と U4 は同時に作れる」「U3 は U4 のあとなら U2 と同時に作れる」といった前提から言える事実だけを残す。 | New |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/units-generation/unit-of-work.md > 作業単位の一覧「種類（kind）」、U1「公開」「CI」 | 4つとも `ui` で、サーバーがない1ページという前提としては妥当。ただし U1 には CI・公開の仕組み・通しのテストの土台という、画面ではない作業も含まれている。他の単位がこれに依存する形（部品の窓口とテストの仕組みを U1 で決める）が、依存の資料にだけ書かれていて、U1 の完了の条件になっていない。 | U1 の説明に、他の単位が使う土台（部品の窓口、テストと CI の仕組み）が U1 の完了の条件であることを一文で書く。種類（kind）は `ui` のままでよい。 | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| 前提の関係の目視確認（unit-of-work-dependency.md の yaml） | 4つの作業単位、輪なし。U1 は前提なし、U2・U4 は U1 のみ、U3 は U1・U4。文章・表・mermaid 図と一致 | 問題なし |
| 参照の確認（部品・ID） | 7つの部品名はすべて components.md と一致。U3 の「前提：U4」は FR8.1・ADR-007 とも合う | 問題なし |
| ストーリーの網羅 | 対応表は 23 本すべて、行数 U1:8・U2:7・U3:6・U4:4 が数字どおり。traceability.json の 23 項目と一致（ただし複数単位の2行は上の Minor） | 問題なし（Minor 1件） |
| 最小版の範囲（mockups.md「最小版（Must）で作る範囲」） | U1 の「作るもの／作らないもの」は表と一致。team.md の最小版（初期値、表示、保存と再表示、印刷用一覧、Vercel のプレビュー）も含む | 上の Major 2 の穴を除けば、通しで動く最小版として成り立つ |

### Summary

作業単位の前提の関係に輪はなく、文章・図・機械が読む部分は一致していて、U1 も最小版の範囲に合っている。ただし、保存の古い版の読み替えが U3 に置かれているのに U4 がそれを必要とする点と、U1 が初期値の第N週の種類をどう扱うかが決まっていない点は、実装で手戻りになるので、承認の場で直すかどうか決めてほしい。
