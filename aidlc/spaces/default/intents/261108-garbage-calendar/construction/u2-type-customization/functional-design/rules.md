# 決まり（rules） — U2 種類のカスタマイズ（u2-type-customization）

参照：
- 要件 `inception/requirements-analysis/requirements.md`（FR2・FR3・FR4・FR5.2・FR9.5）
- ストーリー `inception/user-stories/stories.md`（US2.1〜US2.5・US3.2・US4.1）
- 約束 `inception/contract-design/contract-summary.md`（C1〜C3）
- U1 の決まり `construction/u1-walking-skeleton/functional-design/rules.md`（U2 でもそのまま守る）
- データの形 `construction/u2-type-customization/functional-design/entities.md`
- 回答 `construction/u2-type-customization/functional-design/functional-design-questions.md`（Q1〜Q3 すべて A）

下の YAML が正本です。理由の記号（code）は C1 の一覧のものを使い、新しい記号は足しません。記号は画面に出さず、記録（コンソール）にだけ出します。画面には、記号に対応する文言（C3）を表示中の言語で出します。

U1 の rules.md の決まりは、U2 でもすべて有効です。ただし U1 の「編集画面で変えられるのは曜日だけ」の決まりは、U2 で次の BR3.1〜BR3.3 に置き換わります。この文書の ID は U2 の中だけの番号で、U1 の同じ番号とは別のものです。U1 の決まりを指すときは、番号ではなく名前で書きます。

```yaml
rules:
  # BR1 入力の確かめ（GarbageCatalog.validate と TypeEditor）
  - id: BR1.1
    statement: 名前は前後の空白（全角空白を含む）を除いて、見た目の文字で1〜20文字
    category: validation
    applies_to: EditorDraft.name
    trigger: 入力するたび、保存を押したとき
    logic: "数え方：見た目の1文字を1と数える（Intl.Segmenter の書記素。家族の絵文字のような組み合わせの絵文字も1文字）。HTML の maxlength は UTF-16 の長さで数えるので使わない。入力中：改行は取り除く。日本語の変換中（compositionstart〜compositionend）は切り詰めず、変換が確定した時点で20文字を超えた分を切る。貼り付けも先頭の20文字だけを入れる。入力中は前後の空白も数に入れる（n/20 の表示も同じ）。保存：前後の空白を除き、IF 空 THEN NAME_EMPTY。IF 20文字を超える THEN NAME_TOO_LONG。保存する名前は前後の空白を除いたもの"
    violation: "保存せず、名前の欄の下に「名前を入れてください」を出す（en: Enter a name.）"
    source: [FR2.1]
  - id: BR1.2
    statement: アイコンは用意した線画13個か、用意した絵文字30個のどれか1つ
    category: validation
    applies_to: EditorDraft.icon, GarbageType.icon
    trigger: 選んだとき、保存を押したとき、保存データを読み込むとき
    logic: "IF entities.md の PreparedIcon.code にも EmojiChoice.code にもない THEN ICON_UNKNOWN。編集画面は一覧から選ぶだけなので、ふつうは起きない"
    violation: "編集画面では保存しない。読み込みでは CONTENT_INVALID（detail に ICON_UNKNOWN）"
    source: [FR2.2]
  - id: BR1.3
    statement: 色は用意した10色のどれか1つ。自由な色の入力欄は作らない
    category: validation
    applies_to: EditorDraft.color, GarbageType.color
    trigger: 選んだとき、保存を押したとき
    logic: "色は10色の丸から1つ選ぶだけ。IF 10色にない THEN COLOR_UNKNOWN"
    violation: "編集画面では保存しない。読み込みでは CONTENT_INVALID"
    source: [FR2.3]
  - id: BR1.4
    statement: 「毎週」と「第N週」は、どちらか一方しか選べない
    category: validation
    applies_to: EditorDraft.frequency
    trigger: 出す週を切り替えたとき、保存を押したとき
    logic: "出す週は2択のどちらか。毎週に切り替えても選んだ週は下書きに残し、第N週に戻すとまた出す。保存する収集ルールは、毎週なら weeks を持たず、第N週なら選んだ週を小さい順に持つ。この作り方なので、編集画面から RULE_MIXED は起きない"
    violation: なし
    source: [FR4.1, FR4.2]
  - id: BR1.5
    statement: 第N週は週を1〜5から1つ以上、曜日はどちらの場合も1つ以上
    category: validation
    applies_to: EditorDraft.weeks, EditorDraft.weekdays
    trigger: 保存を押したとき
    logic: "IF 第N週で週が1つもない THEN WEEK_NONE。IF 曜日が1つもない THEN WEEKDAY_NONE。第1週と第5週はどちらも選べて保存できる"
    violation: "保存せず、週の欄の下に「第N週の週を1つ以上選んでください」、曜日の欄の下に「曜日を1つ以上選んでください」を出す"
    source: [FR4.3, FR4.4]
  - id: BR1.6
    statement: 同じ名前の種類が複数あってもよい
    category: policy
    applies_to: GarbageCatalog.validate
    trigger: 保存を押したとき
    logic: 名前が重なるかどうかは確かめない。種類は id で区別する
    violation: なし
    source: [FR3.6]
  - id: BR1.7
    statement: 見つかった不正は、それぞれの欄の下にすべて同時に出す
    category: policy
    applies_to: TypeEditor のエラー表示
    trigger: 保存を押して確かめが失敗したとき
    logic: "validate の codes にある記号ごとに、対応する欄の下に文言を出す（名前→名前の欄、WEEK_NONE→週、WEEKDAY_NONE と WEEKDAY_FULL→曜日、TYPE_LIMIT・ICON_UNKNOWN・COLOR_UNKNOWN→保存のボタンの上）。入力した内容は消さない。欄を直すと、その欄の文言を消す"
    violation: なし
    source: [FR2.1, FR4.3, FR4.4, FR4.6]

  # BR2 追加（GarbageCatalog.add・canAddTo と CalendarScreen の [＋]）
  - id: BR2.1
    statement: "[＋] で開く追加の画面は決まった初期値で開く"
    category: policy
    applies_to: TypeEditor（mode add）
    trigger: 曜日の [＋] を押したとき
    logic: "見出しは「種類を追加」。名前は空、アイコンは用意したアイコンの先頭（trash：ごみ箱）、色は用意した色の先頭（red）、出す週は毎週、曜日は押した曜日だけを選ぶ。ほかの曜日も一緒に選べる。「この種類を削除」は出さない"
    violation: なし
    source: [FR3.1]
  - id: BR2.2
    statement: 追加した種類は、選んだどの曜日でも最後に並ぶ
    category: calculation
    applies_to: GarbageCatalog.add
    trigger: 追加の画面で保存したとき
    logic: "新しい id を作り（ほかの種類と重ならない）、addedOrder を今ある種類の最大の addedOrder ＋1（種類が0なら0。U1 の GarbageCatalog の作りのまま）にする。並びは U1 の決まり（追加した順）に従うので、選んだ曜日の最後に出る"
    violation: なし
    source: [FR3.3]
  - id: BR2.3
    statement: 種類が20あるときは追加できない
    category: constraint
    applies_to: GarbageCatalog.canAddTo・add、CalendarScreen の [＋]
    trigger: 曜日カレンダーを表示するとき、追加を保存するとき
    logic: "IF 種類が20 THEN すべての [＋] を押せない状態にし、カレンダーの下に「種類は20までです」を出す。add は TYPE_LIMIT を返し、種類を増やさない"
    violation: "TYPE_LIMIT。種類は増えない"
    source: [FR3.4]
  - id: BR2.4
    statement: 5種類ある曜日の [＋] は押せない
    category: constraint
    applies_to: CalendarScreen の [＋]
    trigger: 曜日カレンダーを表示するとき
    logic: "IF その曜日に5種類 THEN その曜日の [＋] を押せない状態にし、その曜日に「1つの曜日に出せるのは5種類までです」を添える。canAddTo(weekday) は WEEKDAY_FULL を返す。種類が20のときは BR2.3 の知らせを優先し、曜日ごとの知らせは出さない"
    violation: WEEKDAY_FULL
    source: [FR4.6]
  - id: BR2.5
    statement: 1回の保存・削除の操作は1回だけ実行する
    category: policy
    applies_to: TypeEditor の保存と削除
    trigger: 保存・削除を押したとき
    logic: "押したら、画面の再描画を待たずに部品の中の印（ref など、同期して読み書きできるもの）を立て、印が立っている間の2回目以降の押下は捨てる。あわせてボタンも押せない状態にする。確かめが失敗したら印を下ろす。成功したら編集画面を閉じる。二度押しで種類が2つ増えたり、2回消えたりしない"
    violation: なし
    source: [FR3.1, FR3.2]

  # BR3 編集と確定（TypeEditor・GarbageCatalog.update）
  - id: BR3.1
    statement: 編集画面では、名前・アイコン・色・出す週・週・曜日のすべてを変えられる
    category: policy
    applies_to: TypeEditor（mode edit）
    trigger: 曜日カレンダーのゴミを押したとき
    logic: "その種類の今の値で開く。U1 の「曜日だけを変えられる」決まりは使わない"
    violation: なし
    source: [FR2.1, FR2.2, FR2.3, FR4.1]
  - id: BR3.2
    statement: 変更は「保存」で確定する。保存せずに閉じたら何も変わらない
    category: policy
    applies_to: TypeEditor
    trigger: 保存・閉じるを押したとき
    logic: "保存を押して確かめが通ったら、GarbageCatalog に反映し、全体を保存し（U1 の決まり「確定したら全体を自動で保存」）、編集画面を閉じて「保存しました」を出す。閉じる（「キャンセル」「×」「‹ 戻る」）では、下書きを捨てる"
    violation: なし
    source: [FR2.4]
  - id: BR3.3
    statement: 変更があるときに閉じようとしたら、確かめる
    category: policy
    applies_to: TypeEditor の閉じる操作
    trigger: 閉じるを押したとき
    logic: "下書きの名前（前後の空白を除いたもの）・アイコン・色・出す週・週（第N週のときだけ）・曜日のどれかが、開いたときと違えば変更ありとする。曜日と週は選んだ順を無視し、集合として比べる。変えたあと元に戻したものは変更なしとする。IF 変更あり THEN 確認の小窓「変更を保存せずに閉じますか？」（やめる／保存せずに閉じる）を出す。ELSE すぐ閉じる"
    violation: なし
    source: [FR2.4]
  - id: BR3.4
    statement: 保存した変更は、その種類が出るすべての場所に同じように出る
    category: policy
    applies_to: 曜日カレンダー、一覧表
    trigger: 保存したとき
    logic: "名前・アイコン・色・週の印・曜日は、その種類のどの曜日の表示にも、一覧表にも同じように出る。絵文字を選んだ種類は、色の丸の上に絵文字を出す"
    violation: なし
    source: [FR2.1, FR2.2, FR2.3, FR5.2]
  - id: BR3.5
    statement: 利用者の名前は、どこでも文字としてだけ出す
    category: policy
    applies_to: 曜日カレンダー、編集画面の見出し、確認の小窓、一覧表
    trigger: 表示するとき
    logic: "U1 の決まり「利用者の文字は文字としてだけ」と同じ。確認の小窓の「「…」を削除しますか？」の名前も、画面の仕組みとして解釈しない形で差し込む"
    violation: なし
    source: [FR2.5, NFR6]

  # BR4 削除（GarbageCatalog.remove）
  - id: BR4.1
    statement: 削除の前に、消す種類の名前を出して確かめる
    category: policy
    applies_to: TypeEditor の「この種類を削除」
    trigger: 「この種類を削除」を押したとき
    logic: "確認の小窓に「「<名前>」を削除しますか？ 曜日カレンダーと一覧表から消えます。」と「やめる」「削除する」（赤）を出す。やめる、または小窓の外側を押したら何も変えず、編集画面に戻る"
    violation: なし
    source: [FR3.2]
  - id: BR4.2
    statement: 削除を確定したら、その種類を曜日カレンダーと一覧表から消して保存する
    category: policy
    applies_to: GarbageCatalog.remove
    trigger: 「削除する」を押したとき
    logic: "remove(id) で消し、全体を保存し、編集画面を閉じて「保存しました」を出す。ほかの種類の addedOrder は振り直さない。指定した種類がなければ TYPE_NOT_FOUND を返し、何も変えない"
    violation: "TYPE_NOT_FOUND（記録に出す）。保存できなかったときは U1 の決まり「保存できなかったときの知らせ」"
    source: [FR3.2]
  - id: BR4.3
    statement: 種類は0にできる。0のときは全曜日「なし」と案内を出す
    category: policy
    applies_to: 曜日カレンダー、一覧表
    trigger: 種類が0になったとき、0のまま開いたとき
    logic: "曜日カレンダーと一覧表は全曜日「なし」。曜日カレンダーの下に「ゴミがありません。各曜日の ＋ から追加できます」（en: No garbage types yet. Add one with + on any day.）を出す。一覧表にはこの案内を出さない"
    violation: なし
    source: [FR3.5]

  # BR5 週の印と表示文（WeeklyArrangement）
  - id: BR5.1
    statement: 第1〜第5週のどの組み合わせにも、日本語と英語の週の印を付ける
    category: calculation
    applies_to: WeeklyArrangement の週の印
    trigger: 並びを作るとき
    logic: "週を小さい順に並べる。ja は「[第」＋週を「・」でつなぐ＋「週]」（例：[第1週]、[第2・4週]、[第1・2・3・4・5週]）。en は序数（1st, 2nd, 3rd, 4th, 5th）で、1つなら「[1st]」、2つなら「[2nd & 4th]」、3つ以上は「, 」でつなぎ最後だけ「&」（例：[1st, 3rd & 5th]）。31通りすべてで同じ決まり"
    violation: なし
    source: [FR5.2, FR9.5]
  - id: BR5.2
    statement: 編集画面の確認の文は、選ぶたびに曜日カレンダーと同じ書き方で出す
    category: calculation
    applies_to: WeeklyArrangement.describeRule と ScheduleInput
    trigger: 出す週・週・曜日を変えるたび
    logic: "U1 の決まり「収集ルールの表示文」と同じ書き方（例：確認：[第2・4週] 金曜日）。第N週で週がまだないとき、または曜日がまだないときは、選べている部分だけで文を作らず「確認：まだ選ばれていません」（en: Not selected yet.）を出す"
    violation: なし
    source: [FR4.5]

  # BR6 そのほか
  - id: BR6.1
    statement: 同じブラウザの2つのタブで別々に保存したら、あとで保存した方が残る
    category: policy
    applies_to: SettingsStorage
    trigger: 保存するとき
    logic: "保存は全体を1回で書く（U1 の決まり「確定したら全体を自動で保存」）。ほかのタブの変更は見に行かない。もう一方のタブは、開き直すと残った内容で出る（Q3：A）"
    violation: なし
    source: [FR7.1]
  - id: BR6.2
    statement: アイコンの素材は使用許諾に問題のないものだけを使い、出どころを記録する。絵文字は端末の文字を使う
    category: policy
    applies_to: 用意したアイコン、絵文字
    trigger: 素材を足すとき
    logic: "線画は Tabler Icons（MIT ライセンス）から選び、使った絵柄を docs/third-party-assets.md に記録する。絵文字は端末の文字の形で出し、外部の文字の形（フォント）や画像を読み込まない"
    violation: なし
    source: [FR2.2, NFR5]
  - id: BR6.3
    statement: U2 で足す文言は、日本語と英語の両方を持つ
    category: policy
    applies_to: Localization の文言
    trigger: 文言を足すとき
    logic: "U1 の決まり「文言は日本語・英語の両方」と同じ。U2 で足すのは、編集画面の見出し・欄の名前・ボタン・確認の小窓・[＋] の知らせ・0件の案内・確認の文・用意したアイコンの名前（読み上げ用ではなく、選ぶときの補助の文字）"
    violation: テストの失敗
    source: [FR9.1]
  - id: BR6.4
    statement: U1 で保存した設定は、U2 でもそのまま読める
    category: constraint
    applies_to: SettingsStorage、GarbageCatalog.loadSection
    trigger: 起動時
    logic: "保存の形（C2、schemaVersion 1）は変えない。U1 のアイコンの記号5つは用意したアイコンに含める。icon の取りうる値は広がるので、U1 だけの版はこの値を読めない（区分ごと初期値に戻る）。それでも版の番号を上げないのは、U1 だけの版を一度も公開しないから（最初の公開 v1.0.0 は U2 以降を含む。戻す先は U2 以降の版しかない）。公開後に値の範囲を広げるときは、版の番号を上げるか、戻し先の版で読めることを公開前に確かめる（team.md の Deployment）"
    violation: なし
    source: [FR7.2]
  - id: BR6.5
    statement: 公開する前に、戻し先の版で今の保存データが読めるかを確かめる
    category: constraint
    applies_to: 公開の手順（docs/deployment.md）
    trigger: 保存の形や値の範囲を変えた版を公開する前
    logic: "戻し先になる版（本番で今動いている版）で、新しい版が保存したデータ（絵文字・新しい線画・第N週を含む）を読み込み、初期値に戻らないことを確かめる。U2 の時点では公開済みの版がないので、確かめる相手はない。この手順を docs/deployment.md に書く"
    violation: 公開しない
    source: [FR7.2]
```

## まとめ

| ID | 決まり | 種類 | 出どころ |
|---|---|---|---|
| BR1.1 | 名前は1〜20文字、改行なし | validation | FR2.1 |
| BR1.2 | アイコンは用意した43個から | validation | FR2.2 |
| BR1.3 | 色は10色から、自由入力なし | validation | FR2.3 |
| BR1.4 | 毎週と第N週はどちらか一方 | validation | FR4.1・FR4.2 |
| BR1.5 | 週は1つ以上、曜日は1つ以上 | validation | FR4.3・FR4.4 |
| BR1.6 | 同じ名前でもよい | policy | FR3.6 |
| BR1.7 | 不正はすべての欄の下に同時に出す | policy | FR2.1・FR4.3・FR4.4・FR4.6 |
| BR2.1 | 追加の画面の初期値 | policy | FR3.1 |
| BR2.2 | 追加した種類は最後に並ぶ | calculation | FR3.3 |
| BR2.3 | 20種類で追加できない | constraint | FR3.4 |
| BR2.4 | 5種類の曜日の [＋] は押せない | constraint | FR4.6 |
| BR2.5 | 二度押しで二重にしない | policy | FR3.1・FR3.2 |
| BR3.1 | 編集ですべての項目を変えられる | policy | FR2・FR4.1 |
| BR3.2 | 保存で確定、閉じたら残さない | policy | FR2.4 |
| BR3.3 | 変更があれば閉じる前に確かめる | policy | FR2.4 |
| BR3.4 | 変更はどの表示にも同じように出る | policy | FR2・FR5.2 |
| BR3.5 | 名前は文字としてだけ出す | policy | FR2.5・NFR6 |
| BR4.1 | 削除の前に名前を出して確かめる | policy | FR3.2 |
| BR4.2 | 削除したら消して保存する | policy | FR3.2 |
| BR4.3 | 0のときは全曜日「なし」と案内 | policy | FR3.5 |
| BR5.1 | 31通りの週の印（日本語・英語） | calculation | FR5.2・FR9.5 |
| BR5.2 | 確認の文を選ぶたびに出す | calculation | FR4.5 |
| BR6.1 | 2つのタブではあとの保存が残る | policy | FR7.1 |
| BR6.2 | 素材の許諾と出どころ、絵文字は端末の文字 | policy | FR2.2・NFR5 |
| BR6.3 | 文言は日本語・英語の両方 | policy | FR9.1 |
| BR6.4 | U1 の保存データをそのまま読める。版の番号は上げない | constraint | FR7.2 |
| BR6.5 | 公開前に戻し先の版で読めるかを確かめる | constraint | FR7.2 |

## Assumptions & Open Questions

- [assumption] 削除のあとの知らせも「保存しました」にする（interaction-spec の「保存のお知らせ」のとおり）。
- [assumption] 確認の文で、まだ選びきれていないときは「確認：まだ選ばれていません」と出す。途中の文（例：「[第N週] 金曜日」）を出すと誤解を招くため。
- [assumption] 表示の言語の切り替えは U3 で作る。U2 では英語の週の印と文言を用意し、決まりの部品のテストで確かめる。英語の画面での見え方は U3 ができてから確かめる（AC4.1.3）。
