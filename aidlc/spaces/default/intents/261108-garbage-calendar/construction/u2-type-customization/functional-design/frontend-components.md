# 画面の部品（frontend components） — U2 種類のカスタマイズ（u2-type-customization）

参照：
- 画面の詳しいデザイン `inception/refined-mockups/interaction-spec.md`・`mockups.md`（画面 B・確認の小窓）
- U1 の画面の部品 `construction/u1-walking-skeleton/functional-design/frontend-components.md`
- 中身の動き `functional-spec.md`、決まり `rules.md`、データの形 `entities.md`（この文書と同じ場所）

U1 で作った部品の構成はそのままにし、中身を足します。新しく作る部品は、IconPicker・ColorPicker・NameInput・ConfirmDialog の4つです。

## 1. 部品の構成

```mermaid
flowchart TD
    App --> CalendarScreen
    CalendarScreen --> WeekdayCalendar
    WeekdayCalendar --> TypeBadge
    WeekdayCalendar --> AddButton["[＋] AddButton（U2 で足す）"]
    CalendarScreen --> LimitNotice["上限と0件の知らせ（U2 で足す）"]
    CalendarScreen --> TypeEditor
    TypeEditor --> NameInput["NameInput（U2 で足す）"]
    TypeEditor --> IconPicker["IconPicker（U2 で足す）"]
    TypeEditor --> ColorPicker["ColorPicker（U2 で足す）"]
    TypeEditor --> ScheduleInput
    TypeEditor --> ConfirmDialog["ConfirmDialog（U2 で足す）"]
    CalendarScreen --> PrintPanel
    PrintPanel --> PrintSheet
    CalendarScreen --> SavedToast
```

文字での説明：CalendarScreen の下に曜日カレンダー・上限の知らせ・編集画面・印刷・保存の知らせがあります。曜日カレンダーは種類のバッジと各曜日の [＋] を並べます。編集画面は、名前・アイコン・色・収集日の入力と確認の小窓を持ちます。

## 2. 部品ごとの中身

### CalendarScreen（足すこと）

| 項目 | 中身 |
|---|---|
| 持つ状態 | 編集画面を開いているか（mode・weekday・typeId）、閉じたあとに指す場所 |
| 足す操作 | `onAdd(weekday)`：`canAddTo` が成功なら TypeEditor を add で開く。`onDelete(id)`：`remove` と保存。`onSave(draft)`：add か update と保存 |
| 足す表示 | 0件の案内、20種類の知らせ（BR2.3・BR4.3） |

### WeekdayCalendar と AddButton（足すこと）

| 項目 | 中身 |
|---|---|
| 受け取るもの | 曜日の並び（WeekdayColumn[7]）、曜日ごとに押せるか（可・20種類・その曜日に5種類） |
| AddButton | 各曜日に1つ。縦横 44px 以上。ゴミのボタンとは別のボタン（入れ子にしない）。押せないときは押せない状態にし、理由を見える文字で添える（BR2.4） |
| 読み上げ | 「金曜日にゴミを追加」。押せないときは理由も読む |
| data-testid | `add-<weekday>`（例：`add-fri`）、`limit-notice`、`empty-notice` |

### TypeEditor（足すこと）

| 項目 | 中身 |
|---|---|
| 受け取るもの | mode（add・edit）、weekday（add）、種類（edit）、onSave、onDelete、onClose |
| 持つ状態 | EditorDraft（entities.md）、保存中・削除中、開いている確認の小窓 |
| 見出し | add は「種類を追加」、edit は「「<名前>」の編集」（名前は文字として） |
| 並び | 名前 → アイコン → 色 → 収集日（出す週・週・曜日・確認の文）→ 理由 →（edit のときだけ）この種類を削除 |
| スマートフォン | 画面全体を覆う。上に「‹ 戻る」と「保存」を固定し、中は縦にスクロール |
| パソコン | 幅 560px の小窓。下に「この種類を削除」「キャンセル」「保存」、右上に × |
| 外側を押したとき | 閉じない（入力の途中で消えないように） |
| 開いたとき | 名前の欄を指す。読み上げは見出し（例：「燃えないゴミの編集」） |
| 閉じたとき | 押したゴミか [＋] を指す。削除のあとはその曜日の [＋] |
| data-testid | `type-editor`、`editor-save`、`editor-cancel`、`editor-delete` |

### NameInput（新しく作る）

| 項目 | 中身 |
|---|---|
| 受け取るもの | 値、変わったときの知らせ、理由（あれば） |
| 決まり | 1行の入力欄。改行は取り除く。見た目の文字（書記素）で20文字を超える入力は入れない（貼り付けも20文字で切る）。maxlength は使わない。変換中は切り詰めず、確定したときに切る。右に「n/20」 |
| 理由の表示 | 欄の下に赤字とアイコンで出し、読み上げの道具に伝える |
| data-testid | `name-input`、`name-count`、`name-error` |

### IconPicker（新しく作る）

| 項目 | 中身 |
|---|---|
| 受け取るもの | 選んでいる記号、選んだときの知らせ |
| 表示 | 「用意したアイコン」「絵文字」の2つのタブ。線画13個・絵文字30個を entities.md の順に並べる。選んだものに枠 |
| 開いたときのタブ | 選んでいる記号が `emoji-` で始まるなら絵文字、それ以外は用意したアイコン |
| 読み上げ | 各ボタンに絵柄の名前（例：「ごみ箱」「絵文字 🔥」）と、選んでいるかどうか |
| 大きさ | ボタンは縦横 44px 以上。320px の幅では折り返す |
| data-testid | `icon-tab-prepared`、`icon-tab-emoji`、`icon-<code>`（例：`icon-trash`、`icon-emoji-fire`） |

### ColorPicker（新しく作る）

| 項目 | 中身 |
|---|---|
| 受け取るもの | 選んでいる色、選んだときの知らせ |
| 表示 | 10色の丸。選んだものに ✓（色だけで選んだことを示さない） |
| 読み上げ | 色の名前（例：「赤」）と、選んでいるかどうか |
| 入力欄 | 自由な色の入力欄は作らない（BR1.3） |
| data-testid | `color-<code>`（例：`color-red`） |

### ScheduleInput（足すこと）

| 項目 | 中身 |
|---|---|
| 足す表示 | 「毎週／第N週」の2択のラジオ。第N週のときだけ第1〜第5週のボタン（複数選べる） |
| 週の扱い | 毎週に切り替えても、選んだ週を覚えておき、第N週に戻すとまた出す（BR1.4） |
| 確認の文 | 選ぶたびに作り直し、変わるたびに読み上げる。未選択なら「確認：まだ選ばれていません」（BR5.2） |
| 理由 | 週の欄の下に「第N週の週を1つ以上選んでください」、曜日の欄の下に U1 の文言 |
| data-testid | `frequency-every`、`frequency-nth`、`week-<n>`（例：`week-2`）、`week-error` |

### ConfirmDialog（新しく作る）

| 項目 | 中身 |
|---|---|
| 受け取るもの | 文（種類の名前を含むときは文字として）、実行ボタンの文字、赤にするか、実行・やめるの知らせ |
| 使う場面 | 削除（赤い「削除する」）、保存せずに閉じる（「保存せずに閉じる」）。U3 の「最初の状態に戻す」でも使う |
| 役割 | alertdialog。開いたら文を読み、「やめる」を指す。閉じたら開く前の場所を指す |
| 外側を押したとき | 「やめる」と同じ |
| スマートフォン | 画面の下寄り、ボタンは横いっぱい |
| パソコン | 中央の幅 400px の小窓 |
| data-testid | `confirm-dialog`、`confirm-ok`、`confirm-cancel` |

### TypeBadge（足すこと）

| 項目 | 中身 |
|---|---|
| 足す表示 | 絵文字の記号なら、色の丸の上に絵文字を出す。線画13個を出せるようにする |
| 読み上げ | アイコンも絵文字も飾りとして扱い、読み上げない。名前（と週）を読む |

## 3. 入力の確かめと画面の関係

| 記号 | 出す場所 | 文言 |
|---|---|---|
| NAME_EMPTY | 名前の欄の下 | 名前を入れてください |
| NAME_TOO_LONG | 名前の欄の下（入力で止まるので、ふつうは出ない） | U1 で用意済みの error.NAME_TOO_LONG |
| ICON_UNKNOWN・COLOR_UNKNOWN | 保存のボタンの上（一覧から選ぶので、ふつうは出ない） | 汎用の文言 |
| WEEK_NONE | 週の欄の下 | 第N週の週を1つ以上選んでください |
| WEEKDAY_NONE | 曜日の欄の下 | 曜日を1つ以上選んでください |
| WEEKDAY_FULL | 曜日の欄の下 | <曜日>はすでに5種類あります |
| TYPE_LIMIT | 保存のボタンの上 | 種類は20までです |

## 4. キーボードと読み上げ

| 場所 | 決まり |
|---|---|
| 編集画面・確認の小窓 | 役割は dialog（確認の小窓は alertdialog）、aria-modal="true"。開いている間、Tab キーでの移動を小窓の中に閉じ込める（最後の要素から Tab で最初へ、最初から Shift+Tab で最後へ）。後ろの画面は inert にする |
| Escape キー | 確認の小窓では「やめる」と同じ。編集画面では「キャンセル」と同じ（変更があれば BR3.3 の確認を出す）。確認の小窓が開いているときは、小窓だけを閉じる |
| アイコンのタブ | role="tablist"・"tab"・"tabpanel"。左右の矢印キーでタブを移り、選んだタブだけを Tab キーで止まる場所にする（aria-selected） |
| アイコン・色の一覧 | role="radiogroup" と "radio"（aria-checked）。矢印キーで選ぶものを移す。グループには欄の名前を付ける |
| 出す週（毎週・第N週） | ふつうのラジオボタン（input type="radio"）を2つ、fieldset と legend でまとめる |
| 週のボタン・曜日のボタン | 複数選べるので、ボタンに aria-pressed（または input type="checkbox"）で選んでいるかを伝える。fieldset と legend でまとめる |
| 理由の表示 | 不正のある欄に aria-invalid="true" と、理由の文の id を指す aria-describedby を付ける。保存を押して不正があったときは、並びで最初の不正な欄を指す |
| 確認の文 | aria-live="polite" で、変わるたびに読み上げる |

## Assumptions & Open Questions

- [assumption] 20文字を超える貼り付けは、先頭の20文字だけを入れる。日本語の変換中は切り詰めず、確定した時点で切る（rules.md の BR1.1）。
- [assumption] 用意したアイコンの絵柄の名前（例：「ごみ箱」）は、日本語と英語の文言として持つ（BR6.3）。
