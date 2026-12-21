# 決まり（rules） — U1 最小版（u1-walking-skeleton）

参照：要件 `inception/requirements-analysis/requirements.md`、ストーリー `inception/user-stories/stories.md`、約束 `inception/contract-design/contract-summary.md`（C1〜C3）、部品の設計 `inception/domain-design/components.md`、データの形 `construction/u1-walking-skeleton/functional-design/entities.md`、回答 `construction/u1-walking-skeleton/functional-design/functional-design-questions.md`。

下の YAML が正本です。理由の記号（code）は C1 の一覧のものを使います。記号は画面に出さず、記録（コンソール）にだけ出します。画面には、記号に対応する文言（C3）を表示中の言語で出します。

```yaml
rules:
  # BR1 種類と収集ルールの確かめ（GarbageCatalog）
  - id: BR1.1
    statement: 収集ルールの曜日は1つ以上
    category: validation
    applies_to: CollectionRule.weekdays
    trigger: 編集画面で保存するとき、保存データを読み込むとき
    logic: IF 曜日が1つも選ばれていない THEN 保存しない
    violation: "WEEKDAY_NONE。編集画面は保存せず、曜日の欄の下に「曜日を選んでください」を出す。読み込みでは CONTENT_INVALID"
    source: [FR4.4, FR4.1]
  - id: BR1.2
    statement: 1つの曜日に出る種類は5まで。編集中の種類自身は数えない
    category: constraint
    applies_to: GarbageType の集まり
    trigger: 編集画面で保存するとき、保存データを読み込むとき
    logic: IF 選んだ曜日のどれかで、編集中の種類を除いた数が5 THEN 保存しない
    violation: "WEEKDAY_FULL。params.weekdays にいっぱいの曜日を月〜日の順ですべて入れ、「金曜日はすでに5種類あります」のように出す。読み込みでは CONTENT_INVALID"
    source: [FR4.6]
  - id: BR1.3
    statement: 「毎週」と「第N週」は混ぜない。第N週は週を1〜5から1つ以上持つ
    category: validation
    applies_to: CollectionRule
    trigger: 保存データを読み込むとき、編集画面で保存するとき
    logic: "IF frequency が every で weeks がある、または nth で weeks がない THEN RULE_MIXED。IF nth で weeks が空 THEN WEEK_NONE。IF 週が1〜5の外 THEN WEEK_OUT_OF_RANGE"
    violation: "読み込みでは CONTENT_INVALID（detail に上の記号）。U1 の編集画面は週を変えないので、編集画面では起きない"
    source: [FR4.2, FR4.3, FR7.4]
  - id: BR1.4
    statement: 名前は前後の空白を除いて1〜20文字で、改行を持たない
    category: validation
    applies_to: GarbageType.name
    trigger: 保存データを読み込むとき
    logic: "IF 空 THEN NAME_EMPTY。IF 20文字を超える THEN NAME_TOO_LONG。読み込んだ名前に改行があれば決まりに合わないとする"
    violation: CONTENT_INVALID（detail に上の記号）
    source: [FR2.1, FR7.4]
  - id: BR1.5
    statement: アイコンと色は用意したものだけ
    category: validation
    applies_to: GarbageType.icon, GarbageType.color
    trigger: 保存データを読み込むとき
    logic: "IF 用意したアイコンの記号にない THEN ICON_UNKNOWN。IF 用意した10色にない THEN COLOR_UNKNOWN"
    violation: CONTENT_INVALID（detail に上の記号）
    source: [FR2.2, FR2.3, FR7.4]
  - id: BR1.6
    statement: 種類は20まで。id と addedOrder は重ならない
    category: constraint
    applies_to: GarbageType の集まり
    trigger: 保存データを読み込むとき
    logic: "IF 種類が20を超える THEN TYPE_LIMIT。IF id または addedOrder が重なる THEN 決まりに合わないとする"
    violation: CONTENT_INVALID（detail に記号）
    source: [FR3.4, FR3.3, FR7.4]
  - id: BR1.7
    statement: 確かめの記号は決まった順に並べ、最初のものを code、すべてを codes に入れる
    category: policy
    applies_to: GarbageCatalog.validate の結果
    trigger: validate を呼ぶとき
    logic: "順は TYPE_LIMIT, NAME_EMPTY, NAME_TOO_LONG, ICON_UNKNOWN, COLOR_UNKNOWN, WEEKDAY_NONE, RULE_MIXED, WEEK_NONE, WEEK_OUT_OF_RANGE, WEEKDAY_FULL"
    violation: なし（結果の形の決まり）
    source: [FR4.4, FR4.6]
  - id: BR1.8
    statement: U1 の編集画面で変えられるのは曜日だけ。第N週の種類は週をそのまま残す
    category: policy
    applies_to: TypeEditor（U1）
    trigger: 編集画面を開いて保存するとき
    logic: "IF 種類が nth THEN 週の印を表示するだけにし、保存する収集ルールは選び直した曜日と元の週・元の frequency にする"
    violation: なし
    source: [FR4.1, FR5.2]

  # BR2 初期値（GarbageCatalog・Localization）
  - id: BR2.1
    statement: 保存された設定がないとき、または読み込めなかったとき、初期値の5種類と例の収集日で始める
    category: policy
    applies_to: GarbageCatalog
    trigger: 起動時
    logic: "IF 保存データがない、読めない、新しい版、決まりに合わない THEN entities.md の初期値の5種類を、表示の言語の名前で、決まった順で入れる"
    violation: なし
    source: [FR1.1, FR1.2, FR7.4]
  - id: BR2.2
    statement: 初期値を入れただけでは保存しない
    category: policy
    applies_to: SettingsStorage
    trigger: 起動時
    logic: IF 利用者が何も確定していない THEN 保存領域に書かない
    violation: なし
    source: [FR7.1, FR7.4]

  # BR3 並びと表示文（WeeklyArrangement）
  - id: BR3.1
    statement: 曜日カレンダーは月〜日の順で、曜日の中は追加した順に並べる。種類がない曜日は「なし」
    category: calculation
    applies_to: WeeklyArrangement.arrange
    trigger: 種類の一覧が変わるたび
    logic: "各曜日について、その曜日を収集ルールに含む種類を addedOrder の小さい順に並べる。0件なら「なし」（en: None）"
    violation: なし
    source: [FR5.1, FR5.3, FR3.3]
  - id: BR3.2
    statement: 第N週の種類には週の印を付ける
    category: calculation
    applies_to: WeeklyArrangement の週の印
    trigger: 並びを作るとき
    logic: "IF nth THEN 週を小さい順に並べ、ja は「[第2・4週]」、en は 2つなら「[2nd & 4th]」、1つなら「[1st]」、3つ以上なら「[1st, 3rd & 5th]」とする。every なら印なし"
    violation: なし
    source: [FR5.2, FR9.5]
  - id: BR3.3
    statement: 1つの種類の収集ルールを、曜日カレンダーと同じ書き方の1行にする
    category: calculation
    applies_to: WeeklyArrangement.describeRule
    trigger: 編集画面で曜日を選ぶたび
    logic: "曜日は月〜日の順。ja は曜日を「・」でつなぎ最後に「曜日」：every は「毎週 月・水・金曜日」、nth は「[第2・4週] 金曜日」「[第1週] 月・木曜日」。en は2つなら「&」、3つ以上は「, 」と最後だけ「&」：every は「Every Mon, Wed & Fri」、nth は「[2nd & 4th] Fri」「[1st] Mon & Thu」"
    violation: なし
    source: [FR4.5]
  - id: BR3.4
    statement: どの種類の表示も、アイコンと名前を必ず並べる。色だけで見分けさせない
    category: policy
    applies_to: 曜日カレンダー・一覧表・編集画面の種類の表示
    trigger: 表示するとき
    logic: 種類の表示は「週の印（あれば）＋色の丸の上のアイコン＋名前」とし、どれも省かない
    violation: なし
    source: [FR5.2, FR5.4, NFR4]

  # BR4 保存と読み込み（SettingsStorage と各区分の持ち主）
  - id: BR4.1
    statement: 変更を確定したら自動で保存する。保存は全区分の写しを1回で書く
    category: policy
    applies_to: SettingsStorage.save
    trigger: 編集画面で保存したとき
    logic: "区分の写しを更新し、schemaVersion 1 の SavedSettings 全体を、覚えている知らない項目と一緒に書く"
    violation: "書けなければ BR4.5"
    source: [FR7.1, FR7.2]
  - id: BR4.2
    statement: 読み込みの結果を5つに分ける
    category: policy
    applies_to: SettingsStorage.load
    trigger: 起動時
    logic: "保存領域が使えない → unavailable（STORAGE_UNAVAILABLE）。値がない → missing。JSON として読めない・版の番号がない・整数でない（小数を含む）・1未満（0・負） → unreadable（DATA_UNPARSABLE）。版が今より新しい → newer（VERSION_UNKNOWN）。区分の型が合わない → unreadable（SHAPE_INVALID）。それ以外 → ok（古い版は今の形に読み替える）"
    violation: "ok 以外は初期値で開く（BR2.1）。画面は止めない"
    source: [FR7.2, FR7.4, NFR7]
  - id: BR4.3
    statement: 各区分の中身は持ち主の部品が確かめ、1つでも合わなければ全体を初期値にする
    category: validation
    applies_to: GarbageCatalog.loadSection, Localization.loadSection, PrintSheet.loadSection, CalendarScreen.loadSection
    trigger: 起動時、load が ok のとき
    logic: "IF どれかの区分の確かめが失敗 THEN reportUnreadable で知らせ、全区分を初期値で始める。U1 の reportUnreadable は unreadable にして記録に出すだけで、保護中にはしない（保護中は U3）。language は ja・en・null・値なしを成功とし、写しに残す。U1 の表示はいつも日本語（ブラウザの言語による決定と切り替えは U3）。知らない noticeId は読み飛ばす"
    violation: "CONTENT_INVALID / SHAPE_INVALID / LANGUAGE_UNKNOWN / TITLE_TOO_LONG を記録に出す"
    source: [FR7.4, FR9.2]
  - id: BR4.4
    statement: 新しい版のデータを読んだら、この版では一切書かない
    category: policy
    applies_to: SettingsStorage
    trigger: load が newer のとき
    logic: "readOnly を true にし、save と saveAll は書かずに NEWER_VERSION_READ_ONLY を返す。readOnly は抜けない"
    violation: "画面は「保存できませんでした」の知らせを出す（BR4.5。専用の知らせは U3）"
    source: [FR7.4]
  - id: BR4.5
    statement: 保存できなかったときは「保存しました」を出さず、「保存できませんでした」を短く出す。画面の中の内容は変えたとおりに保つ
    category: policy
    applies_to: TypeEditor の保存、SavedToast
    trigger: save が STORAGE_UNAVAILABLE / WRITE_FAILED / NEWER_VERSION_READ_ONLY を返したとき
    logic: "編集画面を閉じ、曜日カレンダーと一覧表は変えた内容で出す。知らせは「保存できませんでした。このブラウザでは設定が残りません」（en: Couldn't save. Your settings won't be kept in this browser.）。自動では消さず、× で閉じるか次の保存で書けるまで出す。記号を記録に出す"
    violation: なし
    source: [FR7.3, NFR7]
  - id: BR4.6
    statement: 設定を外部へ送らない。利用状況を計測しない。外部のフォントなども読み込まない。個人を特定できる入力欄を作らない
    category: policy
    applies_to: ページ全体
    trigger: いつでも
    logic: ページの読み込み以外の通信を作らない。保存先はブラウザの保存領域だけ。入力欄は種類の編集の欄だけ
    violation: なし（作らない）
    source: [FR7.5, NFR5]
  - id: BR4.7
    statement: 利用者の文字（種類の名前、タイトル）は文字としてだけ表示する
    category: policy
    applies_to: 曜日カレンダー・編集画面・一覧表・タブの名前
    trigger: 表示するとき
    logic: 名前とタイトルは画面の仕組みとして解釈しない形で差し込む。記録にも入れない
    violation: なし
    source: [NFR6]

  # BR5 印刷とサービス名（PrintSheet・Localization）
  - id: BR5.1
    statement: 「一覧表を印刷・PDF にする」でブラウザの印刷機能を開き、A4 横を指定する
    category: policy
    applies_to: PrintSheet.print
    trigger: 印刷ボタンを押したとき
    logic: "用紙は A4 横をページが指定し、月〜日を横に7列、曜日カレンダーと同じ書き方（BR3.1〜BR3.4）で並べる。PDF はブラウザの「PDF として保存」で作る"
    violation: なし
    source: [FR6.1, FR6.2]
  - id: BR5.2
    statement: 紙にはボタンや設定の部品を出さない
    category: policy
    applies_to: 印刷の見た目
    trigger: 印刷するとき
    logic: 印刷のときは一覧表（PrintSheet）だけを出す
    violation: なし
    source: [FR6.4]
  - id: BR5.3
    statement: タイトルが空なら見出しは「ゴミの日カレンダー」。下の行にサービス名と本番のアドレスを出す
    category: policy
    applies_to: PrintSheet
    trigger: 一覧表を作るとき
    logic: "見出しは printTitle が空なら表示の言語のサービス名。下の行は「ゴミの日カレンダー」（en: Garbage Day Calendar）と、公開の設定で1つ決めた本番のアドレス。プレビューでも本番のアドレスを出す（Q1：A）"
    violation: なし
    source: [FR6.3, FR10.2]
  - id: BR5.4
    statement: 一覧表の文字は印刷で10pt以上のまま列の中で折り返し、上限の設定でも1枚に収める
    category: constraint
    applies_to: 印刷の見た目
    trigger: 印刷するとき
    logic: "文字を縮めない（名前12pt、週の印10pt）。20種類・名前20文字・どの曜日にも5種類の設定でも A4 横1枚に収める"
    violation: "U1 での確かめ：通しのテストの道具で、上限のデータを入れた一覧表を印刷用の見た目（A4 横）で描き、高さが1ページを超えないことと文字の大きさを測る。単体テストでは、上限のデータを一覧表の部品に渡して全件が出ることを確かめる。収まらなければ作る段階で直す（仕上げと印刷プレビューの確認は U4）"
    source: [FR6.2]
  - id: BR5.5
    statement: サービス名を画面の見出しとブラウザのタブに、表示の言語で出す
    category: policy
    applies_to: CalendarScreen、ページのタイトル
    trigger: 表示するとき
    logic: "ja は「ゴミの日カレンダー」、en は「Garbage Day Calendar」"
    violation: なし
    source: [FR10.1]
  - id: BR5.6
    statement: 画面の文言はすべて日本語と英語の両方を持つ
    category: policy
    applies_to: Localization の文言
    trigger: 文言を足すとき
    logic: "どの文言も ja と en を持つ。理由の記号ごとに error.<記号> を持つ。知らない記号は汎用の文言にする。片方だけの文言はテストで落とす"
    violation: テストの失敗
    source: [FR9.1]

  # BR6 画面の見え方（CalendarScreen・TypeEditor）
  - id: BR6.1
    statement: 幅 768px 未満は曜日を縦に7行、768px 以上は横に7列。320〜1920px で横スクロールを出さない
    category: constraint
    applies_to: 曜日カレンダー、編集画面
    trigger: 表示するとき
    logic: "IF 幅が768px 未満 THEN 縦7行、編集画面は画面全体を覆う形。それ以外は横7列、編集画面は小窓"
    violation: なし
    source: [NFR1, NFR2]
  - id: BR6.2
    statement: 色の丸の上のアイコンと、白い背景の上の文字は、明るさの差を4.5:1以上にする
    category: constraint
    applies_to: 色の値
    trigger: 色を決めるとき
    logic: 用意した10色と白い文字、白い背景と文字の色の組み合わせを、WCAG 2.1 の計算式で4.5:1以上にする
    violation: テストの失敗
    source: [NFR4]
  - id: BR6.3
    statement: 各画面に見出しを置き、見出しの階層を飛ばさず、曜日カレンダーと印刷の操作を別の領域にする
    category: policy
    applies_to: 画面の構成
    trigger: 表示するとき
    logic: 読み上げの道具で、見出しと領域が順に読める構成にする
    violation: なし
    source: [NFR4]
  - id: BR6.4
    statement: 最初の表示は速く、外部のものを読み込まない
    category: constraint
    applies_to: ページの読み込み
    trigger: 開いたとき
    logic: "モバイル・4G相当で初回3秒以内、2回目以降1秒以内に操作できる大きさにする。外部のフォント・計測などは入れない（BR4.6）"
    violation: 計測で超えたら作る段階で直す
    source: [NFR3]
```

## まとめ

| ID | 決まり | 種類 | 出どころ |
|---|---|---|---|
| BR1.1 | 曜日は1つ以上 | validation | FR4.4 |
| BR1.2 | 1つの曜日に5種類まで（自分は数えない） | constraint | FR4.6 |
| BR1.3 | 毎週と第N週を混ぜない、週は1〜5 | validation | FR4.2・FR4.3 |
| BR1.4 | 名前は1〜20文字、改行なし | validation | FR2.1 |
| BR1.5 | アイコン・色は用意したもの | validation | FR2.2・FR2.3 |
| BR1.6 | 種類は20まで、id と順は重ならない | constraint | FR3.4・FR3.3 |
| BR1.7 | 確かめの記号の順 | policy | FR4.4・FR4.6 |
| BR1.8 | U1 の編集は曜日だけ、週は残す | policy | FR4.1 |
| BR2.1 | 初期値の5種類で始める | policy | FR1.1・FR1.2 |
| BR2.2 | 初期値だけでは保存しない | policy | FR7.1 |
| BR3.1 | 月〜日、追加した順、「なし」 | calculation | FR5.1・FR5.3 |
| BR3.2 | 週の印 | calculation | FR5.2・FR9.5 |
| BR3.3 | 収集ルールの表示文 | calculation | FR4.5 |
| BR3.4 | アイコンと名前を必ず並べる | policy | FR5.4 |
| BR4.1 | 確定したら全体を自動で保存 | policy | FR7.1 |
| BR4.2 | 読み込みの結果を5つに分ける | policy | FR7.4 |
| BR4.3 | 区分の中身は持ち主が確かめる | validation | FR7.4 |
| BR4.4 | 新しい版は読み取り専用 | policy | FR7.4 |
| BR4.5 | 保存できなかったときの知らせ | policy | FR7.3 |
| BR4.6 | 外部へ送らない・計測しない | policy | FR7.5・NFR5 |
| BR4.7 | 利用者の文字は文字としてだけ | policy | NFR6 |
| BR5.1 | 印刷機能を開き A4 横 | policy | FR6.1・FR6.2 |
| BR5.2 | 紙に操作の部品を出さない | policy | FR6.4 |
| BR5.3 | 空のタイトルと下の行 | policy | FR6.3・FR10.2 |
| BR5.4 | 10pt 以上で1枚に収める | constraint | FR6.2 |
| BR5.5 | サービス名を見出しとタブに | policy | FR10.1 |
| BR5.6 | 文言は日本語・英語の両方 | policy | FR9.1 |
| BR6.1 | 幅による並びの切り替え | constraint | NFR1・NFR2 |
| BR6.2 | 明るさの差 4.5:1 以上 | constraint | NFR4 |
| BR6.3 | 見出しと領域 | policy | NFR4 |
| BR6.4 | 表示の速さ | constraint | NFR3 |

## Assumptions & Open Questions

- [assumption] 本番のアドレスは、公開の設定（秘密ではない値）として1か所に置き、作る段階で Vercel の準備で決まったアドレスを入れる（Q1：A）。
- [assumption] 壊れたデータの保護（ADR-006）は U3 で作る。U1 では、読み込めなかったあとに利用者が保存すると上書きされる。初版（v1.0.0）までは本番のアドレスを人に知らせない（Q2：A）。
- [assumption] 英語の文言（「Couldn't save. …」など）は案で、作る段階で整える。
