# 決まり（rules） — U4 印刷の仕上げ（u4-print-finish）

参照：
- 要件 `inception/requirements-analysis/requirements.md`（FR6・FR10.2・NFR1・NFR6）
- ストーリー `inception/user-stories/stories.md`（US5.1〜US5.4）
- 約束 `inception/contract-design/contract-summary.md`（C1 の PrintSheet、C4 の clearTitle）
- 画面の詳しいデザイン `inception/refined-mockups/interaction-spec.md`（PrintPanel / PrintSheet）・`design-system-mapping.md`
- データの形 `construction/u4-print-finish/functional-design/entities.md`
- 回答 `construction/u4-print-finish/functional-design/functional-design-questions.md`（Q1〜Q4 すべて A）

下の YAML が正本です。理由の記号（code）は C1 の一覧のものを使い、新しい記号は足しません。U1・U2 の決まりは U4 でもすべて有効です。この文書の ID は U4 の中だけの番号です。

```yaml
rules:
  # BR1 タイトルの入力と保存（PrintSheet・PrintPanel）
  - id: BR1.1
    statement: タイトルは任意で、前後の空白を除いて見た目の文字で0〜30文字
    category: validation
    applies_to: PrintTitle.value
    trigger: 入力するたび、保存するとき、保存データを読み込むとき
    logic: "数え方は名前と同じ（見た目の1文字を1と数える）。整える順は名前と同じで、(1) 改行を取り除く、(2) 先頭から30文字に切る（入力欄の中では前後の空白も数に入れる。先頭に空白がある貼り付けは、保存のときに空白を除くので30文字より短くなる）、(3) 保存するときに前後の空白（全角空白を含む）を除く。日本語の変換中は (2) をせず、変換が終わった時点で切る。HTML の maxlength は使わない。空白だけなら空として保存する。読み込み：IF 文字列でない THEN SHAPE_INVALID。文字列なら、まず改行と前後の空白を除いて整え、整えたあとで数える（setTitle と同じ順）。IF 30文字を超える THEN TITLE_TOO_LONG。古い版や手で書き換えた値でも、見出しに空白や改行が出ないようにする"
    violation: "入力では切って入れるため、理由は出さない。読み込みで不正なら、U1 の BR4.3「1区分でも合わなければ全体を初期値にする」に従い、タイトルを含む全区分を初期値で開き、知らせを出す。文字列でない値は、保存の層の形の確かめ（sectionShapeOk）で SHAPE_INVALID になる"
    source: [FR6.3]
  - id: BR1.2
    statement: タイトルが空のとき、見出しはサービス名（表示中の言語）
    category: calculation
    applies_to: PrintSheet の見出し
    trigger: 一覧表を描くとき、言語を切り替えたとき
    logic: "IF 保存したタイトルが空 THEN 日本語は「ゴミの日カレンダー」、英語は「Garbage Day Calendar」。ELSE 保存したタイトルをそのまま出す（言語を切り替えても変えない）"
    violation: なし
    source: [FR6.3, FR10.2]
  - id: BR1.3
    statement: タイトルは入力が止まって0.5秒たったときと、入力欄を離れたときに自動で保存する
    category: policy
    applies_to: PrintPanel のタイトル欄
    trigger: 入力が止まって0.5秒、入力欄を離れたとき、印刷ボタンを押したとき
    logic: "どのきっかけでも、最初に0.5秒の時計を止める（二重に保存しない）。保存の前に BR1.1 の形に整える。整えた値が保存できた値と同じなら保存しない（「保存しました」も出さない）。0.5秒のきっかけは、変換中なら何もしない（変換が終わったら時計をかけ直す）。欄を離れたとき・印刷を押したときは、変換中でもその時点の文字（ブラウザが確定させた文字）を30文字に切ってから保存する。保存は同期で行う（localStorage の書き込みは同期。Promise を待たない）。保存で、画面の中のタイトルを先に新しい値にし、そのあと区分を register して書く。書けたら「保存しました」を出し、pendingSave を false にする。書けなければ pendingSave は true のまま（保存できた値は変わらないので、次の0.5秒・欄を離れる・印刷で同じ値でも保存し直す）"
    violation: "保存に失敗したら U1 の書き込み失敗の知らせを出す。入力欄の文字は残す。画面の中のタイトル（見出し）は入れた値のままにする（印刷は BR2.5 のとおり続ける）"
    source: [FR6.3, FR7.1]
  - id: BR1.4
    statement: タイトルは文字としてだけ出す
    category: policy
    applies_to: PrintSheet の見出し、PrintPanel のタイトル欄
    trigger: 描くとき
    logic: "HTML として差し込まない。<b> などの文字も、そのまま文字として出す"
    violation: なし
    source: [NFR6]
  - id: BR1.5
    statement: 「最初の状態に戻す」ではタイトルも空に戻す
    category: policy
    applies_to: PrintSheet.clearTitle
    trigger: U3 の「最初の状態に戻す」
    logic: "clearTitle は画面の中のタイトルを空にして、いつも ok を返す。保存はしない。呼び出す側（U3）が register してから saveAll で1回だけ書く（C1 の reset_flow・ADR-007）。約束 C4 は、この形に合わせて直した（contract-summary.md の変更の記録）。saveAll が失敗しても画面の中のタイトルは空のまま、見出しはサービス名になる"
    violation: なし
    source: [FR6.3]

  - id: BR1.6
    statement: 入力欄の文字と、保存できたタイトルの合わせ方
    category: policy
    applies_to: PrintPanel のタイトル欄（TitleDraft）
    trigger: 開いたとき、保存したとき、外からタイトルが変わったとき
    logic: "開いたとき：欄の初期値は読み込み後のタイトル（不正で空に戻したなら空）。自分の入力を保存したあと：欄の文字は上書きしない（打ちかけの末尾の空白を消さない）。外からタイトルが変わったとき（clearTitle・最初の状態に戻す）：欄の文字を新しいタイトルに合わせ、0.5秒の時計と pendingSave を取り消す。タイトルの持ち場所は PrintSheetModel の1つだけにする。PrintSheetModel が変更の番号 revision() を持ち、setTitle・clearTitle・loadSection のたびに上げる。CalendarScreen は呼んだあとにモデルから値と番号を読み直して描く（タイトルの状態を別に持たない）。PrintPanel は、自分の保存で上がった番号を覚えておき、それ以外で番号が上がったとき（外からの変更）だけ欄を合わせる。U3 は C4 のとおり clearTitle を呼んで saveAll するだけでよく、ほかに何もしなくてよい"
    violation: なし
    source: [FR6.3]

  # BR2 一覧表の印刷（PrintSheet・スタイル）
  - id: BR2.1
    statement: 用紙は A4 横、余白 10mm、月〜日の7列を1枚に出す
    category: constraint
    applies_to: 印刷の見た目
    trigger: 印刷するとき
    logic: "@page で A4 横と余白 10mm を指定する。表は幅いっぱいで、列の幅は7等分にする"
    violation: なし
    source: [FR6.2]
  - id: BR2.2
    statement: 文字は縮めず、列の中で折り返す。上限の内容でも1枚に収まる
    category: constraint
    applies_to: 印刷の見た目
    trigger: 印刷するとき
    logic: "タイトル 20pt、曜日 16pt、名前 12pt、週の印と下の行 10pt で固定する。種類が20、名前が20文字、どの曜日にも5種類、第N週つき、絵文字のアイコンでも、A4 横1枚に収まる。名前は列の中で折り返し、はみ出して隠れない"
    violation: なし（テストで確かめる）
    verification: "上限のデータ（20種類・名前20文字・どの曜日にも5種類・第N週・線画と絵文字を混ぜる）を入れ、Chromium で page.pdf のページ数が1であることを確かめる（U1 の通しのテストと同じ方法）。WebKit では PDF を作れないので、印刷の見た目にして一覧表全体（.print-sheet。タイトルと下の行を含む）の高さが用紙の使える高さ（190mm）以内であることを確かめる。文字の大きさは、印刷の見た目で計算後の font-size（名前 16px＝12pt、週の印 13.33px＝10pt 以上）を読んで確かめる"
    source: [FR6.2]
  - id: BR2.3
    statement: 画面の部品は印刷に出さない
    category: constraint
    applies_to: 印刷の見た目
    trigger: 印刷するとき
    logic: "紙に出すのは一覧表（タイトル・表・下の行）だけ。ボタン、タイトル欄、案内、編集画面、確認の小窓、「保存しました」は出さない。隠し方は U1 の方式を続ける：画面の部品は .screen-only の中に置いて印刷で隠し、一覧表は .print-only で印刷のときだけ出す。小窓（body の直下）は .modal-backdrop を印刷で隠す。「保存しました」の知らせも印刷で隠す"
    verification: "Chromium と WebKit で印刷の見た目にして、表の列が7つ、ボタン・入力欄・案内・知らせが見えないことを確かめる"
    violation: なし
    source: [FR6.4]
  - id: BR2.4
    statement: 白黒でも種類を見分けられる
    category: constraint
    applies_to: 印刷の見た目
    trigger: 印刷するとき
    logic: "どの種類も、アイコン（線画は白、絵文字はそのまま）と名前を必ず出す。色の丸に細い枠線（0.5pt の濃い灰色）を付け、明るい色でも丸の形が紙に残るようにする。色は印刷の設定にかかわらず出す指定にする。白いアイコンの見えやすさは、10色すべてで白との明るさの差 3:1 以上を U1 で確かめ済み（colors.ts のテスト）で、灰色にしても同じ差が残る。白黒でも、種類は名前で必ず見分けられる"
    verification: "部品のテスト：印刷用の一覧で、全種類にアイコンと名前があること。通しのテスト：印刷の見た目で色の丸の計算後の枠線があること。手順書：灰色で印刷のプレビューを目で見る"
    violation: なし
    source: [FR6.5]
  - id: BR2.5
    statement: 印刷ボタンでブラウザの印刷画面を開く。PDF はブラウザの機能で作る
    category: policy
    applies_to: PrintPanel の印刷ボタン
    trigger: 印刷ボタンを押したとき
    logic: "押した操作の中ですべてを同期で行う（iOS Safari で、押した操作と印刷画面との結び付きを切らないため）。(1) 0.5秒の時計を止める。(2) 未保存の入力があれば BR1.3 の保存を行う。失敗しても止めない。(3) 画面への反映を済ませる（flushSync で見出しを新しいタイトルで描き直す）。(4) window.print を呼ぶ。PDF への書き出しは作らず、ブラウザの「PDF として保存」に任せる。例の収集日のままでも知らせない"
    verification: "部品のテスト：window.print を差し替え、その中で見出しの文字を読み、押す直前に入れたタイトルになっていることを確かめる（AC5.2.1）。保存に失敗しても window.print が呼ばれること"
    violation: なし
    source: [FR6.1, FR6.6]
  - id: BR2.6
    statement: スマートフォンでは、印刷ボタンの下に共有メニューからの印刷の案内を出す
    category: policy
    applies_to: PrintPanel
    trigger: 画面の幅が 768px 未満のとき
    logic: "「印刷画面が開かないときは、ブラウザの共有メニューから「プリント」を選んでください」を小さく出す（英語の文言も用意する）。幅 768px 以上では出さない"
    violation: なし
    source: [NFR1]
  - id: BR2.7
    statement: スマートフォンからの印刷は、自動の見た目の確かめと、実際の機械での手の確かめに分ける
    category: policy
    applies_to: 確かめの方法
    trigger: 作るとき、公開の前
    logic: "自動のテストが確かめるのは、狭い画面向けのスタイル（768px 未満）が印刷の見た目を崩さないことだけ。画面の幅を 375px にして印刷の見た目にし、BR2.2・BR2.3 と同じ確かめをする。印刷では画面幅の条件は用紙の幅で決まるので、これは実際の携帯での印刷の確かめにはならない。実機での確かめ（AC5.4.1・AC5.4.2）は手順書（docs/deployment.md）だけが担う：iPhone の Safari と Android の Chrome で印刷画面を開き、PDF として保存でき、A4 横1枚・7列で出ることを、公開前に本人が確かめる"
    violation: なし
    source: [NFR1]
```

## まとめ

| ID | 決まり | 種類 | 出どころ |
| --- | --- | --- | --- |
| BR1.1 | タイトルは0〜30文字、改行なし、前後の空白を除く | validation | FR6.3 |
| BR1.2 | 空のときはサービス名を見出しにする | calculation | FR6.3・FR10.2 |
| BR1.3 | 0.5秒止まったとき・欄を離れたとき・印刷の前に同期で自動保存。失敗した値は未保存のまま | policy | FR6.3・FR7.1 |
| BR1.4 | タイトルは文字としてだけ出す | policy | NFR6 |
| BR1.5 | 最初の状態に戻すとタイトルも空（保存は U3 の saveAll） | policy | FR6.3 |
| BR1.6 | 入力欄と保存できたタイトルの合わせ方 | policy | FR6.3 |
| BR2.1 | A4 横・余白 10mm・7列 | constraint | FR6.2 |
| BR2.2 | 文字を縮めず折り返し、上限でも1枚 | constraint | FR6.2 |
| BR2.3 | 画面の部品は印刷に出さない | constraint | FR6.4 |
| BR2.4 | 白黒でもアイコンと名前で見分け、色の丸に枠線 | constraint | FR6.5 |
| BR2.5 | 印刷ボタンでブラウザの印刷画面、PDF はブラウザで | policy | FR6.1・FR6.6 |
| BR2.6 | スマートフォンでは共有メニューの案内を出す | policy | NFR1 |
| BR2.7 | スマートフォンの印刷は自動と手で確かめる | policy | NFR1 |
