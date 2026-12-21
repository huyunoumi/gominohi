## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-21
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/rules.md > BR1.3, BR2.5; frontend-components.md > PrintPanel | 「印刷の前に保存してから window.print」とあるが、一覧表の見出しが新しいタイトルで描き直されてから印刷画面を開く、という順序が書かれていない。既存コードでは、見出しは `CalendarScreen` が描くたびに `printSheet.title()`（React の状態ではなく、書き換えるだけの入れ物）から読んでいる。`setTitle` の直後に `window.print()` を呼ぶと、紙には古い見出しが出るおそれがある（AC5.2.1 に反する）。`onSaveTitle` が `Result \| Promise<Result>` で、待ったあとに `onPrint` を呼ぶ形にもなっている。localStorage への書き込みは同期なので、待つ必要はない。待つと、iOS Safari などでボタンを押した操作との結び付きが切れて、印刷画面が開かなくなるおそれもある。 | 印刷の流れを次のように決めて書く。(1) タイトルの保存と見出しの状態更新は同期で行う。(2) 画面への反映を済ませてから `window.print` を呼ぶ（`flushSync` などで、押した操作の中で）。(3) `onSaveTitle` の戻り値は `Result` だけにして `Promise` を外す。あわせて、印刷を呼んだ時点の DOM の見出しを確かめるテストを書く（例：`window.print` を差し替え、その中で見出しを読む。AC5.2.1）。 | Resolved (reviewer) |
| R-02 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/rules.md > BR1.5; functional-spec.md > 流れ D | `clearTitle` の説明が約束 C4 と食い違う。C4 は、タイトルを空にして「タイトルの区分の保存を SettingsStorage に頼む」とし、保存に失敗したら `STORAGE_UNAVAILABLE / WRITE_FAILED` を返すと決めている。BR1.5 は「保存は呼び出す側（U3）がまとめて行う」「ok を返す」としている。C1 の `reset_flow`（register してから saveAll で1回だけ書く）とは BR1.5 のほうが合うので、C4 の文面のほうが矛盾している。どちらに合わせるかを書かないまま、約束と設計が食い違っている。 | どちらかに決めて書く。(a) BR1.5 のとおり「保存は U3 の saveAll」とするなら、C4 の `effect` と `returns` の直しを U3 への影響つきで挙げる（約束の持ち主は U4）。(b) C4 のとおりにするなら、BR1.5 を直す。どちらでも、`clearTitle` の戻り値と、保存失敗のときに画面の見出しがどうなるかを書く。 | Resolved (reviewer) |
| R-03 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/functional-spec.md > 3. 状態の移り変わり、流れ A; rules.md > BR1.3 | 状態の図に抜けがある。(1) `Composing` から出る道が `compositionend` だけで、変換中に欄を離れた場合・印刷ボタンを押した場合（押すと欄が外れ、変換が確定する）が決まっていない。BR1.3 の「変換中は保存しない」と「欄を離れたら保存」「印刷の前に保存」がぶつかる。Safari では `compositionend` と最後の `input` の順が Chrome と違う。(2) 保存に失敗したあとに印刷ボタンを押したときの動きがない。印刷を止めるのか、保存できないまま印刷するのか。保存できない場合でも見出しの状態を更新して印刷するのかも書かれていない。(3) 失敗のあと、同じ値のまま欄を離れたときに再保存するのかが決まっていない。BR1.3 は「保存済みの値と同じなら何もしない」としていて、失敗した値は保存済みでない。(4) 0.5秒の時計が欄を離れたとき・印刷の前に止まる（二重に保存しない）ことがない。 | 状態の図と BR1.3 に次を足す。変換中に欄を離れる、または印刷を押したときは、確定した文字を30文字に切ってから保存する。保存の失敗後は、印刷を続けるかどうかを決めて書く。欄を離れる・印刷を押す・0.5秒のどれでも、先に時計を止める。失敗した値は「未保存」のままとして、次の離れる・印刷で再保存する。テストの項目にも入れる（変換中の blur・変換中の印刷、保存失敗後の印刷、時計の二重発火）。 | Resolved (reviewer) |
| R-04 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/frontend-components.md > PrintPanel（受け取るもの）、TitleInput; entities.md > TitleDraft | 入力中の文字（TitleDraft）と、保存済みの `title`（props）をどう合わせるかが決まっていない。(1) 保存で前後の空白を除くので、「うちの ゴミ」と打ちかけて0.5秒止まった時点で保存し、props から欄を戻すと、末尾の空白が消えて打ち続けられなくなる。戻さなければ、欄と保存値が食い違ったままになる。(2) U3 の「最初の状態に戻す」で `clearTitle` が呼ばれても、PrintPanel の欄の文字と0.5秒の時計はそのまま残る。古い文字が欄に残るだけでなく、時計が切れて古いタイトルが保存し直されるおそれがある。(3) 起動時の読み込みで区分が不正になり空に戻した場合も、欄の初期値をどこから取るかが書かれていない。 | 同期の決まりを書く。欄の初期値は読み込み後の `title`。保存後は、欄の文字を props で上書きしない（打っている途中は触らない）。ただし、保存済みの値が外から変わったとき（`clearTitle`・リセット）は、欄の文字を props に合わせ、時計と `pendingSave` を取り消す。この3つの場面のテスト（打ちかけの空白、リセット中の時計）を加える。 | Resolved (reviewer) |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/functional-spec.md > 7. テストで重く見る境界; rules.md > BR2.2, BR2.7 | 「A4 横1枚に収まる」を何で確かめるか決まっていない。Playwright の `page.pdf()` は Chromium だけで、WebKit では使えない。BR2.7 は「Chromium と WebKit」と書いている。「7列」「画面の部品が出ない」の確かめ方（印刷用の表示にして列数と表示の有無を読む）、「文字は 10pt 以上」の確かめ方も書かれていない。 | 確かめ方を書く。1枚は Chromium の PDF のページ数、または表の高さが用紙の高さ（190mm）以内。WebKit では 7列と部品が出ないことだけを確かめる、と分ける。上限のデータ（20種類・名前20文字・どの曜日にも5種類・第N週・絵文字）をテストの入力として決める。 | Resolved (reviewer) |
| R-06 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/rules.md > BR2.7; functional-spec.md > 7. | 「スマートフォンの幅（375px）で印刷の見た目にする」は、実際の携帯の印刷とは条件が違う。印刷のとき、画面幅の条件（メディアクエリ）は用紙の幅で評価されるので、375px の画面でのエミュレーションは、狭い画面向けの規則が印刷に混ざらないかを見るテストにとどまる。そのことが書かれていないと、AC5.4.1 を確かめた気になる。 | 自動のテストが確かめる範囲（狭い画面向けの CSS が印刷の見た目を崩さないこと）を明記する。実機の確かめは手順書だけが担うことも書く。 | Resolved (reviewer) |
| R-07 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/rules.md > BR2.4; frontend-components.md > スタイル | 白黒の見分けの確かめ方がない。AC5.3.1 は、色がなくてもアイコンと名前が出ていることを求めているのに、BR2.4 のテストは節 7 に挙がっていない。線画のアイコンは白で、明るい色（黄土色など）では灰色にしたとき丸との差が小さくなる。枠線は丸の形を残すだけで、アイコンの見えやすさには効かない。 | 確かめ方を決める。例：印刷用の表示で、全種類にアイコンと名前が出ていることを DOM で確かめ、丸の枠線の計算後のスタイルを確かめる。灰色のスクリーンショットの目視は手順書に入れる。明るい色で白いアイコンが見えにくいかどうかを、パレットで1回確かめて結果を書く。 | Resolved (reviewer) |
| R-08 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/frontend-components.md > スタイル | 「印刷の絵文字の大きさを約 4mm」とあるが、既存の CSS で 4mm が付いているのは `.type-dot__icon`（線画の SVG）だけ。絵文字は別のクラス `.type-dot__emoji` で、大きさは文字の大きさで決まる。どちらに何を足すのかが読み取れない。「一覧表以外のすべてを隠す」も、どの方式（既存の `.screen-only` と `.modal-backdrop` の続きか、全体を隠してから一覧表だけ出すか）か書かれていない。 | 対象のクラス（`.type-dot__emoji` の `font-size` など）と、隠し方（今の `.screen-only` / `.print-only` の方式を使い続ける）を明記する。 | Resolved (reviewer) |
| R-09 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/rules.md > BR1.1; src/ui/PrintSheet.tsx > loadSection | 既存の `loadSection` は、前後の空白や改行を含む値をそのまま受け入れる。BR1.1 の保存の形（前後の空白なし・改行なし）と食い違うまま、見出しに出る。貼り付けは、先頭の30文字を取ってから空白を除くので、先頭に空白があると30文字より短くなる。 | 読み込みでも整えるか、整えないと決めて書く。貼り付けの順（空白を除いてから30文字か、30文字に切ってから空白か）も決める。 | Resolved (reviewer) |
| R-10 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/frontend-components.md > CalendarScreen（足すこと）titleRevision; rules.md > BR1.5, BR1.6; aidlc/spaces/default/intents/261108-garbage-calendar/inception/contract-design/contract-summary.md > C4 変更の記録 | 見出しは CalendarScreen の React の状態から描くことにしたため、タイトルの持ち場所が2つになった（`PrintSheetModel` の中の値と、CalendarScreen の状態）。`clearTitle` は前者だけを空にする。C4 は「呼び出し側は register して saveAll を呼ぶだけ」と決めていて、変更の記録は「U3 の作業は増えません」と書いている。しかし、最初の状態に戻したとき見出しとタイトル欄を空にするには、U3 側が (a) CalendarScreen の状態のタイトルを空にし、(b) `titleRevision` を上げる、という作業をしなければならない。frontend-components は「`titleRevision`：最初の状態に戻すとき（U3）に上げる」と書くが、C4 にも reset_flow にもこの義務がない。BR1.6 は「画面の中のタイトルに変更の番号を持たせる」と書き、番号の持ち主（モデルか CalendarScreen か）も揃っていない。このままだと U3 が C4 だけを見て実装し、リセット後に見出しと欄に古いタイトルが残る。 | 次のどちらかに決めて書く。(a) 持ち場所を1つにする。`PrintSheetModel` に `revision()` を持たせ（`clearTitle` と `setTitle` で上げる）、CalendarScreen はそこから状態を読み直す形にして、U3 の義務をなくす。(b) C4 の `effect` と変更の記録に「呼び出す側は CalendarScreen のタイトルの状態を空にし、`titleRevision` を上げる」を足し、U3 への影響として明記する（「U3 の作業は増えません」は直す）。どちらでも、BR1.6 の番号の持ち主を1つに揃える。 | New |
| R-11 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/rules.md > BR1.1, BR1.3; frontend-components.md > PrintSheet | 読み込みの数え方が揃っていない。BR1.1 の読み込みは「30文字を超えるなら TITLE_TOO_LONG。正しい値は整えてから使う」と読め、整える前に数える。frontend-components は `setTitle` を「整えてから30文字を確かめる」としている。前後に空白を含む31文字の値を、読み込みでは不正、`setTitle` では正しいと扱う可能性がある。また BR1.3 の「保存できた値と同じなら保存しない」の比較先（最後に書けた値）を持つ項目が entities にない。 | 数える順を1つに決める（整えてから数える、が `setTitle` と合う）。読み込みと `setTitle` の両方に同じ順を書く。「保存できた値」を保持する場所（TitleDraft の項目か PrintPanel の状態）を entities か frontend-components に書く。 | New |
| R-12 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/rules.md > BR2.2 verification | WebKit の確かめが「表の高さが 190mm 以内」になっている。1枚に収まるかどうかは、タイトルと下の行を含む一覧表全体（`.print-sheet`）の高さで決まる。表だけだと、タイトル（20pt）と下の行の分だけ見落とす。 | 「表の高さ」を「`.print-sheet` 全体の高さ」に直す（190mm は A4 横の高さ 210mm から上下余白 20mm を引いた値で正しい）。 | New |
| R-13 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/functional-spec.md > 流れ B、6. 決まりのまとめ、5. データの形の図 | 文書内の整合の細かい漏れ。(1) 流れ B の番号が「4.」で2回出る。(2) 節 6 が「BR1.1〜BR1.5」と書き、BR1.6 が抜けている。(3) 節 5 の図に `seenRevision` がない（entities にはある）。 | 流れ B の番号を振り直す。節 6 に BR1.6 を足す。節 5 の図を entities に合わせる。 | New |

> R-01 Reviewer note: BR2.5 と frontend-components の PrintPanel で、保存・見出しの描き直し（flushSync）・window.print を押した操作の中の同期処理に直した。`onSaveTitle` は同期の `Result` のみ。verification に「window.print の中で見出しを読む」テストがある。既存の `CalendarScreen` が `printSheet.title()` を直接読む作りをやめる指示もある。

> R-02 Reviewer note: C4 の `effect` と `returns` を `reset_flow` に合わせて直し、変更の記録も足した。BR1.5・流れ D と C4 は一致する。ただし新しい抜けが1件ある（下の New findings の最初の行）。

> R-03 Reviewer note: 状態図に Composing から Saving への道（欄を離れる・印刷）、Failed から Saving への再保存、時計を先に止めること、外からの変更を足した。BR1.3 の文面とテスト項目（節 7）も揃っている。

> R-04 Reviewer note: BR1.6 で、欄の初期値・自分の保存で上書きしない・外からの変更で欄を合わせ、時計と pendingSave を取り消す、を決めた。entities に `seenRevision` を足した。変更の番号の持ち主と、U3 側の義務は未解決（New findings の最初の行）。

> R-05 Reviewer note: BR2.2 の verification に、Chromium は `page.pdf` のページ数、WebKit は表の高さと分けて書いた。文字の大きさは計算後の `font-size` で確かめる。16px＝12pt、13.33px＝10pt は CSS と一致する。WebKit の高さの測り方に細かい指摘あり（New findings）。

> R-06 Reviewer note: BR2.7 に、375px の自動テストは狭い画面向け CSS が印刷を崩さないことの確かめにとどまり、実機は手順書だけが担うと明記した。

> R-07 Reviewer note: BR2.4 に verification を足した（全種類にアイコンと名前、計算後の枠線、手順書の目視）。白アイコンの 3:1 は `colors.test.ts` の `MIN_CONTRAST` のテストで裏付けがある。

> R-08 Reviewer note: スタイルの節で対象のクラス（`.print-sheet .type-dot`、`.print-sheet .type-dot__emoji`）と隠し方（`.screen-only`・`.print-only`・`.modal-backdrop`）を明記した。既存 CSS と矛盾しない。

> R-09 Reviewer note: BR1.1 で、読み込み時も改行と前後の空白を除いてから使うと決めた。`PrintSheet` の節にも `loadSection` の整えを書いた。数える順だけ、下の Minor を参照。

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| traceability sensor | PASS（依頼で報告済み） | AC5.1.1〜AC5.4.2 は決まりに結び付いている。私は再実行していない。 |
| 既存コードとの照合（手作業） | `PrintSheet.tsx`・`CalendarScreen.tsx`・`app.css`・`colors.test.ts` を確認 | CSS の `.type-dot__emoji`（16px）・`.print-sheet .type-dot`（6mm）・`.type-dot__icon`（4mm）・12pt・10pt・`@page`・`.screen-only`・`.modal-backdrop` は設計の記述と一致する。`loadSection` が空白を整えない点、`CalendarScreen` が `printSheet.title()` を直接読む点は、設計が直す対象として書いている。10色の白とのコントラストは `colors.test.ts` で確かめている。 |
| 約束との照合 | C4 の `clearTitle`（effect と returns）は C1 の `reset_flow` と一致 | R-02 は解消。ただし上の最初の新しい指摘（U3 側の義務）が残る。 |

### Summary

前回の Major 4件と Minor 5件は、いずれも解決している。印刷の順序、`clearTitle` と C4 の整合、状態図、入力欄との同期が実装できる粒度で書かれている。残る Major は1件で、タイトルの持ち場所が2つになったこと（モデルと CalendarScreen の状態）と、U3 のリセットがそれをそろえる義務が C4 に書かれていないことだ。Major は2件以下なので判定は READY とする。ただし U3 の実装前に、この指摘のどちらかの案で C4 を直しておくことを勧める。
