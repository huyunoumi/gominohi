## Review

**Verdict:** READY
**Reviewer:** aidlc-product-lead-agent
**Date:** 2026-12-03
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/inception/requirements-analysis/requirements.md > 機能要件（FR1〜FR9）／NFR | 本人が Q1 で決めたサービス名「ゴミの日カレンダー」（英語表示は「Garbage Day Calendar」）が、要件として書かれていない。FR6.3 の印刷タイトルの初期値としてしか出てこず、画面の見出し、ブラウザのタブ名、英語表示での名前は誰も決めていない。確認済みの要約では「これまでの資料の仮称『すてどき』は置き換える」とあるが、その置き換えの要件もない。 | 画面の見出しとブラウザのタブ名を、日本語表示では「ゴミの日カレンダー」、英語表示では「Garbage Day Calendar」とする要件を追加する。合格条件も添える（例：言語を切り替えるとタブ名も切り替わる）。「すてどき」を成果物に残さないことも一文で明記する。 | New |
| R-02 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/inception/requirements-analysis/requirements.md > FR6.2／FR6.5／FR3.4／FR6 の受け入れ基準 | 「20種類が同じ曜日に入っていても A4 横1枚に収まり、内容が切れない（文字を小さくするか折り返す）」とある。文字の大きさの下限がないので、1枚に収まっていても読めないほど小さい紙面が合格になってしまう。FR6.5 の「白黒でも見分けられる」とも両立が確かめられない。印刷が主目的なので、いちばん確かめるべき要件に合否の線がない。 | 印刷時の文字の大きさの下限を数値で決める（例：本文 9pt 以上）。下限で収まらない場合の扱い（折り返す、2段組にする、種類数の上限を下げる）のどれかを選ぶ。受け入れ基準も「下限の大きさで20種類が1枚に収まる」に直す。 | New |
| R-03 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/requirements-analysis/requirements.md > FR8.1／FR8.2 | 確認済みの要約（Q4）は「すべての設定を初期値に戻す」だが、FR8.2 は言語を戻さないと書いている。合理的な判断だが、本人の確認した文言とずれている。戻したあとの初期値の5種類を、どの言語の名前で入れるかも書かれていない。 | 言語を戻さないことを仮定として「Assumptions & Open Questions」に明記し、承認時に本人が確認できるようにする。戻したあとの名前は「戻した時点の画面の言語」とするかを一文で決める。 | New |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/requirements-analysis/requirements.md > FR1.1／FR9.4 | 初めて開いた英語のブラウザで、何も編集しないまま日本語に切り替えたとき、初期値の5種類の名前が英語のままか日本語に変わるかが読み取れない。FR9.4 の「すでにある種類の名前は変わらない」を字義どおりに読むと、手を触れていない初期値も英語のまま残る。 | 初期値のまま編集されていない種類は言語に合わせて変わるのか、一度保存した時点で固定されるのかを決めて書く。合否の分かれる受け入れ基準を1つ足す。 | New |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/requirements-analysis/requirements.md > FR7.4／NFR7 | 壊れた保存内容は「初期値で開く」とあるが、一部の項目だけが不正な場合（例：存在しない色、未知のアイコン、週が6）や、将来の版で形式を変えたあと古い保存データを読む場合が書かれていない。team-practices では、壊れたデータや古い形式のデータの読み込みを重点のテスト対象としている。2つ以上のタブで同時に編集したときの扱いも書かれていない。 | 一部が不正なときは、その項目だけ捨てるのか、全体を初期値に戻すのかを決める。保存データに版番号を持たせ、古い形式は読めること、または読めないときは FR7.4 と同じ扱いにすることを書く。複数タブは「あとから保存したものが残る」などの1行で足りるので、仮定か範囲外にする。 | New |
| R-06 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/requirements-analysis/requirements.md > FR2.1／FR6.3 | 「1〜20文字」「1〜30文字」の数え方が決まっていない。絵文字、全角と半角、改行、前後の空白（全角空白を含むか）、途中の連続空白の扱いが曖昧。FR2.1 の受け入れ基準は「入力できないか、保存時に理由が表示される」と2通りを許しており、合否が1つに定まらない。 | 文字数は見た目の1文字（絵文字を含む）で数えるのか、内部の文字単位で数えるのかを決める。全角空白も除くかと、改行を許さないことを書く。受け入れ基準は、入力を止めるか、保存時にエラーを出すかのどちらか1つにする。 | New |
| R-07 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/requirements-analysis/requirements.md > FR2.2／FR2.3／FR3.1 | 「+ 種類を追加」で作った新しい種類のアイコンと色が、必須なのか、既定値があるのかが書かれていない。FR3.1 は「空の状態で開く」と言うだけで、名前以外を選ばずに保存できるかが分からない。絵文字を利用者が自由に入力できるのか、選ぶだけなのかも決まっていない（OS ごとに絵柄が違い、白黒印刷での見え方も変わる）。 | 新しい種類の既定のアイコンと色（または必須であること）を書く。絵文字は「用意した候補から選ぶ」か「自由に入力できる」かを決める。 | New |
| R-08 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/requirements-analysis/requirements.md > NFR1／FR6.1 | NFR1 は「各環境で印刷プレビューが動くこと」を求めるが、iPhone の Safari には Chrome のような印刷プレビューや「PDF として保存」の画面がない（共有メニュー経由になる）。FR6.1 の「ブラウザの『PDF として保存』で作る」がこの環境で成り立つのかが書かれていない。 | iPhone の Safari と Android の Chrome で、印刷・PDF 化が合格と言える最低限の操作を書く（例：共有メニューから PDF として保存できる）。それができない環境は、画面表示のみを確認対象にするなどと明記する。 | New |
| R-09 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/requirements-analysis/requirements.md > NFR3／NFR4 | NFR3 は「3秒以内を目安」と「目安」になっており、合否が出ない。測る条件（回線の速度、端末、どの時点を「操作できる」とするか）もない。NFR4 の「文字との明るさの差が 4.5:1 以上」は、どの文字色と背景の組み合わせかが書かれていない。 | NFR3 は測る条件を決めて「以内」と言い切る（例：Lighthouse の4G相当の設定で、操作可能になるまで3秒以内）。NFR4 は、色の見本の上の文字と、一覧の背景の上の文字のどちらも対象かを書く。 | New |
| R-10 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/requirements-analysis/requirements.md > FR5／FR7／FR8／FR9 | 受け入れ基準（Given/When/Then）が FR1・FR2・FR3・FR4・FR6 にしかない。特にこのサービスの核である「設定を保存し、開き直して再表示する」（FR7）、初期値に戻す（FR8）、言語の切り替え（FR9）、曜日カレンダー（FR5）には合否の書き方がなく、通しテストの対象（設定 → 保存 → 一覧表）も要件側に出てこない。 | 少なくとも FR7.2、FR7.3、FR7.4、FR8.1、FR9.2〜FR9.3、FR5.3 に Given/When/Then を1本ずつ足す。 | New |
| R-11 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/requirements-analysis/requirements.md > 参照した資料／出どころの書き方／FR3.5 | 資料の出どころが `(Q8)` のような書き方で、`[Q8]` や `[scope]` などの決められたタグになっておらず、「参照した資料」の見出しも `## Sources` ではない。出どころを自動で確かめる仕組みを使う場合、引用が解決されない恐れがある。FR3.5（種類を0にできる）には出どころの記載がない。traceability.json の ID は requirements.md と一致している（FR1〜FR9 の枝番とすべての NFR）が、出どころとの紐づけは持っていない。 | 出どころの書き方を決められた形式にそろえ、見出しを `## Sources` にする。FR3.5 に出どころ（wireframes の仮定など）を添える。 | New |
| R-12 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/requirements-analysis/requirements-analysis-questions.md > Consolidated Summary Confirmation | requirements.md の末尾に5つの仮定が `[assumption]` として書かれているが、質問ファイルには仮定を本人が確認した記録（`## Assumption Confirmation`）がない。要約の確認（Looks correct）は Q1〜Q8 の決定をカバーしているものの、文字数の上限（20・30）、種類数の上限（20）、言語判定の規則は含まれていない。 | 5つの仮定を本人に見せて、「承認」か「質問に直す」の確認を記録する。 | New |

### Summary

要件は全体として具体的で、範囲 S1〜S8 と Q2〜Q8 の決定を ID つきでおおむね網羅しており、本人が外した項目（オフライン対応、日付、共有リンクなど）も範囲外として整合している。残る主な課題は、Q1 のサービス名が要件にないことと、印刷の「A4 1枚」に文字の大きさの下限がないことの2点（どちらも補足すれば着手できる）で、それ以外は保存の細部・文字数の数え方・受け入れ基準の追加といった軽微な補強にとどまる。

READY
