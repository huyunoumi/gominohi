# 中身の動き（functional spec） — U2 種類のカスタマイズ（u2-type-customization）

参照：
- 作業単位 `inception/units-generation/unit-of-work.md`（U2）
- ストーリーと作業単位の対応 `inception/units-generation/unit-of-work-story-map.md`
- ストーリー `inception/user-stories/stories.md`：この作業単位が作るのは US2.1・US2.2・US2.3・US2.4・US2.5・US3.2 と、US4.1 のうち第N週のあらゆる組み合わせの週の印
- 要件 `inception/requirements-analysis/requirements.md`
- 部品の設計 `inception/domain-design/components.md`
- 約束 `inception/contract-design/contract-summary.md`（C1〜C3）
- 画面の詳しいデザイン `inception/refined-mockups/interaction-spec.md`・`mockups.md`（画面 B・確認の小窓）
- データの形 `entities.md`、決まり `rules.md`（この文書と同じ場所）
- 回答 `functional-design-questions.md`（Q1〜Q3 すべて A）

この文書は、流れ（手順）と状態の移り変わりの正本です。データの形は `entities.md`、判断の決まりは `rules.md` が正本で、下の図と表はそこから写したものです。

## 1. U2 で変わること

| 部品 | U1 の状態 | U2 で足すこと |
|---|---|---|
| TypeEditor | 曜日だけを選び直せる | 名前・アイコン・色・出す週・週の入力、追加、削除と確認、保存せずに閉じるときの確認（BR1・BR2.1・BR2.5・BR3・BR4.1） |
| CalendarScreen | ゴミを押して編集を開く | 各曜日の [＋]、押せないときの知らせ、0件の案内（BR2.3・BR2.4・BR4.3） |
| GarbageCatalog | 窓口と決まりはある（画面からは呼ばれない） | 用意したアイコン43個の確かめ、add・remove を画面から使う（BR1.2・BR2.2・BR4.2） |
| WeeklyArrangement | 初期値の週の印 | 31通りの週の印（日本語・英語）と、未選択のときの確認の文（BR5） |
| ConfirmDialog | なし | 削除・保存せずに閉じるの確認の小窓 |
| 素材 | 線画5つ | 線画13個（Tabler Icons、MIT）と絵文字30個（BR6.2） |

保存の形（C2）と窓口の形（C1）は変えません（BR6.4）。

## 2. 流れ

### 流れ A：種類を追加する（US2.4）

1. 利用者が、曜日カレンダーのある曜日の [＋] を押す。
2. 画面は `GarbageCatalog.canAddTo(weekday)` を確かめる。押せない状態の [＋] は押しても何も起きない（BR2.3・BR2.4）。
3. TypeEditor を `open(mode: add, weekday)` で開く。初期値は BR2.1 のとおり（名前は空、ごみ箱、赤、毎週、押した曜日）。名前の欄を指す。
4. 利用者が名前・アイコン・色・出す週・週・曜日を選ぶ。選ぶたびに確認の文を作り直す（BR5.2）。
5. 利用者が「保存」を押す。二度押しを捨てる印を立て、保存のボタンを押せない状態にする（BR2.5）。
6. `GarbageCatalog.validate(draft)`（editingId なし）で確かめる。追加なので、種類が20あれば TYPE_LIMIT もここで返る。
   - 失敗：`codes` の記号ごとに、BR1.7 の場所に文言を出す（TYPE_LIMIT は保存のボタンの上に「種類は20までです」）。入力はそのまま。印を下ろして保存のボタンを戻し、4 に戻る。
   - TYPE_LIMIT は、[＋] を押せない状態にしているのでふつうは起きない（例：開いたまま別の操作で種類が増えた場合に備える）。
7. `GarbageCatalog.add(draft)`：新しい id と addedOrder を作る（BR2.2）。add も同じ確かめをするが、6 を通っていれば失敗しない。
8. 全体を保存する（U1 の決まり「確定したら全体を自動で保存」）。
   - 成功：「保存しました」を出す。
   - 失敗：U1 の決まり「保存できなかったときの知らせ」のとおりに出す。画面の中には追加した種類を出す。
9. 編集画面を閉じ、押した [＋] を指す。選んだどの曜日でも、追加した種類は最後に並ぶ。

### 流れ B：種類を編集する（US2.1・US2.2・US2.3・US3.2）

1. 利用者が、曜日カレンダーのゴミを押す。
2. TypeEditor を `open(mode: edit, typeId)` で開き、その種類の今の値を下書きにする。開いたときの値を `original` として覚える。アイコンが `emoji-` で始まるときは、絵文字のタブを開く。
3. 利用者が値を変える。
   - 名前：改行は入らず、20文字で止まる。欄の右に「n/20」を出す（BR1.1）。
   - アイコン：「用意したアイコン」と「絵文字」のタブを切り替え、一覧から1つ選ぶ。選んだものに枠を付ける（BR1.2）。
   - 色：10色の丸から1つ選ぶ。選んだものに ✓ を付ける（BR1.3）。
   - 出す週：毎週か第N週のどちらか（BR1.4）。第N週のときだけ第1〜第5週のボタンを出す。
   - 曜日：月〜日のボタンで複数選べる。
4. 「保存」を押したあとは、流れ A の 5〜6 と同じ。ただし確かめは `validate(draft, editingId)` で、編集中の種類自身はその曜日の数に入れない（U1 の決まり「1つの曜日に5種類まで」）。
5. `GarbageCatalog.update(id, draft)` で反映し、全体を保存する。結果の知らせは流れ A の 8 と同じ。
6. 編集画面を閉じ、押したゴミを指す。変えた値は、その種類が出るすべての曜日と一覧表に出る（BR3.4）。

### 流れ C：保存せずに閉じる（US2.1〜US2.3 の AC の「保存せずに閉じる」）

1. 利用者が「キャンセル」「×」（パソコン）または「‹ 戻る」（スマートフォン）を押す。
2. 下書きと `original` を比べる（BR3.3）。
   - 変更なし：すぐ閉じる。
   - 変更あり：確認の小窓「変更を保存せずに閉じますか？」を出す。「やめる」を指す。
3. 「やめる」、または小窓の外側：小窓を閉じ、編集画面に戻る。入力はそのまま。
4. 「保存せずに閉じる」：下書きを捨て、編集画面を閉じる。曜日カレンダーは何も変わらない（BR3.2）。

### 流れ D：種類を削除する（US2.5）

1. 編集の画面（mode edit）で「この種類を削除」を押す。追加の画面には、このボタンはない。
2. 確認の小窓「「<名前>」を削除しますか？ 曜日カレンダーと一覧表から消えます。」を出す。名前は文字として差し込む（BR3.5・BR4.1）。「やめる」を指す。
3. 「やめる」、または小窓の外側：何も変えず、編集画面に戻る。
4. 「削除する」：ボタンを押せない状態にし（BR2.5）、`GarbageCatalog.remove(id)` を呼ぶ。
   - TYPE_NOT_FOUND のとき：記録に出し、編集画面を閉じる（何も変えない）。
5. 全体を保存する。結果の知らせは流れ A の 8 と同じ（「保存しました」）。
6. 編集画面を閉じる。種類が0になったら、全曜日「なし」とカレンダーの下の案内を出す（BR4.3）。消した種類を指していた場所の代わりに、その曜日の [＋] を指す。

### 流れ E：[＋] の状態を決める（FR3.4・FR4.6）

種類の一覧が変わるたびに、各曜日について次の順で決める。

1. 種類が20：すべての [＋] を押せない状態にし、カレンダーの下に「種類は20までです」を出す（BR2.3）。2 は行わない。
2. その曜日に5種類：その曜日の [＋] を押せない状態にし、「1つの曜日に出せるのは5種類までです」を添える（BR2.4）。
3. それ以外：押せる。読み上げは「金曜日にゴミを追加」。

## 3. 状態の移り変わり

### 編集画面（TypeEditor）

```mermaid
stateDiagram-v2
    [*] --> Closed
    Closed --> Editing: ゴミを押す（edit）
    Closed --> Editing: 曜日の＋を押す（add）
    Editing --> Editing: 値を変える
    Editing --> Saving: 保存を押す
    Saving --> Editing: 確かめが失敗（欄の下に理由）
    Saving --> Closed: 反映と保存が終わる
    Editing --> ConfirmClose: 変更ありで閉じる
    Editing --> Closed: 変更なしで閉じる
    ConfirmClose --> Editing: やめる
    ConfirmClose --> Closed: 保存せずに閉じる
    Editing --> ConfirmDelete: この種類を削除（edit のときだけ）
    ConfirmDelete --> Editing: やめる
    ConfirmDelete --> Deleting: 削除する
    Deleting --> Closed: 削除と保存が終わる
```

文字での説明：閉じた状態から、ゴミを押すか [＋] を押すと編集中になります。保存を押すと確かめ、失敗なら編集中に戻り、成功なら反映・保存して閉じます。変更があるまま閉じようとすると確認の小窓を出し、「やめる」で編集中に戻り、「保存せずに閉じる」で閉じます。編集のときだけ削除を選べ、確認の小窓で「削除する」を押すと消して保存し、閉じます。

保存中（Saving）と削除中（Deleting）は、保存・削除のボタンを押せない状態です（BR2.5）。保存の領域に書けなかったときも、画面の中の変更は残して閉じます（U1 の決まり「保存できなかったときの知らせ」）。

### 出す週の選択（ScheduleInput）

```mermaid
stateDiagram-v2
    [*] --> Weekly: add、または毎週の種類を編集
    [*] --> Nth: 第N週の種類を編集
    Weekly --> Nth: 第N週を選ぶ（前に選んだ週をまた出す）
    Nth --> Weekly: 毎週を選ぶ（選んだ週は下書きに残す）
```

文字での説明：出す週は「毎週」と「第N週」のどちらか一方です。第N週から毎週に切り替えても、選んだ週は下書きに残り、第N週に戻すとまた出ます。保存では、第N週のときだけ週を使います（BR1.4）。

## 4. 画面に出す文言（U2 で足すもの）

どれも日本語と英語の両方を持ちます（BR6.3）。英語は案で、作る段階で整えます。

| 場面 | 日本語 | 英語（案） |
|---|---|---|
| 追加の見出し | 種類を追加 | Add a type |
| 編集の見出し | 「<名前>」の編集 | Edit "<name>" |
| 欄の名前 | 名前／アイコン／色／収集日／出す週／曜日 | Name / Icon / Color / Collection days / Weeks / Days |
| アイコンのタブ | 用意したアイコン／絵文字 | Icons / Emoji |
| 出す週 | 毎週／第N週 | Every week / Nth week |
| 週のボタン | 第1週〜第5週 | 1st–5th |
| 名前が空 | 名前を入れてください | Enter a name. |
| 週が未選択 | 第N週の週を1つ以上選んでください | Choose at least one week. |
| 確認の文（未選択） | 確認：まだ選ばれていません | Not selected yet. |
| 削除のボタン | この種類を削除 | Delete this type |
| 削除の確認 | 「<名前>」を削除しますか？ 曜日カレンダーと一覧表から消えます。 | Delete "<name>"? It will be removed from the calendar and the printout. |
| 削除の実行 | 削除する | Delete |
| 閉じる確認 | 変更を保存せずに閉じますか？ | Close without saving your changes? |
| 閉じる実行 | 保存せずに閉じる | Close without saving |
| やめる | やめる | Cancel |
| 20種類 | 種類は20までです | You can have up to 20 types. |
| 曜日に5種類 | 1つの曜日に出せるのは5種類までです | Up to 5 types per day. |
| 0件の案内 | ゴミがありません。各曜日の ＋ から追加できます | No garbage types yet. Add one with + on any day. |
| [＋] の読み上げ | <曜日>にゴミを追加 | Add garbage on <weekday> |

曜日の欄の「曜日を1つ以上選んでください」と、「<曜日>はすでに5種類あります」は U1 で用意済みです。

## 5. データの形の図（`entities.md` から写したもの）

```mermaid
erDiagram
    GarbageType ||--|| CollectionRule : has
    GarbageType }o--|| PreparedIcon : "icon (線画)"
    GarbageType }o--|| EmojiChoice : "icon (絵文字)"
    EditorDraft |o--o| GarbageType : edits
    GarbageType {
        string id
        string name
        string icon
        string color
        int addedOrder
    }
    CollectionRule {
        list weekdays
        string frequency
        list weeks
    }
    PreparedIcon {
        string code
        int order
    }
    EmojiChoice {
        string code
        string char
        int order
    }
    EditorDraft {
        string mode
        string name
        string icon
        string color
        string frequency
        list weekdays
        list weeks
    }
```

文字での説明：種類（GarbageType）は収集ルールを1つ持ち、アイコンには用意した線画か絵文字のどちらか1つの記号を入れます。編集画面の下書き（EditorDraft）は、編集のときは1つの種類を指し、追加のときはどれも指しません。

## 6. 決まりのまとめ（`rules.md` から写したもの）

| グループ | 決まり |
|---|---|
| 入力の確かめ（BR1） | 名前1〜20文字・改行なし、アイコン43個・色10色から、毎週と第N週はどちらか一方、週と曜日は1つ以上、同じ名前でもよい、不正はすべての欄に同時に出す |
| 追加（BR2） | 決まった初期値、最後に並ぶ、20種類で追加できない、5種類の曜日の [＋] は押せない、二度押しで二重にしない |
| 編集と確定（BR3） | すべての項目を変えられる、保存で確定、変更があれば閉じる前に確かめる、どの表示にも同じように出る、名前は文字として |
| 削除（BR4） | 名前を出して確かめる、消して保存する、0件のときは「なし」と案内 |
| 週の印と表示文（BR5） | 31通りの週の印（日本語・英語）、確認の文 |
| そのほか（BR6） | 2つのタブではあとの保存が残る、素材の許諾と出どころ、文言は日本語・英語、U1 の保存データを読める |

## 7. テストで重く見る境界（team.md の重点）

- 週の印：第1週だけ・第5週だけ・第1〜第5週すべて・飛び飛び（第1・3・5週）を、日本語と英語の両方で確かめる。31通りすべてを表で確かめる。
- 名前：0文字・空白だけ・全角空白だけ・1文字・20文字・21文字目・絵文字（家族の絵文字のような組み合わせの絵文字も1文字）・改行の貼り付け・前後の空白。
- 追加：種類が19→20になる追加、20のときの [＋]、ある曜日が4→5になる追加、5の曜日の [＋]、種類0からの追加（addedOrder が0）。
- 削除：最後の1つを消して0になる、消したあとに追加した種類の順、やめる。
- 編集：変えて元に戻したときは確認を出さない、毎週↔第N週の切り替えで週が残る。
- 保存の形：U1 の5つのアイコンで保存したデータを読み込める、絵文字の記号を保存して読み込める、知らないアイコンの記号は CONTENT_INVALID。

## Assumptions & Open Questions

- [assumption] 流れ A の 7 の TYPE_LIMIT は、画面の [＋] を押せない状態にしているので、ふつうは起きない。2つのタブを使ったときなどに備えて決めておく。
- [assumption] 削除のあと、指す場所はその曜日の [＋] とする（消した種類はもうないため）。複数の曜日に出ていた種類は、編集を開いたときに押した曜日の [＋] を指す。
- [assumption] 用意したアイコンには、選ぶときに見える名前（例：「ごみ箱」）を付け、マウスを重ねたときに出す。曜日カレンダーではアイコンは飾りとして扱い、読み上げない（interaction-spec のとおり）。
