# 画面の部品（frontend components） — U4 印刷の仕上げ（u4-print-finish）

参照：`functional-spec.md`・`rules.md`（この作業単位）、`inception/refined-mockups/interaction-spec.md`（PrintPanel / PrintSheet）、U1・U2 の部品（`src/ui/`）。

## 1. 部品の構成

```
CalendarScreen
├─ WeekdayCalendar（U1・U2）
├─ PrintPanel（U4 で足す）
│   ├─ TitleInput（新しく作る：タイトル欄・文字数）
│   ├─ 印刷ボタン（U1）
│   └─ MobilePrintHint（新しく作る：768px 未満だけ）
└─ PrintSheet（U1・U4 で仕上げる。印刷のときだけ出す）
```

## 2. 部品ごとの中身

### PrintPanel（足すこと）

- 受け取るもの：
  - `language`
  - `title`：画面の中のタイトル。
  - `titleRevision`：PrintSheetModel の `revision()`（BR1.6）。
  - `onSaveTitle(title) => { result: Result; revision: number }`：同期。Promise にしない。`revision` は保存のあとのモデルの番号で、PrintPanel はこれを `seenRevision` にする（自分の保存を外からの変更と取り違えない）。
  - `onPrint()`
- 持つ状態：入力中の文字（TitleDraft）、変換中かどうか、未保存かどうか、最後に書けた値（BR1.3 の「同じなら保存しない」の比べる相手）、自分の保存で上がった番号、0.5秒の待ちの時計。
- 欄の初期値は `title`。`titleRevision` が変わったときだけ、欄の文字を `title` に合わせ、時計と未保存の印を取り消す。自分の保存のあとは欄を上書きしない。
- 印刷ボタンを押したら、押した操作の中で同期で次を行う（BR2.5）。
  1. 時計を止める。
  2. 未保存なら `onSaveTitle` を呼ぶ（失敗しても続ける）。
  3. `onPrint` を呼ぶ。
- `onPrint` は CalendarScreen 側で、`flushSync` で見出しを描き直してから `window.print` を呼ぶ。
- 部品が消えるときは時計を止める。

### TitleInput（新しく作る）

- U2 の NameInput と同じ作りにする。
  - 改行を取り除く。
  - 変換中は切らず、`compositionend` で30文字に切る。
  - 貼り付けも30文字に切る。
  - `maxlength` は使わない。
- ラベル「タイトル（任意・30文字まで）」、例の文字「例：〇〇町のゴミの日」、文字数 `n/30` を出す。
- 名前を入れさせない決まり（project.md）に沿い、`autocomplete="off"` にする。
- testid：`title-input`、`title-count`。

### MobilePrintHint（新しく作る）

- 幅 768px 未満でだけ表示し、768px 以上ではスタイルで隠す（BR2.6）。
- 文言は `print.mobileHint`。testid：`print-mobile-hint`。

### CalendarScreen（足すこと）

- タイトルの持ち場所は PrintSheetModel の1つだけ（BR1.6）。CalendarScreen は、モデルを呼んだあとに `printSheet.title()` と `printSheet.revision()` を React の状態に写して描き直す（`flushSync` で同期に描き直せるようにする）。タイトルを別に持たない。
- `onSaveTitle` の中身：
  1. `printSheet.setTitle` を呼ぶ。
  2. モデルから値と番号を読み直して状態を更新し、見出しを新しい値にする。
  3. `storage.register('printTitle', …)` のあと、その区分を書く。
  4. 書けたら「保存しました」を出し、書けなければ書き込み失敗の知らせを出す。
- 最初の状態に戻すとき（U3）も、`clearTitle` のあとにモデルから読み直すだけで見出しと欄がそろう。U3 に追加の義務はない。

### PrintSheet（仕上げ）

- 見出しは BR1.2 のとおり。タイトルは文字として出す（BR1.4）。
- 窓口（C1）に `clearTitle()` を足す（C4、BR1.5）。
- `setTitle` は改行と前後の空白を除いてから30文字を確かめる（BR1.1）。
- `revision()` を足す。`setTitle`・`clearTitle`・`loadSection` のたびに1つ上げる（BR1.6）。
- `loadSection` も、正しい値は改行と前後の空白を除いてから使う（BR1.1）。
- `clearTitle` は保存せず、いつも ok を返す（BR1.5）。

### スタイル（`src/styles/app.css`）

- 印刷では、一覧表以外のすべてを隠す（BR2.3）。U1 の方式を続ける。
  - タイトル欄・印刷ボタン・案内は、今の `.screen-only` の中に置く。
  - 小窓は `.modal-backdrop` を印刷で隠す（U2 で作成済み）。
  - 「保存しました」の知らせも印刷で隠す。
  - 一覧表は `.print-only` で印刷のときだけ出す。
- 色の丸に 0.5pt の濃い灰色の枠線を付ける（BR2.4）。対象は `.print-sheet .type-dot`。
- 絵文字の大きさを丸の中に収める。対象は `.print-sheet .type-dot__emoji` の `font-size`（約 11pt、丸は 6mm）。線画の `.type-dot__icon`（4mm）は U1 のまま。
- 文字の大きさは U1 のまま変えない（BR2.2）。

## 3. 入力の確かめと画面の関係

| 場面 | 画面の動き |
| --- | --- |
| 31文字目を入れる | 入らない（切る）。理由は出さない |
| 空白だけで欄を離れる | 空として保存し、見出しはサービス名になる |
| 保存に失敗 | 書き込み失敗の知らせを出す。入力欄の文字は残す |

## 4. キーボードと読み上げ

- タイトル欄はラベルと結び付け、文字数を `aria-describedby` で読む。
- 印刷ボタンの順は「タイトル欄 → 印刷ボタン → 案内」。
- 一覧表は表として読める（曜日が列の見出し）。これは U1 のまま。

## Assumptions & Open Questions

None.
