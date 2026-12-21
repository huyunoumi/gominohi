## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-21
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/rules.md > BR1.3, BR2.5; frontend-components.md > PrintPanel | 「印刷の前に保存してから window.print」とあるが、一覧表の見出しが新しいタイトルで描き直されてから印刷画面を開く、という順序が書かれていない。既存コードでは、見出しは `CalendarScreen` が描くたびに `printSheet.title()`（React の状態ではなく、書き換えるだけの入れ物）から読んでいる。`setTitle` の直後に `window.print()` を呼ぶと、紙には古い見出しが出るおそれがある（AC5.2.1 に反する）。`onSaveTitle` が `Result \| Promise<Result>` で、待ったあとに `onPrint` を呼ぶ形にもなっている。localStorage への書き込みは同期なので、待つ必要はない。待つと、iOS Safari などでボタンを押した操作との結び付きが切れて、印刷画面が開かなくなるおそれもある。 | 印刷の流れを次のように決めて書く。(1) タイトルの保存と見出しの状態更新は同期で行う。(2) 画面への反映を済ませてから `window.print` を呼ぶ（`flushSync` などで、押した操作の中で）。(3) `onSaveTitle` の戻り値は `Result` だけにして `Promise` を外す。あわせて、印刷を呼んだ時点の DOM の見出しを確かめるテストを書く（例：`window.print` を差し替え、その中で見出しを読む。AC5.2.1）。 | New |
| R-02 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/rules.md > BR1.5; functional-spec.md > 流れ D | `clearTitle` の説明が約束 C4 と食い違う。C4 は、タイトルを空にして「タイトルの区分の保存を SettingsStorage に頼む」とし、保存に失敗したら `STORAGE_UNAVAILABLE / WRITE_FAILED` を返すと決めている。BR1.5 は「保存は呼び出す側（U3）がまとめて行う」「ok を返す」としている。C1 の `reset_flow`（register してから saveAll で1回だけ書く）とは BR1.5 のほうが合うので、C4 の文面のほうが矛盾している。どちらに合わせるかを書かないまま、約束と設計が食い違っている。 | どちらかに決めて書く。(a) BR1.5 のとおり「保存は U3 の saveAll」とするなら、C4 の `effect` と `returns` の直しを U3 への影響つきで挙げる（約束の持ち主は U4）。(b) C4 のとおりにするなら、BR1.5 を直す。どちらでも、`clearTitle` の戻り値と、保存失敗のときに画面の見出しがどうなるかを書く。 | New |
| R-03 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/functional-spec.md > 3. 状態の移り変わり、流れ A; rules.md > BR1.3 | 状態の図に抜けがある。(1) `Composing` から出る道が `compositionend` だけで、変換中に欄を離れた場合・印刷ボタンを押した場合（押すと欄が外れ、変換が確定する）が決まっていない。BR1.3 の「変換中は保存しない」と「欄を離れたら保存」「印刷の前に保存」がぶつかる。Safari では `compositionend` と最後の `input` の順が Chrome と違う。(2) 保存に失敗したあとに印刷ボタンを押したときの動きがない。印刷を止めるのか、保存できないまま印刷するのか。保存できない場合でも見出しの状態を更新して印刷するのかも書かれていない。(3) 失敗のあと、同じ値のまま欄を離れたときに再保存するのかが決まっていない。BR1.3 は「保存済みの値と同じなら何もしない」としていて、失敗した値は保存済みでない。(4) 0.5秒の時計が欄を離れたとき・印刷の前に止まる（二重に保存しない）ことがない。 | 状態の図と BR1.3 に次を足す。変換中に欄を離れる、または印刷を押したときは、確定した文字を30文字に切ってから保存する。保存の失敗後は、印刷を続けるかどうかを決めて書く。欄を離れる・印刷を押す・0.5秒のどれでも、先に時計を止める。失敗した値は「未保存」のままとして、次の離れる・印刷で再保存する。テストの項目にも入れる（変換中の blur・変換中の印刷、保存失敗後の印刷、時計の二重発火）。 | New |
| R-04 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/frontend-components.md > PrintPanel（受け取るもの）、TitleInput; entities.md > TitleDraft | 入力中の文字（TitleDraft）と、保存済みの `title`（props）をどう合わせるかが決まっていない。(1) 保存で前後の空白を除くので、「うちの ゴミ」と打ちかけて0.5秒止まった時点で保存し、props から欄を戻すと、末尾の空白が消えて打ち続けられなくなる。戻さなければ、欄と保存値が食い違ったままになる。(2) U3 の「最初の状態に戻す」で `clearTitle` が呼ばれても、PrintPanel の欄の文字と0.5秒の時計はそのまま残る。古い文字が欄に残るだけでなく、時計が切れて古いタイトルが保存し直されるおそれがある。(3) 起動時の読み込みで区分が不正になり空に戻した場合も、欄の初期値をどこから取るかが書かれていない。 | 同期の決まりを書く。欄の初期値は読み込み後の `title`。保存後は、欄の文字を props で上書きしない（打っている途中は触らない）。ただし、保存済みの値が外から変わったとき（`clearTitle`・リセット）は、欄の文字を props に合わせ、時計と `pendingSave` を取り消す。この3つの場面のテスト（打ちかけの空白、リセット中の時計）を加える。 | New |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/functional-spec.md > 7. テストで重く見る境界; rules.md > BR2.2, BR2.7 | 「A4 横1枚に収まる」を何で確かめるか決まっていない。Playwright の `page.pdf()` は Chromium だけで、WebKit では使えない。BR2.7 は「Chromium と WebKit」と書いている。「7列」「画面の部品が出ない」の確かめ方（印刷用の表示にして列数と表示の有無を読む）、「文字は 10pt 以上」の確かめ方も書かれていない。 | 確かめ方を書く。1枚は Chromium の PDF のページ数、または表の高さが用紙の高さ（190mm）以内。WebKit では 7列と部品が出ないことだけを確かめる、と分ける。上限のデータ（20種類・名前20文字・どの曜日にも5種類・第N週・絵文字）をテストの入力として決める。 | New |
| R-06 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/rules.md > BR2.7; functional-spec.md > 7. | 「スマートフォンの幅（375px）で印刷の見た目にする」は、実際の携帯の印刷とは条件が違う。印刷のとき、画面幅の条件（メディアクエリ）は用紙の幅で評価されるので、375px の画面でのエミュレーションは、狭い画面向けの規則が印刷に混ざらないかを見るテストにとどまる。そのことが書かれていないと、AC5.4.1 を確かめた気になる。 | 自動のテストが確かめる範囲（狭い画面向けの CSS が印刷の見た目を崩さないこと）を明記する。実機の確かめは手順書だけが担うことも書く。 | New |
| R-07 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/rules.md > BR2.4; frontend-components.md > スタイル | 白黒の見分けの確かめ方がない。AC5.3.1 は、色がなくてもアイコンと名前が出ていることを求めているのに、BR2.4 のテストは節 7 に挙がっていない。線画のアイコンは白で、明るい色（黄土色など）では灰色にしたとき丸との差が小さくなる。枠線は丸の形を残すだけで、アイコンの見えやすさには効かない。 | 確かめ方を決める。例：印刷用の表示で、全種類にアイコンと名前が出ていることを DOM で確かめ、丸の枠線の計算後のスタイルを確かめる。灰色のスクリーンショットの目視は手順書に入れる。明るい色で白いアイコンが見えにくいかどうかを、パレットで1回確かめて結果を書く。 | New |
| R-08 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/frontend-components.md > スタイル | 「印刷の絵文字の大きさを約 4mm」とあるが、既存の CSS で 4mm が付いているのは `.type-dot__icon`（線画の SVG）だけ。絵文字は別のクラス `.type-dot__emoji` で、大きさは文字の大きさで決まる。どちらに何を足すのかが読み取れない。「一覧表以外のすべてを隠す」も、どの方式（既存の `.screen-only` と `.modal-backdrop` の続きか、全体を隠してから一覧表だけ出すか）か書かれていない。 | 対象のクラス（`.type-dot__emoji` の `font-size` など）と、隠し方（今の `.screen-only` / `.print-only` の方式を使い続ける）を明記する。 | New |
| R-09 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/functional-design/rules.md > BR1.1; src/ui/PrintSheet.tsx > loadSection | 既存の `loadSection` は、前後の空白や改行を含む値をそのまま受け入れる。BR1.1 の保存の形（前後の空白なし・改行なし）と食い違うまま、見出しに出る。貼り付けは、先頭の30文字を取ってから空白を除くので、先頭に空白があると30文字より短くなる。 | 読み込みでも整えるか、整えないと決めて書く。貼り付けの順（空白を除いてから30文字か、30文字に切ってから空白か）も決める。 | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| traceability sensor | PASS（依頼で報告済み。traceability.json の AC5.1.1〜AC5.4.2 は12件とも OK） | 受け入れ基準はすべて決まりに結び付いている。AC5.1.3 は、BR2.2 の「テストで確かめる」の確かめ方が足りない（Minor）。 |
| 既存コードとの照合（手作業） | `PrintSheet.setTitle` は空白を除かない。`clearTitle` はない。`storage.register('printTitle', …)` は値のコピー。印刷用の CSS は一覧表の文字の大きさ・`@page`・`.screen-only` の非表示まで作成済み | 上の Major 1・2・4 と Minor の根拠。 |

### Summary

タイトルの自動保存の設計は、印刷前に描き直しが済むことの順序、C4 の `clearTitle` との食い違い、変換中・失敗後の状態の抜け、入力欄と保存値の同期が決まっていないため、そのままでは実装で迷う。この4点（Major）を直し、確かめ方に関する Minor も書き足せば READY にできる。外部への送信と個人情報の入力は設計に出てこず、プロジェクトの禁止事項には反しない。
