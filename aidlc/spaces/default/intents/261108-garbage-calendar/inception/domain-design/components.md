# 部品の一覧 — ゴミの日カレンダー

参照：要件 `inception/requirements-analysis/requirements.md`、ユーザーストーリー `inception/user-stories/stories.md`（23本）、画面の詳しいデザイン `inception/refined-mockups/`、進め方 `inception/practices-discovery/team-practices.md`、回答 `inception/domain-design/domain-design-questions.md`（Q1〜Q5 すべて A）。

部品とは、自分たちで書くプログラムのまとまりです。ブラウザの保存領域や印刷機能は部品に含めず、部品が使う外部の依存として書きます。サーバーとデータベースは持ちません（project.md の決まり）。どの言語・ライブラリで作るか、どう公開するかは、後の段階で決めます。

## 部品の一覧（機械が読む形）

```yaml
components:
  - name: GarbageCatalog
    summary: ゴミの種類と、その収集ルールを持ち、追加・編集・削除・初期値・上限の確かめを受け持つ
    behaviour: >
      種類は名前（1〜20文字、空は不可）・アイコン（用意した線画または用意した絵文字）・色（用意した10色）・収集ルールを持つ。
      収集ルールは、曜日（月〜日の1つ以上）と、「毎週」または「第N週（N=1〜5、1つ以上）」のどちらか一方。曜日が0、または第N週で週が0のときは保存しない。
      種類は最大20。1つの曜日に出る種類は最大5（編集中の種類自身は数えない）。同じ名前の種類は許す。
      種類は追加した順を持ち、並べ替えはしない。
      初期値は5種類と例の収集日（FR1.2）。名前は、初期値を入れるそのときの表示の言語の名前を Localization から受け取って入れ、入れたあとは利用者の名前として扱う（FR1.1・FR8.2・FR9.4a）。
      起動時は SettingsStorage から種類の区分を受け取り、上の決まりで確かめる。1つでも決まりに合わない種類があれば、全体を「読み込めなかった」として SettingsStorage に知らせ、初期値で始める（FR7.4）。決まりの確かめはこの部品だけが持ち、SettingsStorage には写さない。
      「最初の状態に戻す」を頼まれたら、種類・収集ルール・追加した順を初期値に戻す。
      変更を確定するたびに、種類の区分の保存を SettingsStorage に頼む。保存に失敗しても画面の中の内容は保つ。
    responsibilities:
      - 種類と収集ルールの追加・編集・削除（FR2・FR3・FR4）
      - 上限と入力の確かめ（FR2.1・FR3.4・FR4.3・FR4.4・FR4.6）。読み込んだ種類の確かめにも同じ決まりを使う（FR7.4）
      - 初期値の5種類と例の収集日、種類の初期化（FR1.1・FR1.2・FR8.1）
      - 追加した順の保持（FR3.3）
    depends_on:
      - component: SettingsStorage
        interaction: 種類の区分の読み込みと保存、読み込めなかったことの知らせ
        style: sync
      - component: Localization
        interaction: 初期値の5種類の名前を、そのときの表示の言語で受け取る
        style: sync
    dependents:
      - component: WeeklyArrangement
        interaction: 曜日ごとに並べるための種類の一覧を読む
      - component: CalendarScreen
        interaction: 種類の数・上限の状態を読む、種類を初期値に戻す
      - component: TypeEditor
        interaction: 種類の追加・編集・削除と、保存前の確かめ
    external_dependencies: []
    entities:
      - name: GarbageType
        identifier: id
        attributes: [id, name, icon, color, weekdays, frequency, weeks, addedOrder]

  - name: WeeklyArrangement
    summary: 曜日ごとにゴミを並べ、週の印と収集日の表示文を作る、画面を持たない決まりの部品
    behaviour: >
      月曜から日曜の順に、その曜日に出る種類を追加した順で並べる。出る種類がない曜日は「なし」として扱う。
      第N週の種類には、選んだ週から週の印を作る（日本語 `[第2・4週]`、英語 `[2nd & 4th]`、3つ以上は `[1st, 3rd & 5th]`）。言い回しは Localization から受け取る。
      1つの種類の収集ルールを、曜日カレンダーと同じ書き方の1行（例：`[第2・4週] 金曜日`）にする。編集画面の確かめの表示（FR4.5）はこれを使い、画面・印刷・編集画面で書き方が食い違わないようにする。
      日付は扱わない（今日・明日の計算はしない）。画面・印刷・編集画面は、この部品の結果を表示するだけにする。
    responsibilities:
      - 曜日ごとの並び（FR5.1・FR5.3・FR3.3）
      - 週の印の文字（FR5.2・FR9.5）
      - 1つの種類の収集ルールの表示文（FR4.5）
    depends_on:
      - component: GarbageCatalog
        interaction: 種類と収集ルールの一覧を読む
        style: sync
      - component: Localization
        interaction: 曜日名・週の印・「なし」の言い回しを受け取る
        style: sync
    dependents:
      - component: CalendarScreen
        interaction: 画面の曜日カレンダーに表示する並び
      - component: PrintSheet
        interaction: 印刷する一覧表に表示する並び
      - component: TypeEditor
        interaction: 編集中の収集ルールを、曜日カレンダーと同じ書き方で見せる表示文
    external_dependencies: []
    entities: []

  - name: SettingsStorage
    summary: 設定をその端末のブラウザだけに、1つのまとまりとして保存・読み込みし、形式の版と壊れたデータを扱う
    behaviour: >
      保存する設定は1つのまとまり（SavedSettings）で、区分は4つ：種類、言語、タイトル、案内の状態。
      読み込みでは「形」だけを確かめる：読めるか、版の番号が分かるか、各区分の値の型が合うか。古い版は今の形式に読み替える。形が合わなければ全体を「読み込めなかった」とする。
      上限（20種類、1つの曜日に5種類、名前の長さなど）の確かめは持たない。各区分の持ち主（GarbageCatalog・PrintSheet・Localization）が自分の決まりで確かめ、合わなければこの部品に「読み込めなかった」と知らせる。知らせを受けたら全体を読み込めなかったものとして扱う（FR7.4「一部だけ不正な場合を含む」）。
      各部品は起動時に自分の区分の今の値をこの部品に渡す（書き込みはしない）。この部品は全区分の写しを持ち、どれかの区分の保存を頼まれたら、写しを更新して全体を今の版で書く。区分ごとの書き込みはしないので、区分どうしの食い違いが起きない。
      読み込めなかったときは「保護中」になり、保存された元の内容を上書きしない。保護中を抜けるのは、利用者が設定を変えて確定したとき（種類の保存、タイトルの確定、言語の切り替え、案内を閉じる）だけで、そのとき全区分を書く（FR7.4）。初めて開いたときの言語の決定など、利用者の操作でない書き込みはしない。
      ブラウザの保存領域が使えない（プライベートモードなど）、または書き込みに失敗したときは、そのことを状態として持ち、画面は止めない（FR7.3・NFR7）。
      保存先はブラウザの中だけで、外部へ送らない（FR7.5・NFR5、project.md の決まり）。
      新しい版の形式に変えるときは、1つ前の公開版でも読めるかを確かめる（team-practices の戻し方）。
    responsibilities:
      - 保存と読み込み（FR7.1・FR7.2）
      - 版の番号と古い形式の読み替え（FR7.4）
      - 形の確かめ、読み込めなかった状態と保護中の管理（FR7.4・NFR7）
      - 保存できない状態の検出（FR7.3）
    depends_on: []
    dependents:
      - component: GarbageCatalog
        interaction: 種類の区分の読み込みと保存、読み込めなかったことの知らせ
      - component: Localization
        interaction: 言語の区分の読み込みと保存
      - component: PrintSheet
        interaction: タイトルの区分の読み込みと保存
      - component: CalendarScreen
        interaction: 案内の状態の区分の読み込みと保存、保存できない・読み込めなかった状態の受け取り
    external_dependencies:
      - name: ブラウザの保存領域（localStorage）
        kind: other
        purpose: 設定をその端末のブラウザの中だけに保存する
    entities:
      - name: SavedSettings
        identifier: storageKey
        attributes: [storageKey, schemaVersion, garbageTypes, language, printTitle, notices]
        references:
          - entity: GarbageType
            owned_by: GarbageCatalog
            relationship: 保存する設定は、種類を0〜20個含む
          - entity: LanguageSetting
            owned_by: Localization
            relationship: 保存する設定は、利用者が選んだ言語を0か1つ含む（選んでいなければブラウザの言語で決める）
          - entity: PrintTitle
            owned_by: PrintSheet
            relationship: 保存する設定は、一覧表のタイトルを1つ含む
          - entity: NoticeState
            owned_by: CalendarScreen
            relationship: 保存する設定は、案内ごとの閉じたかどうかを含む

  - name: Localization
    summary: 日本語と英語の文言と、初期値の5種類の名前を持ち、言語の選択を受け持つ
    behaviour: >
      画面の文言、曜日名、週の印の言い回し、「なし」、案内・警告・エラーの文、サービス名（ゴミの日カレンダー／Garbage Day Calendar）、空のタイトルの見出し、初期値の5種類の名前（FR1.1）を、日本語と英語で持つ。
      利用者が言語を選んでいなければ、ブラウザの言語が日本語なら日本語、それ以外は英語にする（FR9.2）。これは保存しない。利用者が切り替えたときだけ保存を頼む（FR9.3）。
      読み込んだ言語の値が日本語・英語のどちらでもなければ、読み込めなかったことを SettingsStorage に知らせる。
      利用者が入力した種類の名前とタイトルは切り替えない（FR9.4・FR9.4a）。
    responsibilities:
      - 文言と言い回し（FR9.1・FR9.5・FR10）
      - 初期値の5種類の日本語名・英語名（FR1.1・FR8.2）
      - 言語の初期値と切り替え（FR9.2・FR9.3）
    depends_on:
      - component: SettingsStorage
        interaction: 言語の区分の読み込みと保存
        style: sync
    dependents:
      - component: GarbageCatalog
        interaction: 初期値の5種類の名前
      - component: WeeklyArrangement
        interaction: 曜日名・週の印・「なし」の言い回し
      - component: CalendarScreen
        interaction: 画面の文言、タブの名前、言語の切り替え
      - component: TypeEditor
        interaction: 編集画面の文言と理由の文
      - component: PrintSheet
        interaction: 空のタイトル・サービス名・曜日名
    external_dependencies:
      - name: ブラウザの言語の設定
        kind: other
        purpose: 利用者が言語を選んでいないときの言語を決める
    entities:
      - name: LanguageSetting
        identifier: language
        attributes: [language]

  - name: CalendarScreen
    summary: メイン画面。曜日カレンダー、各曜日の「＋」、案内・警告、最初の状態に戻す流れ
    behaviour: >
      WeeklyArrangement の並びを、スマートフォンでは縦に7行、パソコンでは横に7列で表示する。
      画面の見出しとブラウザのタブの名前に、表示の言語のサービス名を出す（FR10.1）。
      ゴミを押すとその種類の TypeEditor を開き、曜日の「＋」を押すとその曜日を選んだ状態で追加の TypeEditor を開く。
      種類が20、またはその曜日に5種類あるときは「＋」を押せない状態にし、理由を添える。
      初めて開いたときは「収集日は例です」の案内を出す。閉じたとき、または利用者がいずれかの収集日を保存したときに、閉じた状態を保存する（FR1.3）。保存できない・読み込めなかったときは警告のカードを出す。
      「最初の状態に戻す」の流れ全体を受け持つ：確認の小窓で確かめたら、GarbageCatalog に種類の初期化を、PrintSheet にタイトルを空に戻すことを頼み、案内を「まだ閉じていない」に戻して再び出す（FR8.1・FR8.2）。言語は戻さない。
      名前は文字として表示し、画面の仕組みとして解釈しない（NFR6）。
    responsibilities:
      - 曜日カレンダーの表示と、追加・編集の入口（FR5・FR3.1）
      - 見出しとタブの名前（FR10.1）
      - 案内・警告のカード（FR1.3・FR7.3・FR7.4）
      - 最初の状態に戻す流れ（FR8）
      - 言語の切り替えの表示（FR9.3）
    depends_on:
      - component: WeeklyArrangement
        interaction: 表示する曜日ごとの並びを受け取る
        style: sync
      - component: GarbageCatalog
        interaction: 種類の数・上限の状態を読む、種類を初期値に戻す
        style: sync
      - component: Localization
        interaction: 文言・サービス名と言語の切り替え
        style: sync
      - component: SettingsStorage
        interaction: 案内の状態の区分、保存できない・読み込めなかった状態
        style: sync
      - component: TypeEditor
        interaction: 種類の追加・編集の画面を開く
        style: sync
      - component: PrintSheet
        interaction: 印刷の欄を同じ画面に置く、最初の状態に戻すときにタイトルを空に戻す
        style: sync
    dependents: []
    external_dependencies: []
    entities:
      - name: NoticeState
        identifier: noticeId
        attributes: [noticeId, dismissed]

  - name: TypeEditor
    summary: 種類の追加・編集・削除の画面（スマートフォンは画面全体、パソコンは中央の小窓）
    behaviour: >
      名前・アイコン・色・収集ルールを入力し、選んだ内容を WeeklyArrangement の表示文で、曜日カレンダーと同じ書き方で見せる（FR4.5）。
      保存を押したら GarbageCatalog に確かめてもらい、問題があれば欄の下に理由を出して保存しない（名前が空、週が未選択、曜日が未選択、その曜日に5種類）。
      保存せずに閉じたら変更を残さない。変更があるときは確かめる。削除は確認の小窓で確かめる。
    responsibilities:
      - 種類の入力と確かめの表示（FR2・FR4.5）
      - 追加・削除の操作（FR3.1・FR3.2）
    depends_on:
      - component: GarbageCatalog
        interaction: 種類の追加・編集・削除と、保存前の確かめ
        style: sync
      - component: WeeklyArrangement
        interaction: 編集中の収集ルールの表示文を受け取る
        style: sync
      - component: Localization
        interaction: 編集画面の文言と理由の文
        style: sync
    dependents:
      - component: CalendarScreen
        interaction: 種類の追加・編集の画面を開く
    external_dependencies: []
    entities: []

  - name: PrintSheet
    summary: タイトルの入力と、A4 横・曜日を横に7列並べた一覧表の印刷
    behaviour: >
      WeeklyArrangement の並びを、A4 横・余白10mm・月〜日を横に7列で並べる。文字は縮めない（名前12pt、週の印10pt、下の行10pt）。
      1つの曜日に5種類まで（GarbageCatalog が守る）なので、上限でも1枚に収まる。
      タイトル（0〜30文字）を確定したときに保存を頼み、空なら Localization のサービス名を出す。下にサービス名とアドレスを入れる。
      読み込んだタイトルが文字でない、または30文字を超えるときは、読み込めなかったことを SettingsStorage に知らせる。
      最初の状態に戻すときは、頼まれてタイトルを空に戻す。
      種類の色も印刷する。白黒でもアイコンと名前で見分けられる。画面のボタンや設定は印刷に出さない。
      印刷はブラウザの印刷機能を開くだけで、外部には何も送らない。
    responsibilities:
      - 一覧表のレイアウトと印刷（FR6.1・FR6.2・FR6.4・FR6.5）
      - タイトルの入力・確かめ・保存（FR6.3・FR10.2）
    depends_on:
      - component: WeeklyArrangement
        interaction: 印刷する曜日ごとの並びを受け取る
        style: sync
      - component: Localization
        interaction: 空のタイトル・サービス名・曜日名
        style: sync
      - component: SettingsStorage
        interaction: タイトルの区分の読み込みと保存
        style: sync
    dependents:
      - component: CalendarScreen
        interaction: 印刷の欄を同じ画面に置く、最初の状態に戻すときにタイトルを空に戻す
    external_dependencies:
      - name: ブラウザの印刷機能
        kind: other
        purpose: 印刷画面を開き、紙に印刷するか PDF として保存する
    entities:
      - name: PrintTitle
        identifier: title
        attributes: [title]
```

## 部品のつながり

```mermaid
graph TD
  CalendarScreen -->|並びを受け取る| WeeklyArrangement
  CalendarScreen -->|上限の状態・種類を初期値に| GarbageCatalog
  CalendarScreen -->|文言・言語の切り替え| Localization
  CalendarScreen -->|案内の状態・保存の状態| SettingsStorage
  CalendarScreen -->|編集を開く| TypeEditor
  CalendarScreen -->|印刷の欄・タイトルを空に| PrintSheet
  TypeEditor -->|追加・編集・削除・確かめ| GarbageCatalog
  TypeEditor -->|収集日の表示文| WeeklyArrangement
  TypeEditor -->|文言| Localization
  PrintSheet -->|並びを受け取る| WeeklyArrangement
  PrintSheet -->|空のタイトル・サービス名| Localization
  PrintSheet -->|タイトルの保存| SettingsStorage
  WeeklyArrangement -->|種類を読む| GarbageCatalog
  WeeklyArrangement -->|言い回し| Localization
  GarbageCatalog -->|種類の保存| SettingsStorage
  GarbageCatalog -->|初期値の名前| Localization
  Localization -->|言語の保存| SettingsStorage
```

文字での説明：画面の部品（CalendarScreen・TypeEditor・PrintSheet）は、決まりの部品（WeeklyArrangement・GarbageCatalog・Localization）を使います。GarbageCatalog は初期値の名前を Localization から受け取ります。決まりの部品は SettingsStorage を使って保存します。呼び出しは「画面 → 決まり → 保存」の一方向で、輪はありません（SettingsStorage は誰も呼びません）。

## 部品のまとめ

| Component | Purpose | Depends On | Dependents | Entities Owned |
|---|---|---|---|---|
| GarbageCatalog | 種類と収集ルール、上限の確かめ、初期値 | SettingsStorage, Localization | WeeklyArrangement, CalendarScreen, TypeEditor | GarbageType |
| WeeklyArrangement | 曜日ごとの並び、週の印、収集日の表示文 | GarbageCatalog, Localization | CalendarScreen, PrintSheet, TypeEditor | — |
| SettingsStorage | ブラウザへの保存、版の読み替え、形の確かめ、保護中 | — | GarbageCatalog, Localization, PrintSheet, CalendarScreen | SavedSettings |
| Localization | 日本語・英語の文言、初期値の名前、言語の選択 | SettingsStorage | GarbageCatalog, WeeklyArrangement, CalendarScreen, TypeEditor, PrintSheet | LanguageSetting |
| CalendarScreen | メイン画面、追加・編集の入口、案内・警告、最初の状態に戻す流れ | WeeklyArrangement, GarbageCatalog, Localization, SettingsStorage, TypeEditor, PrintSheet | — | NoticeState |
| TypeEditor | 種類の追加・編集・削除の画面 | GarbageCatalog, WeeklyArrangement, Localization | CalendarScreen | — |
| PrintSheet | タイトルと A4 横の一覧表 | WeeklyArrangement, Localization, SettingsStorage | CalendarScreen | PrintTitle |

## データの持ち主

| Entity | Owning Component | Identifier | Attributes | References |
|---|---|---|---|---|
| GarbageType | GarbageCatalog | id | id, name, icon, color, weekdays, frequency, weeks, addedOrder | — |
| SavedSettings | SettingsStorage | storageKey | storageKey, schemaVersion, garbageTypes, language, printTitle, notices | GarbageType（GarbageCatalog）、LanguageSetting（Localization）、PrintTitle（PrintSheet）、NoticeState（CalendarScreen） |
| LanguageSetting | Localization | language | language | — |
| NoticeState | CalendarScreen | noticeId | noticeId, dismissed | — |
| PrintTitle | PrintSheet | title | title | — |

SavedSettings は、各部品のデータを保存のためにまとめた入れ物です。ブラウザの中に1つだけあり、保存場所の名前（storageKey）で見分けます。中身（区分）の持ち主と、その中身の決まりの確かめはそれぞれの部品で、SettingsStorage は形式（版の番号）・形の確かめ・読み書きだけを受け持ちます。`notices` は NoticeState（案内ごとの noticeId と dismissed）の並びで、今は「収集日は例です」の案内1つだけです。

## 外部の依存

| Component | Dependency | Kind | Purpose |
|---|---|---|---|
| SettingsStorage | ブラウザの保存領域（localStorage） | other | 設定をその端末のブラウザの中だけに保存する |
| Localization | ブラウザの言語の設定 | other | 利用者が言語を選んでいないときの言語を決める |
| PrintSheet | ブラウザの印刷機能 | other | 印刷画面を開き、紙または PDF にする |

## 要件と部品の対応

| 要件 | 受け持つ部品 |
|---|---|
| FR1 初期値 | GarbageCatalog（種類と例の収集日）、Localization（名前）、CalendarScreen（案内） |
| FR2 編集 | TypeEditor、GarbageCatalog |
| FR3 追加・削除 | CalendarScreen（＋）、TypeEditor、GarbageCatalog（上限・追加した順） |
| FR4 収集ルール | GarbageCatalog（確かめ、FR4.6）、TypeEditor・WeeklyArrangement（FR4.5 の表示） |
| FR5 曜日カレンダー | WeeklyArrangement、CalendarScreen |
| FR6 印刷・PDF | PrintSheet、WeeklyArrangement |
| FR7 保存 | SettingsStorage（各区分の持ち主が中身を確かめる） |
| FR8 最初の状態に戻す | CalendarScreen（流れ）、GarbageCatalog、PrintSheet |
| FR9 言語 | Localization、WeeklyArrangement（週の印） |
| FR10 サービス名 | Localization（名前）、CalendarScreen（見出し・タブの名前）、PrintSheet（空のタイトル） |
| NFR1 対応環境・NFR2 画面の幅 | CalendarScreen・TypeEditor・PrintSheet（表示の部品）。確かめは通しのテストで行う |
| NFR3 表示の速さ | 全部品。部品の分け方では決まらず、NFR の段階で道具と合わせて決める |
| NFR4 見やすさ | CalendarScreen・TypeEditor・PrintSheet（色と文字の明るさの差、色に頼らない表示）。用意する10色は GarbageCatalog が持つ |
| NFR5 プライバシー | SettingsStorage（ブラウザの中だけ）、PrintSheet（ブラウザの印刷だけ）。外部への送信を持つ部品はない |
| NFR6 安全性 | 名前・タイトルを表示する CalendarScreen・TypeEditor・PrintSheet。GarbageCatalog・PrintSheet が長さを確かめる |
| NFR7 信頼性 | SettingsStorage、GarbageCatalog・Localization・PrintSheet（読み込んだ区分の確かめ） |
| NFR8 費用 | 部品の対象外（公開の仕方で守る） |
| NFR9 テストのしやすさ | 決まりの部品4つ（GarbageCatalog・WeeklyArrangement・SettingsStorage・Localization）を行カバレッジ80%の対象にする |
| NFR10 公開後の確認 | 部品の対象外（公開の仕組みの段階で作る） |

## 分けた理由

| Component | なぜ別の部品にするか |
|---|---|
| GarbageCatalog | 種類と収集ルールは必ずセットで扱い（FR4.4）、上限の確かめ（20種類、1つの曜日に5種類）は種類全体を見る必要がある。1か所にまとめ、新しく入力したときと読み込んだときで同じ決まりを使う（Q1：A） |
| WeeklyArrangement | 「曜日ごとの並び」「週の印」「収集日の表示文」は、画面・印刷・編集画面で同じ決まり。画面を持たない部品にして、先にテストを書き、行カバレッジ80%の対象にする（Q2：A、Q5：A、NFR9） |
| SettingsStorage | 保存の失敗・壊れたデータ・古い形式は、種類の決まりとは変わる理由が違う（保存の形式を変えるとき）。公開版を戻したときの読み込みも、ここだけ確かめればよい（Q3：A） |
| Localization | 文言はすべての画面で使い、変わる理由（訳の直し）も画面とは別。週の印の英語の言い回しと初期値の名前もここにまとめる（Q4：A） |
| CalendarScreen | メイン画面の表示と入口、最初の状態に戻す流れ。スマートフォンとパソコンで並びが変わるが、決まりは持たない |
| TypeEditor | 入力と理由の表示という、メイン画面とは別の操作の流れを持つ |
| PrintSheet | 印刷だけの決まり（A4 横、文字を縮めない、ボタンを出さない）を画面から切り離す（Q5：A） |

採らなかった分け方（詳しくは `decisions.md` の ADR-001〜ADR-007）：
- 種類と収集ルールを別の部品にする（Q1：B）：上限の確かめが2つの部品にまたがるため採らない。
- 決まりを画面の部品の中に書く（Q2：B）：テストを画面ごとに書く必要があり、TDD とカバレッジの条件に合いにくいため採らない。
- 保存を種類の部品の中で行う（Q3：B）、文言を各画面に持たせる（Q4：B）、画面と印刷を1つの表示の部品にする（Q5：B）：変わる理由の違うものが混ざるため採らない。
- 区分ごとに別々の保存場所に書く：区分どうしの版が食い違うおそれがあるため採らない（ADR-006）。

## Assumptions & Open Questions

- [assumption] ブラウザの保存領域は localStorage を想定する。具体的な保存の仕組みは、技術を選ぶ段階で確定する。
- [assumption] 部品どうしの呼び出しはすべて同じ画面の中の同期の呼び出しとする（サーバーがないため、非同期の通信はない）。
- [assumption] 保存できない警告は、閉じても次に開いたときにまた出す（閉じた状態を保存しない）。
- [assumption] 保護中に利用者が設定を変えて確定したら、壊れた元の内容は今の全区分で置き換わる。元の内容を取り出す機能は作らない。
