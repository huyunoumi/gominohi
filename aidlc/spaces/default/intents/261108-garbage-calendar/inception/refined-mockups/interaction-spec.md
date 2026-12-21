# 部品ごとの動き — ゴミの日カレンダー

参照：`inception/refined-mockups/mockups.md`、`inception/refined-mockups/design-system-mapping.md`、`inception/user-stories/stories.md`、`inception/requirements-analysis/requirements.md`

書き方は `.claude/knowledge/aidlc-design-agent/component-spec-template.md` に合わせています。ただし、このサービスには次の前提があるため、テンプレートの一部を変えています。
- キーボードだけでの操作は求めません（NFR4、本人の指示）。そのため、各部品の「見やすさ」の表にある「キーボード操作」は「操作」とし、マウスとタップでの操作を書きます。
- 通信がないため、「読み込み中」の状態はありません（NFR5）。

画面の幅：スマートフォンは 768px 未満、パソコンは 768px 以上（mockups.md）。

---

## 言語の切り替え

| Field | Value |
|---|---|
| Component | LanguageSwitch |
| Description | 画面と一覧表の言語を日本語・英語で切り替える |
| Category | input |

### States

| State | Description | Trigger |
|---|---|---|
| default | 今の言語名を出す（「日本語 ▾」/「English ▾」） | 画面を開いたとき |
| hover | 背景を少し濃くする | マウスを重ねる |
| open | 「日本語」「English」の2つの選択肢を出す | 押す |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| language | 'ja' \| 'en' | yes | 初めて開いたときはブラウザの言語が日本語なら 'ja'、それ以外は 'en'（FR9.2） | 今の言語 |
| onChange | (language) => void | yes | — | 選んだら、画面を切り替えて保存する（FR9.3） |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| スマートフォン | 見出しの右。言語名だけを出す |
| パソコン | 見出しの右 |

### Accessibility

| Requirement | Implementation |
|---|---|
| 役割 | 選択肢の一覧（select 相当） |
| 操作 | 押して開き、選ぶ |
| Label | 「表示の言語」/「Language」 |
| Contrast ratio | 文字 12:1 以上 |
| Screen reader | 「表示の言語、日本語」と読み上げる |
| Focus management | 標準のまま |

切り替えても、種類の名前とタイトルは変えません（FR9.4・FR9.4a）。週の印、ボタン、見出し、案内文、印刷の空のタイトルは切り替えます。

---

## お知らせのカード

| Field | Value |
|---|---|
| Component | NoticeCard |
| Description | 「収集日は例です」の案内と、保存できない・読み込めなかったときの警告 |
| Category | feedback |

### States

| State | Description | Trigger |
|---|---|---|
| info | 淡い黄色。「収集日は例です。お住まいの地域に合わせて直してください。」 | 保存された設定がない状態で開いたとき、または最初の状態に戻したとき（FR1.3・FR8.2） |
| warning-storage | 淡い橙。保存できないことを知らせる | ブラウザに保存できないとき（FR7.3） |
| warning-load | 淡い橙。読み込めなかったことを知らせる | 保存内容が壊れていた、一部が不正だったとき（FR7.4） |
| dismissed | 出さない | × を押す。info は、いずれかの収集日を保存したときにも消える（AC1.2.3） |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| kind | 'info' \| 'warning-storage' \| 'warning-load' | yes | — | 種類 |
| onDismiss | () => void | yes | — | × を押したとき。info は「閉じた」ことを保存する（FR7.1） |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| スマートフォン | 見出しの下、全幅 |
| パソコン | 見出しの下、中身の幅 |

### Accessibility

| Requirement | Implementation |
|---|---|
| 役割 | info は status、warning は alert |
| 操作 | × ボタンで閉じる |
| Label | × ボタンに「お知らせを閉じる」 |
| Contrast ratio | 10:1 以上（design-system-mapping） |
| Screen reader | 出たときに本文を読み上げる |
| Focus management | 動かさない |

警告のカードは、複数の条件が重なったら縦に並べます。warning-storage は、閉じても次に開いたとき（保存できない状態が続いていれば）また出します。

---

## 曜日カレンダー

| Field | Value |
|---|---|
| Component | WeekdayCalendar |
| Description | 月〜日の曜日ごとに出すゴミを並べる。日付は出さない（FR5.1）。ゴミを押すと編集、各曜日の [＋] で追加する（種類の一覧は置かない：本人の指示） |
| Category | input |

### States

| State | Description | Trigger |
|---|---|---|
| default | 7つの曜日に、その曜日のゴミを追加した順で並べ、各曜日に [＋] を置く。並べ替えはしない（本人の指示） | いつも |
| hover | ゴミ・[＋] の背景を少し濃くする | マウスを重ねる |
| pressed | 背景をもう少し濃くする | 押している間 |
| empty-day | その曜日に出すゴミがなければ「なし」（英語では「None」） | 種類がないとき（FR5.3） |
| all-empty | 全曜日「なし」と [＋]。下に「ゴミがありません。各曜日の ＋ から追加できます」 | 種類が0のとき（FR3.5） |
| full | すべての [＋] を押せない状態にし、「種類は20までです」 | 種類が20（FR3.4） |
| day-full | その曜日の [＋] を押せない状態にし、「1つの曜日に出せるのは5種類までです」 | その曜日に5種類（FR4.6） |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| types | 種類の配列（追加した順） | yes | — | 種類・アイコン・色・収集ルール |
| language | 'ja' \| 'en' | yes | — | 曜日名と週の印の言語 |
| onOpen | (id) => void | yes | — | ゴミを押したら、その種類の編集を開く（どの曜日で押しても同じ種類） |
| onAdd | (weekday) => void | yes | — | [＋] を押したら、その曜日を選んだ状態で追加の編集を開く（FR3.1） |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| スマートフォン | 縦に7行。左に曜日、右にゴミを縦に積み、行の右端に [＋]（縦横 44px） |
| パソコン | 横に7列。上に曜日、下にゴミを縦に積み、列の一番下に [＋]。列の幅は同じ |

### Accessibility

| Requirement | Implementation |
|---|---|
| 役割 | 表（曜日が見出し）。各ゴミと [＋] はそれぞれ別のボタン（ボタンを入れ子にしない） |
| 操作 | マウスのクリック・タップ |
| Label | 見出し「曜日カレンダー」（h2） |
| Contrast ratio | 文字 12:1 以上、種類の色の丸の上の白 4.5:1 以上 |
| Screen reader | 「金曜日、第2・第4週、燃えないゴミ、編集する」のように、曜日・週・名前の順で読む。[＋] は「金曜日にゴミを追加」と読む |
| Focus management | 編集を閉じたら、押したゴミか [＋] に戻る |

表示の規則（FR5.2）：
- 毎週の種類は、色の丸とアイコンと名前を出す。
- 第N週の種類は、その前に週の印を出す。週の印は「第」＋選んだ週を「・」でつないだもの＋「週」（例：`[第2・4週]`）。英語では `[2nd & 4th]`、3つ以上は `[1st, 3rd & 5th]`。
- 同じ曜日に、同じ種類が毎週と第N週の両方で出ることはない（FR4.2）。

---

## 種類のバッジ

| Field | Value |
|---|---|
| Component | TypeBadge |
| Description | 色の丸＋アイコン＋名前（＋週の印）。曜日カレンダー・印刷で共通に使う |
| Category | display |

### States

| State | Description | Trigger |
|---|---|---|
| default | 色の丸の上に白でアイコン、その右に名前 | いつも |
| emoji | 絵文字を選んだ種類は、色の丸の上に絵文字を出す | 絵文字を選んだとき |
| print | 印刷用の大きさ（丸 6mm を名前の左に置く、名前 12pt、列の幅で折り返す）、色も印刷する | 印刷のとき |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| name | string | yes | — | 種類の名前。文字として出す（HTML として解釈しない：FR2.5・NFR6） |
| icon | 用意したアイコンの ID \| 絵文字 | yes | — | アイコン |
| color | 用意した色の ID | yes | — | 10色のどれか |
| weeks | 第N週の配列 \| なし（毎週） | no | なし | 週の印 |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| スマートフォン | 名前は折り返す |
| パソコン | 同上 |

### Accessibility

| Requirement | Implementation |
|---|---|
| 役割 | 文字 |
| 操作 | なし |
| Label | アイコンは飾りとして扱い、読み上げない。名前を読み上げる |
| Contrast ratio | 色の丸の上の白 4.5:1 以上（design-system-mapping） |
| Screen reader | 名前（と週）を読む。色は読まない |
| Focus management | なし |

---

## 種類の編集

| Field | Value |
|---|---|
| Component | TypeEditor |
| Description | 名前・アイコン・色・収集日を編集する。スマートフォンは画面全体、パソコンは中央の小窓 |
| Category | input |

### States

| State | Description | Trigger |
|---|---|---|
| editing | 選んだ種類の今の値で開く | 曜日カレンダーのゴミを押す |
| adding | 名前は空、アイコンはごみ箱、色は赤、毎週、曜日は [＋] を押した曜日だけ選んだ状態で開く。ほかの曜日も一緒に選べる。見出しは「種類を追加」、削除ボタンは出さない | 曜日の [＋]（FR3.1） |
| dirty | 変更あり | 何かを変えた |
| error | 保存を押したとき、問題のある欄の下に理由を出す | 名前が空（FR2.1）／第N週で週が未選択（FR4.3）／曜日が未選択（FR4.4）／選んだ曜日にすでに5種類（FR4.6。編集中の種類自身は数えない） |
| closed | 閉じる | 保存できた、または閉じた |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| type | 種類 \| なし（追加） | no | なし | 編集する種類 |
| onSave | (種類) => void | yes | — | 確かめてから保存し、閉じて「保存しました」を出す |
| onDelete | (id) => void | no | — | 確認の小窓を出してから削除する（FR3.2） |
| onClose | () => void | yes | — | dirty なら「変更を保存せずに閉じますか？」を確かめる。そうでなければすぐ閉じる（FR2.4） |

### 入力の決まり

- 名前は次のように扱う（FR2.1）。
  - 前後の空白（全角空白を含む）を除いてから、1〜20文字かを確かめる。
  - 見た目の1文字を1と数え、絵文字1つも1文字とする。
  - 20文字を超える入力と、改行は入らない。
  - 欄の右に「5/20」を出す。
- アイコンは「用意したアイコン」と「絵文字」をタブで切り替えて、一覧から1つ選ぶ（FR2.2）。選んだものに枠をつける。
- 色は10色の丸から1つ選ぶ。選んだものに ✓ をつける（FR2.3）。
- 収集日は「収集日の選択」の部品で選ぶ。

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| スマートフォン | 画面全体を覆う。上部に「‹ 戻る」と「保存」を固定し、中身は縦にスクロール |
| パソコン | 幅 560px の小窓を中央に重ねる。後ろは薄暗くして押せない。下に「キャンセル」「保存」 |

### Accessibility

| Requirement | Implementation |
|---|---|
| 役割 | dialog（見出しを名前として持つ） |
| 操作 | マウス・タップ。小窓の外側を押しても閉じない（入力の途中で消えないように） |
| Label | 各欄に見える見出し（h3）をつける |
| Contrast ratio | 文字 12:1 以上、エラー 5.3:1 以上 |
| Screen reader | 開いたら「燃えないゴミの編集」と読む。エラーは出たときに読む |
| Focus management | 開いたら名前の欄を指す。閉じたら元の行を指す |

---

## 収集日の選択

| Field | Value |
|---|---|
| Component | ScheduleInput |
| Description | 「毎週／第N週」と曜日を選び、選んだ内容を曜日カレンダーと同じ書き方で出す |
| Category | input |

### States

| State | Description | Trigger |
|---|---|---|
| weekly | 「毎週」を選んでいる。週の選択は出さない | 「毎週」を押す |
| nth | 「第N週」を選んでいる。第1〜第5週のボタンを出す（複数選べる） | 「第N週」を押す |
| summary | 選んだ内容を「確認：[第2・4週] 金曜日」「確認：毎週 月・木曜日」のように出す（FR4.5） | 何かを選ぶたび |
| error-weeks | 「第N週の週を1つ以上選んでください」 | 第N週で週が未選択のまま保存（FR4.3、AC3.2.2） |
| error-days | 「曜日を1つ以上選んでください」 | 曜日が未選択のまま保存（FR4.4、AC3.1.4・AC3.2.5） |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| mode | 'weekly' \| 'nth' | yes | 'weekly' | どちらか一方（FR4.2） |
| weeks | 1〜5 の配列 | no | なし | 第N週のとき |
| days | 月〜日の配列 | yes | なし | 複数選べる |

「毎週」に切り替えたときは、週の選択は残しておき、保存のときは使いません。「第N週」に戻せば、前の選択がまた出ます。

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| スマートフォン | 曜日のボタンは縦横 44px 以上。幅が足りないとき（320px など）は、月〜木と金〜日の2行に分ける。週の5つは1行に並べる（44px × 5 は 320px に収まる） |
| パソコン | 同上 |

### Accessibility

| Requirement | Implementation |
|---|---|
| 役割 | 「毎週／第N週」は2択のラジオ、週と曜日は押すと切り替わるボタン |
| 操作 | マウス・タップ |
| Label | 各ボタンに「金曜日」「第2週」など。選んでいるかどうかも読む |
| Contrast ratio | 選んだボタンは緑の背景に白文字（5.13:1） |
| Screen reader | 確認の文を、変わるたびに読み上げる |
| Focus management | 標準のまま |

---

## 確認の小窓

| Field | Value |
|---|---|
| Component | ConfirmDialog |
| Description | 削除・最初の状態に戻す・保存せずに閉じるの確認 |
| Category | feedback |

### States

| State | Description | Trigger |
|---|---|---|
| open | 文と「やめる」「（実行）」の2つのボタン | 確認が必要な操作 |
| closed | 閉じる | どちらかを押す |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| message | string | yes | — | 種類の名前を含むときは、文字として出す（NFR6） |
| confirmLabel | string | yes | — | 「削除する」「戻す」「保存せずに閉じる」 |
| danger | boolean | no | false | true なら実行ボタンを赤にする |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| スマートフォン | 画面の下寄りに出す。ボタンは横いっぱい |
| パソコン | 中央の小窓（幅 400px） |

### Accessibility

| Requirement | Implementation |
|---|---|
| 役割 | alertdialog |
| 操作 | マウス・タップ。外側を押すと「やめる」と同じ |
| Label | 文が名前になる |
| Contrast ratio | 文字 12:1 以上、赤いボタンの白文字 5.62:1 |
| Screen reader | 開いたら文を読む |
| Focus management | 開いたら「やめる」を指す。閉じたら開く前の場所を指す |

---

## 印刷

| Field | Value |
|---|---|
| Component | PrintPanel / PrintSheet |
| Description | タイトルの入力と印刷ボタン（画面）、印刷される一覧表（紙） |
| Category | input / display |

### States

| State | Description | Trigger |
|---|---|---|
| default | タイトル欄（例の文字を薄く出す）と印刷ボタン | いつも |
| printing | ブラウザの印刷画面を開く。紙には PrintSheet だけを出す | 印刷ボタン（FR6.1） |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| title | string（0〜30文字） | no | 空 | 空なら「ゴミの日カレンダー」/「Garbage Day Calendar」を出す（FR6.3・FR10.2）。入力が止まったら保存する |
| siteUrl | string | yes | 公開時のアドレス | 紙の下の行に出す（Q6） |

### 印刷の決まり

- 用紙は A4 横を指定し、余白は 10mm にする（AC5.1.2）。
- 文字の大きさは design-system-mapping のとおり。
  - 曜日はカレンダーのように横に7列並べる（本人の指示）。1つの列に種類を縦に積む。
  - 文字はいつも同じ大きさで縮めない（名前 12pt、週の印・下の行 10pt）。1つの曜日は5種類までなので、上限でも1枚に収まる（FR4.6・FR6.2）。
  - 上限（名前20文字・1つの曜日に5種類・第N週つき）でも1枚に収まることを、作るときにテストで確かめる（AC5.1.3）。
- 種類の色は、印刷の設定にかかわらず色が出る指定にする（Q5：A）。
- iPhone の Safari では印刷ボタンから印刷画面が開かないことがある。その場合は、共有メニューの「プリント」から印刷する（NFR1、AC5.4.1）。
  - 印刷ボタンの下に、スマートフォンのときだけ小さく案内を出す。

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| スマートフォン | 曜日カレンダーの下。ボタンは全幅 |
| パソコン | 曜日カレンダーの下に横長に置く |

### Accessibility

| Requirement | Implementation |
|---|---|
| 役割 | 入力欄とボタン |
| 操作 | マウス・タップ |
| Label | 「タイトル（任意・30文字まで）」 |
| Contrast ratio | 主ボタン 5.13:1 |
| Screen reader | 一覧表は表として読める（曜日が見出し） |
| Focus management | 標準のまま |

---

## 保存のお知らせ

| Field | Value |
|---|---|
| Component | SavedToast |
| Description | 変更を保存したことを短く知らせる |
| Category | feedback |

| State | Description | Trigger |
|---|---|---|
| shown | 画面の下に「保存しました」を2秒出す | 種類の保存・削除・タイトル・言語の保存が終わったとき（FR7.1） |
| hidden | 出さない | 2秒後 |

保存できない状態（warning-storage）のときは、このお知らせは出しません。読み上げでは status として読みます。

---

## 画面の流れ

```mermaid
flowchart TD
  Open[画面を開く] --> Load{保存された設定は？}
  Load -->|ない| Default[初期値で表示し、案内を出す]
  Load -->|読めた| Saved[保存した設定で表示]
  Load -->|壊れている・一部不正| Broken[初期値で表示し、読み込めなかった警告を出す]
  Default --> Main[メイン画面]
  Saved --> Main
  Broken --> Main
  Main -->|曜日カレンダーのゴミを押す| Edit[種類の編集]
  Main -->|曜日の＋| Add[種類の追加]
  Edit -->|保存| Main
  Add -->|保存| Main
  Edit -->|削除して確認| Main
  Main -->|印刷ボタン| Print[ブラウザの印刷画面]
  Main -->|最初の状態に戻すを確認| Default
```

文字での説明：開くと、保存された設定がなければ初期値と案内を出します。読めれば保存した設定で、壊れていれば初期値と警告を出します。メイン画面から、編集・追加・削除・印刷・最初の状態に戻すへ進み、終わるとメイン画面に戻ります。

## Assumptions & Open Questions

- [assumption] 編集の小窓の外側を押しても閉じない。入力の途中で誤って消えるのを防ぐため。確認の小窓は外側を押すと「やめる」と同じにする（失うものがないため）。
- [assumption] 1つの曜日に5種類あるかどうかは、保存するときと、曜日カレンダーを表示するときに数える（FR4.6）。
- [assumption] タイトルは入力が止まったとき（0.5秒程度）に自動で保存する。種類は「保存」を押したときに保存する（FR2.4・FR7.1）。
- [assumption] iPhone の Safari 向けの印刷の案内は、スマートフォンの幅のときだけ出す。
- [assumption] 1つの曜日の中のゴミの並び順は、種類を追加した順とする（並べ替えはなくす：本人の指示）。最初の状態に戻したときは、初期値の5種類の順に戻る。
