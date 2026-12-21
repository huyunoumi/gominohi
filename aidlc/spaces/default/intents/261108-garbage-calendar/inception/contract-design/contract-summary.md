# 作業単位どうしの約束 — ゴミの日カレンダー

参照：作業単位 `inception/units-generation/unit-of-work.md`、前提の関係 `inception/units-generation/unit-of-work-dependency.md`、部品の設計 `inception/domain-design/components.md`・`decisions.md`、要件 `inception/requirements-analysis/requirements.md`、回答 `inception/contract-design/contract-design-questions.md`（Q1：A、Q2：C（A をもとに、理由の記号は記録だけに出す））。

このサービスにはサーバーがなく、外の利用者に公開する窓口（API）もありません。約束は、同じページの中の部品の呼び出しと、ブラウザに保存するデータの形だけです。ここでは言語に依存しない形で書きます。実際のプログラムの型の書き方は、技術を選んだあと、作る段階で決めます。

## 約束の一覧

| # | Provider Unit | Consumer | Mechanism | Owner |
|---|---|---|---|---|
| C1 | U1 u1-walking-skeleton | U2・U3・U4 | 同じページの中の呼び出し（部品の窓口） | U1 |
| C2 | U1 u1-walking-skeleton | U3・U4 | 共有するデータの形（ブラウザの保存領域の JSON） | U1 |
| C3 | U1 u1-walking-skeleton | U2・U3・U4 | 共有する文言の置き場所（日本語・英語） | U1 |
| C4 | U4 u4-print-finish | U3 | 同じページの中の呼び出し（タイトルを空に戻す） | U4 |

外部の利用者との約束はありません（External なし）。ブラウザの保存領域・言語の設定・印刷機能は、ブラウザが用意するものをそのまま使います。

## 共通の約束：結果の返し方と記録（Q2）

すべての部品の呼び出しは、うまくいかないことがあるものは「結果」を返します。

```yaml
# shared-schema: Result
Result:
  oneOf:
    - ok: true
      value: <呼び出しごとの値。値がなければ省く>
    - ok: false
      code: <理由の記号。下の一覧の文字列。複数の不正があるときは下の順で最初のもの>
      codes: <任意。validate のとき、見つかった不正の記号すべて（各欄の下に理由を出すため）>
      params: <任意。画面の文に差し込む値（例：weekday は fri）。利用者の入力した文字は入れない>
      detail: <任意。記録用の補足。利用者の入力した文字は入れない>
reason_codes:
  # 入力の確かめ（GarbageCatalog）
  NAME_EMPTY: 名前が空
  NAME_TOO_LONG: 名前が20文字を超える
  ICON_UNKNOWN: 用意したアイコンにない
  COLOR_UNKNOWN: 用意した10色にない
  WEEKDAY_NONE: 曜日が1つも選ばれていない
  WEEK_NONE: 第N週で週が1つも選ばれていない
  WEEK_OUT_OF_RANGE: 週が1〜5の外
  RULE_MIXED: 「毎週」なのに週がある、または「第N週」なのに週の項目がない
  WEEKDAY_FULL: 選んだ曜日にすでに5種類ある（編集中の種類自身は数えない）。複数の曜日がいっぱいなら params.weekdays に月〜日の順ですべて入れる
  TYPE_LIMIT: 種類がすでに20ある
  TYPE_NOT_FOUND: 指定した種類がない
  # タイトル（PrintSheet）
  TITLE_TOO_LONG: タイトルが30文字を超える
  # 言語（Localization）
  LANGUAGE_UNKNOWN: 日本語・英語のどちらでもない
  # 保存（SettingsStorage）
  STORAGE_UNAVAILABLE: ブラウザの保存領域が使えない
  WRITE_FAILED: 書き込みに失敗した
  # 読み込み（SettingsStorage と各区分の持ち主）
  DATA_UNPARSABLE: 保存された内容が読めない
  VERSION_UNKNOWN: 知らない版の番号
  SHAPE_INVALID: 区分の値の型が合わない
  CONTENT_INVALID: 区分の中身が決まりに合わない（上限を超える等）。どの決まりかは detail に入力の確かめの記号を入れる
  NEWER_VERSION_READ_ONLY: 新しい版のデータを古い版が読んだため、この版では保存しない（Q1）
order_of_codes: [TYPE_LIMIT, NAME_EMPTY, NAME_TOO_LONG, ICON_UNKNOWN, COLOR_UNKNOWN, WEEKDAY_NONE, RULE_MIXED, WEEK_NONE, WEEK_OUT_OF_RANGE, WEEKDAY_FULL]
```

- 名前の入力欄は1行で、改行は入力の時点で取り除く（記号は設けない）。名前の前後の空白は取り除いてから長さを数え、空なら `NAME_EMPTY`。

- **画面に出すもの**：理由の記号は画面に出さない。画面は記号に対応する文言（C3）を、`params` を差し込んで表示中の言語で出す。例：`WEEKDAY_FULL` → 「金曜日はすでに5種類あります」／「Friday already has 5 types」。
- **記録**：うまくいかなかったときは、記号と `detail` をブラウザの開発者ツールの記録（コンソール）に出す。記録はその端末の中だけで、外部へは送らない（NFR5、project.md の決まり）。利用者が入力した名前・タイトルは記録に入れない。
- **例外**：予期しない不具合だけを例外として扱う。画面は例外を受け止めて止まらず、記録に出す（NFR7）。
- **記号を足す**：新しい記号は足してよい。足すときは C3 に日本語・英語の文言も足す。使う側は知らない記号を「うまくいかなかった」として扱い、汎用の文言を出す。

## C1 部品の窓口（持ち主 U1）

U1 が7つの部品の窓口の形を決めます。U2・U3・U4 は中身を足しますが、ここに書いた呼び出しの形（名前・受け取るもの・返すもの）は変えません。変えるときは下の「約束の持ち主と変更の決まり」に従います。

```yaml
# shared-schema: component interfaces (in-page calls)
GarbageCatalog:
  list: { returns: "GarbageType[]（追加した順）" }
  limits: { returns: "{ typeCount, maxTypes: 20, perWeekdayMax: 5, countOn(weekday, excludeId?) }" }
  canAddTo: { takes: weekday, returns: "Result（TYPE_LIMIT / WEEKDAY_FULL）" }
  validate: { takes: "draft: GarbageTypeDraft, editingId?", returns: "Result（入力の確かめの記号）" }
  add: { takes: "draft", returns: "Result<id>" }
  update: { takes: "id, draft", returns: "Result" }
  remove: { takes: id, returns: "Result（TYPE_NOT_FOUND）" }
  resetToDefaults: { takes: "language", returns: "Result" }
  loadSection: { takes: "garbageTypes（保存されていた値）", returns: "Result（CONTENT_INVALID なら初期値で始める）" }
WeeklyArrangement:
  arrange: { takes: "GarbageType[], language", returns: "WeekdayColumn[7]（月〜日）" }
  describeRule: { takes: "rule, language", returns: "表示文（例：[第2・4週] 金曜日）" }
SettingsStorage:
  load: { returns: "{ status: ok | missing | unreadable | newer | unavailable, code?, sections? }（unreadable・newer・unavailable のときは code に理由の記号）" }
  register: { takes: "sectionName, value", returns: "なし（写しを更新するだけで書かない）" }
  save: { takes: "sectionName, value", returns: "Result（STORAGE_UNAVAILABLE / WRITE_FAILED / NEWER_VERSION_READ_ONLY）" }
  saveAll: { returns: "Result（STORAGE_UNAVAILABLE / WRITE_FAILED / NEWER_VERSION_READ_ONLY）。全区分の写しを、覚えている知らない項目と一緒に1回で書く。読み取り専用のときは書かない。「最初の状態に戻す」で使う" }
  reportUnreadable: { takes: "sectionName, code", returns: "なし（保護中にする）" }
  status: { returns: "{ available, unreadable, protected, readOnly }" }
Localization:
  current: { returns: "ja | en" }
  setLanguage: { takes: "ja | en", returns: "Result（LANGUAGE_UNKNOWN）" }
  text: { takes: "messageKey, params?", returns: "表示中の言語の文" }
  messageFor: { takes: "reasonCode, params?", returns: "表示中の言語の文（知らない記号は汎用の文）" }
  defaultTypeNames: { takes: "language", returns: "初期値の5種類の名前" }
  loadSection: { takes: "language（保存されていた値）", returns: "Result（LANGUAGE_UNKNOWN）。null または値がないときは成功で、ブラウザの言語で決める（保存はしない）" }
PrintSheet:
  setTitle: { takes: title, returns: "Result（TITLE_TOO_LONG）" }
  clearTitle: { returns: "Result" }    # 窓口の持ち主は U4（C4）。U1 の窓口には含めない
  loadSection: { takes: "printTitle", returns: "Result（SHAPE_INVALID / TITLE_TOO_LONG）" }
  print: { returns: "なし（ブラウザの印刷機能を開く）" }
CalendarScreen:
  窓口: "画面の部品。ほかの部品からは呼ばれない"
  loadSection: { takes: "notices", returns: "Result（SHAPE_INVALID。知らない noticeId は読み飛ばす）" }
  reset_flow: "「最初の状態に戻す」は、各部品の値を画面の中で初期値にして register したあと、saveAll で1回だけ書く。途中で書けなくても画面の中は初期値になり、保存できない警告を出す（ADR-007）"
TypeEditor: { 窓口: "CalendarScreen から open(mode: add | edit, weekday?, typeId?) で開く" }
data_shapes:
  GarbageTypeDraft: { name, icon, color, rule }
  GarbageType: { id, name, icon, color, rule, addedOrder }
  rule: { weekdays: "月〜日の1つ以上", frequency: "every | nth", weeks: "frequency が nth のとき 1〜5 の1つ以上" }
  WeekdayColumn: { weekday, items: "[{ typeId, name, icon, color, weekMark | null }]（追加した順、空なら「なし」）" }
```

- U1 の段階では、`canAddTo`・`add`・`remove` は U2 の画面からまだ呼ばれないが、窓口と決まりのテストは U1 で作る。
- 第N週の確かめは、読み込み（`loadSection`）では U1 から、編集画面での選択は U2 から使う。

## C2 保存するデータの形（持ち主 U1、Q1）

ブラウザの保存領域の1つの場所に、JSON として入れます。4つの区分は U1 の時点ですべて持ちます。

```yaml
# shared-schema: SavedSettings (schemaVersion 1)
storageKey: "gominohi-calendar:settings"   # 保存場所の名前（1つだけ）
SavedSettings:
  schemaVersion: 1                         # 整数。必須
  garbageTypes:                            # GarbageCatalog の区分。0〜20個
    - id: string
      name: string                         # 1〜20文字
      icon: string                         # 用意したアイコンの記号
      color: string                        # 用意した10色の記号
      rule:
        weekdays: [mon, tue, wed, thu, fri, sat, sun]   # 1つ以上
        frequency: every | nth
        weeks: [1, 2, 3, 4, 5]             # frequency が nth のとき1つ以上。every のときは省く
      addedOrder: integer
  language: ja | en | null                 # Localization の区分。null は「選んでいない」
  printTitle: string                       # PrintSheet の区分。0〜30文字
  notices:                                 # CalendarScreen の区分
    - noticeId: sample-schedule
      dismissed: boolean
```

**版の決まり（Q1：A）**

- 読み込んだ `schemaVersion` が今の版より古ければ、今の形に読み替える（読み替えの仕組みは U1 で作る）。
- 今の版より新しい番号なら `newer`（記号 `VERSION_UNKNOWN`）とし、初期値で開く。この版では**一切書かない**（読み取り専用）。利用者が設定を変えても `save` は `NEWER_VERSION_READ_ONLY` を返し、画面は「この版では設定を保存できません」と知らせる。ADR-006 の保護中（利用者が確定すると抜ける）とは別の状態で、抜けることはない。新しい版の公開ページに戻れば、元のデータをそのまま読める。
- 版の番号が数でない・負など、版として読めないものは `unreadable`（記号 `DATA_UNPARSABLE`）として ADR-006 の保護中にする。
- 変更は「足すだけ」を基本にする：新しい区分や項目を足すときは、ない場合の初期値を決め、版の番号は上げない。
- **知らない項目は消さない**：SettingsStorage は読み込んだデータのうち自分の知らない項目（区分・項目とも）をそのまま覚えておき、保存のときに書き戻す。こうして、古い版に戻して保存しても、新しい版が足した項目は消えない。
- 項目を消す・名前や意味を変えるときは、版の番号を上げ、古い版からの読み替えを書く。その公開の前に、1つ前の公開版で「読める（または読み取り専用になる）」ことと「保存しても新しい版の項目が消えない」ことを確かめる（team-practices の戻し方）。
- 利用者が保存した値は、このブラウザの中だけにある。外部へ送らない（project.md の決まり）。

## C3 文言の置き場所（持ち主 U1）

```yaml
# shared-schema: message catalog
languages: [ja, en]                        # どの文言も両方を必須にする
entry:
  key: string                              # 例：error.WEEKDAY_FULL、weekday.fri、weekMark.joiner
  ja: string                               # {weekday} などの差し込みを使える
  en: string
rules:
  - 理由の記号ごとに error.<記号> の文言を持つ
  - どの作業単位も、自分が足す文言を日本語・英語の両方で足す（片方だけはテストで落とす）
  - 利用者が入力した名前とタイトルは置かない（翻訳しない：FR9.4）
  - 差し込む値は文字として扱い、画面の仕組みとして解釈しない（NFR6）
```

## C4 タイトルを空に戻す（持ち主 U4、使う側 U3）

```yaml
# shared-schema: PrintSheet.clearTitle
clearTitle:
  takes: なし
  effect: 画面の中のタイトルを空（0文字）にするだけ。保存はしない。呼び出す側が register したあと saveAll で1回だけ書く（reset_flow・ADR-007）
  returns: Result（いつも ok。保存の失敗は saveAll の結果として呼び出す側が扱う）
  caller: CalendarScreen の「最初の状態に戻す」の流れ（U3、ADR-007）
```

変更の記録：2026-12-21、U4 の Functional Design のレビュー（1回目）で、上の `reset_flow`（register してから saveAll で1回だけ書く）との食い違いが分かりました。そのため、約束の持ち主の U4 が、`clearTitle` は保存しない形に直しました。使う側の U3 は、`reset_flow` のとおり saveAll の結果で保存の失敗を扱います。U3 の作業は増えません。

## 約束の持ち主と変更の決まり

- 各約束の持ち主は、それを作る作業単位（C1〜C3 は U1、C4 は U4）。
- **足す変更は安全**：呼び出し・項目・理由の記号・文言を足すのはいつでもよい。使う側は、知らない項目を読み飛ばし、知らない理由の記号を汎用の文言で扱う。
- **壊す変更**（呼び出しの名前や受け取るものを変える、保存の項目を消す・意味を変える）は、持ち主の作業単位の設計の段階で、使う側の作業単位への影響を書いたうえで本人の承認を得る。保存の形なら版の番号を上げて読み替えを書く。
- 約束の確かめ：保存の形（C2）は、古い版・新しい版・壊れたデータを読み込むテストで確かめる（team-practices の重点）。文言（C3）は、日本語・英語の両方がそろっていることをテストで確かめる。

## Open questions

| Contract | Question | Blocks |
|---|---|---|
| C1・C3 | 実際のプログラムの型の書き方（言語・道具）は技術の選定で決まる | U1（作る段階） |
| C2 | アイコン・色の記号の具体的な一覧は、U2 でアイコンの素材を選ぶときに決まる。U1 では初期の5種類が使う記号だけを決める | U2 |

## Assumptions & Open Questions

- [assumption] 保存場所の名前は `gominohi-calendar:settings` とする（後で変えるときは読み替えが要る）。
- [assumption] 記録（コンソール）への出力は、うまくいかなかったときだけ行う。本番の公開版でも出すが、端末の中だけで外へは送らない。
- [assumption] 外部の利用者との約束（公開 API）はない。
- [assumption] Q1 の「保存されたデータは上書きしない」は、知らない新しい版のデータについては「その版では一切書かない（読み取り専用）」と読む。壊れたデータの保護中（ADR-006、利用者の確定で抜ける）とは分けて扱う。
