# Architecture

## Architecture Analysis

### System Overview

ブラウザだけで動く1ページのアプリ（SPA）です。Vite でビルドした静的なファイルを Vercel が配り、サーバー側の処理・データベース・外部の API はありません。画面（React）は3つの層に分かれます。

- **画面の層** `src/ui/`：React の部品。`CalendarScreen` が画面全体の持ち主。
- **決まりの層** `src/domain/`：画面の道具に頼らない純粋な処理（種類の一覧、並び、下書き、タイトル）。
- **保存・文言・記録の層** `src/storage/`・`src/i18n/`・`src/diagnostics/`：localStorage への読み書き、日英の文言、コンソールへの記録。

### Architectural Style

モノリスの静的 SPA（クライアントだけ）。根拠：`package.json` が1つ、`vercel.json` は静的な配信と headers だけ、`src/main.tsx` が `createRoot` で1つの `App` を描く。状態は `CalendarScreen` の `useState` と、起動時に1回作る決まりの層のオブジェクト（`startUp()`）が持ちます。状態管理の部品（Redux など）やルーターはありません。

### Component Relationships

```mermaid
flowchart TD
  main["main.tsx"] --> App["App"]
  App --> EB["ErrorBoundary"]
  EB --> CS["CalendarScreen"]
  CS --> LS["LanguageSwitch"]
  CS --> NL["NoticeList"]
  NL --> NC["NoticeCard"]
  CS --> WC["WeekdayCalendar"]
  WC --> TB["TypeBadge"]
  TB --> TDOT["TypeDot"]
  CS --> AT["AddTypeButton"]
  CS --> PP["PrintPanel"]
  PP --> TI["TitleInput"]
  PP --> MH["MobilePrintHint"]
  CS --> RB["ResetButton"]
  CS --> TE["TypeEditor"]
  TE --> MF["ModalFrame"]
  TE --> SI["ScheduleInput"]
  TE --> CD["ConfirmDialog"]
  CS --> ST["SavedToast"]
  CS --> PS["PrintSheet"]
  PS --> TB
  CS --> GC["GarbageCatalog"]
  CS --> WA["WeeklyArrangement"]
  CS --> PSM["PrintSheetModel"]
  CS --> LOC["Localization"]
  CS --> SS["SettingsStorage"]
  SS --> BS["browserStore (localStorage)"]
  GC --> VD["validateDraft / parseGarbageTypes"]
```

テキストでの代わり：`main.tsx` → `App` → `ErrorBoundary` → `CalendarScreen`。`CalendarScreen` は画面の部品（`LanguageSwitch`、`NoticeList`、`WeekdayCalendar`、`AddTypeButton`、`PrintPanel`、`ResetButton`、`TypeEditor`、`SavedToast`、`PrintSheet`）と、決まりの層（`GarbageCatalog`、`WeeklyArrangement`、`PrintSheetModel`）・`Localization`・`SettingsStorage` を使う。`WeekdayCalendar` と `PrintSheet` はどちらも `TypeBadge`（中で `TypeDot`）でゴミを描く。`SettingsStorage` は `browserStore` を通して localStorage に触る。

### 画面の並び

`CalendarScreen` の描く順（`CalendarScreen.tsx` 364〜428行）：

```mermaid
flowchart TD
  subgraph screenOnly[".screen-only"]
    H["header.app__header: h1 + LanguageSwitch"]
    N["NoticeList"]
    subgraph M["main.app__main (grid, gap 16px)"]
      E["p.notice empty-notice (types 0)"]
      L["p.notice limit-notice (20 types)"]
      W["section.card.calendar: WeekdayCalendar"]
      X["div.add-type: AddTypeButton (GOM-1)"]
      P["section.card.print-panel: PrintPanel"]
      R["div.reset: ResetButton"]
    end
    TE2["TypeEditor (portal, when editing)"]
    T["SavedToast"]
  end
  subgraph printOnly[".print-only"]
    PS2["PrintSheet"]
  end
  H --> N --> M
  E --> L --> W --> X --> P --> R
```

テキストでの代わり：画面用の `.screen-only` の中は、見出しと言語の切り替え → お知らせ → `main.app__main`。`main` の中は上から、種類が0件の案内（`empty-notice`）、20種類の知らせ（`limit-notice`）、曜日カレンダー（`WeekdayCalendar`）、「ゴミの種類を追加」のボタン（`AddTypeButton`、GOM-1）、印刷（`PrintPanel`）、最初の状態に戻す（`ResetButton`）。印刷用の `.print-only` には `PrintSheet` だけがあり、`@media print` で `.screen-only` は隠れる（`app.css` 909〜920行）。

### 曜日カレンダーの並び（GOM-2 のあと）

`WeekdayCalendar` のマークアップ（`src/ui/WeekdayCalendar.tsx` 21〜59行。GOM-2 でマークアップは変わっていない）と、効いているスタイル（`src/styles/app.css`）：

```mermaid
flowchart TD
  S["section.card.calendar (aria-labelledby calendar-heading)"] --> H2["h2#calendar-heading 曜日カレンダー"]
  S --> G["div.calendar-grid (768px+: 7 cols, rows auto + 5)"]
  G --> C["div.calendar-column x7 (768px+: span 6 rows, subgrid)"]
  C --> D["h3.calendar-column__day"]
  C --> U["ul.calendar-column__items (768px+: rows 2 to 6, subgrid)"]
  C --> NONE["p.calendar-column__none (no items)"]
  U --> LI["li"]
  LI --> B["button.type-badge"]
  B --> BODY["span.type-badge__body: TypeDot + name"]
  B --> WM["span.week-mark or span.week-mark--empty"]
```

テキストでの代わり：`section.card.calendar` の中に `h2`（「曜日カレンダー」）と `div.calendar-grid`。7つの `div.calendar-column` は、それぞれ `h3.calendar-column__day` と、ゴミがあれば `ul.calendar-column__items`、なければ `p.calendar-column__none`。バッジの中は、上に `span.type-badge__body`（色の丸と名前）、下に `span.week-mark`（第N週のとき）か、同じ高さの見えない `span.week-mark--empty`（`aria-hidden`）。

| 幅 | `.calendar-grid` | `.calendar-column` | 場所 |
| --- | --- | --- | --- |
| 768px 未満 | 1列（縦7行）、間 0 | `grid-template-columns: 48px 1fr`、`align-items: start`、上の線 | `app.css` 239〜274行 |
| 768px 以上 | `repeat(7, minmax(0, 1fr))`、`grid-template-rows: auto repeat(5, auto)`、間 `0 8px` | `grid-row: span 6`、`grid-template-rows: subgrid`。`ul` は `grid-row: 2 / span 5` の subgrid。5 は `PER_WEEKDAY_MAX` | `app.css` 839〜885行付近 |

- 曜日をまたいで「n 番目のゴミ」が同じ行に並び、行の高さはその行で一番高いゴミに合う（GOM-2）。`WeekdayCalendar.test.tsx` が `app.css?raw` でこの指定を確かめ、`e2e/u5-alignment.spec.ts` が実ブラウザで位置を測る。
- 印刷の `PrintSheet` は、本体をゴミの順番ごとの `tr` にした（`rowIndexes`・`PrintCell`）。
- GOM-4 で `h2` を消しても、この並び（`calendar-grid` から下）には関わらない。`.card h2` の下の余白 8px がなくなる分だけ、カードの中の上の空きが変わる。

### 見出しと読み上げ名（GOM-4 の場所）

画面の見出しと、それに結び付いた読み上げ名（`src/ui/CalendarScreen.tsx` 364〜398行、`WeekdayCalendar.tsx` 23〜24行、`PrintPanel.tsx` 116〜117行、`TitleInput.tsx` 26〜58行）：

```mermaid
flowchart TD
  H1["h1 app.title ゴミの日カレンダー"] --> CAL["section.card.calendar"]
  H1 --> PP["section.card.print-panel"]
  CAL -->|aria-labelledby| H2C["h2#calendar-heading calendar.heading 曜日カレンダー"]
  CAL --> H3["h3.calendar-column__day x7 (group names)"]
  PP -->|aria-labelledby| H2P["h2#print-heading print.heading 印刷"]
  PP --> TI["div.title-input"]
  TI --> LBL["label.title-input__label for input, print.titleLabel"]
  TI --> IN["input#title-input (aria-describedby count)"]
  TI --> CNT["span.title-input__count print.titleCount n/30"]
  PP --> BTN["button print-button print.button"]
  PP --> HINT["MobilePrintHint"]
```

テキストでの代わり：`h1`（サービス名）の下に、2つの `section`。曜日カレンダーの `section` は `aria-labelledby="calendar-heading"` で `h2`「曜日カレンダー」を名前にし、中の7列は `h3`（曜日名）を `role="group"` の名前にする。印刷の `section` は `aria-labelledby="print-heading"` で `h2`「印刷」を名前にし、中にタイトルの欄（`label` の「タイトル（任意・30文字まで）」が `htmlFor` で `input` の読み上げ名になり、文字数の `span` が `aria-describedby`）、印刷ボタン、スマートフォンの案内がある。

GOM-4 の3つの見出しと、頼っているもの：

| 見出し | 描く所 | 文言の鍵（ja / en） | 頼っているもの |
| --- | --- | --- | --- |
| 「曜日カレンダー」 | `WeekdayCalendar.tsx` 24行 `h2#calendar-heading` | `calendar.heading`（「曜日カレンダー」／"Weekly calendar"） | `section` の読み上げ名（`aria-labelledby`）。名前のない `section` は region の役割を持たなくなる。テストの `getByRole('region', { name: '曜日カレンダー' })`：`src/ui/__fixtures__/screen.tsx` の `calendarRegion`（多くの部品のテストが使う）、`WeekdayCalendar.test.tsx` 12・18行、`CalendarScreen.test.tsx` 76行と `EN_REGION`、`e2e/u1`・`u2`・`u3` の `column()`。見出しの階層のテスト（`CalendarScreen.test.tsx` 66〜79行：h1 の次に h3 が来ると落ちる） |
| 「印刷」 | `PrintPanel.tsx` 117行 `h2#print-heading` | `print.heading`（「印刷」／"Print"） | `section` の読み上げ名。テストの `getByRole('region', { name: '印刷' })`：`CalendarScreen.test.tsx` 77・131行、`PrintSheet.test.tsx` 115行 |
| 「タイトル（任意・30文字まで）」 | `TitleInput.tsx` 27〜29行 `label.title-input__label` | `print.titleLabel`（「タイトル（任意・30文字まで）」／"Title (optional, up to 30 characters)"） | 欄の読み上げ名（`label` と `htmlFor`）。テスト：`TitleInput.test.tsx` 28〜35・77〜80行の `getByLabelText`、`messages.test.ts` 172〜173行、`e2e/u4-print-finish.spec.ts` 76行の `getByLabel` |

- 守ること：欄の読み上げ名（`label` を消すなら、`h2` を `aria-labelledby` で結ぶなどで名前を残す）、30文字の上限と文字数の表示（`TITLE_MAX_LENGTH`、`print.titleCount`）、印刷の見た目（`PrintPanel` は `@media print` で隠れるので、見出しを変えても印刷には出ない。印刷の見出しは `PrintSheet` の `print-title` で別物）、2つの領域が別であること（NFR4.2・BR6.3）。
- 読み上げにだけ出す `.visually-hidden`（`app.css` 79〜89行）があり、`LanguageSwitch` のラベルで使っている。見た目の見出しを消して読み上げ名を残す手の前例になる。
- 依頼の「３０」は全角、今の文言は半角の「30」。

### Data Flow

1. **起動**：`SettingsStorage.load()` が localStorage の `gominohi-calendar:settings` を読み、版と区分の形を確かめる → 言語を決める（区分、なければブラウザの言語）→ 各区分を持ち主（`GarbageCatalog.loadSection`、`PrintSheetModel.loadSection`、`Localization.loadSection`、お知らせ）へ渡す → 1つでも合わなければ初期値に戻す → `register`（開いただけでは書かない）。
2. **表示**：`catalog.list()` → `arrange(types, language)` で7曜日の列（各ゴミに `weekMark` を付ける）→ `WeekdayCalendar` と `PrintSheet` が同じ列を描く。
3. **変更**：部品の操作 → `CalendarScreen` の関数 → 決まりの層で確かめて変える → `storage.save(区分, 値)` で全体を書き直す → 結果で警告と「保存しました」を出す。
4. 外部への送信はありません。記録は `console.warn` だけで、決まった記号しか出しません（`src/diagnostics/log.ts`）。

### Key Design Decisions

- **決まりの層を画面から分ける**：`GarbageCatalog` などは React に頼らず、単体テストとカバレッジ（80%）の対象にしている（`vitest.config.ts`）。
- **保存は1つの鍵・版つき・知らない項目を書き戻す**：新しい版の項目を古い版で消さない（`SettingsStorage.ts` の `withUnknownItemFields`）。新しい版のデータは読み取り専用にする。
- **壊れたデータの守り**：読めなければ初期値で開き、利用者が保存するまで書かない（`protected`）。
- **印刷は同じページの別の領域**：`@media print` で画面用を隠し、一覧表だけを出す。印刷は押した操作の中で同期に行う（`flushSync` のあと `window.print()`）。
- **CSP を厳しく**：`script-src 'self'`・`style-src 'self'`・`connect-src 'self'`。インラインのスタイル・スクリプトを使わない（`vite.config.ts` の `assetsInlineLimit: 0`）。見た目の直しは `app.css` のクラスで行い、`style` 属性は使わない前提。
- **追加の入り口は1つ**（GOM-1）：「ゴミの種類を追加」のボタン（`AddTypeButton`）から、曜日を選ばない下書きで開く。押せないのは種類が20のときだけで、曜日のいっぱい（5種類）は保存のときに確かめる（`GarbageCatalog.canAdd()`、`validateDraft` の `WEEKDAY_FULL`）。
- **曜日カレンダーは曜日をまたいで行を共有する**（GOM-2）：データ（`arrange`）は列ごとのままで、行をそろえるのはスタイル（768px 以上の subgrid）と印刷の表の行（`tr`）。画面と印刷で同じ `TypeBadge` の中身を使う。
- **領域の名前は見える見出しから取る**：`section` は `aria-labelledby` で `h2` を指し、テストは領域の名前で部品を探す（GOM-4 で見出しを消すときに効く）。

### Improvement Opportunities

- `CalendarScreen.tsx`（428行）が起動・保存・言語・お知らせ・編集の開閉・フォーカスの戻し先を全部持つ。起動の処理（`startUp` など）を別のファイルに出すと読みやすくなる。
- `app.css`（1012行）が1ファイル。部品ごとの区切りはコメントだけ。
- 領域の名前が見える `h2` だけに頼っている。見出しを消すと領域とテストの探し方が同時に崩れる（GOM-4 で扱う所）。

## Interaction Diagrams

### 種類を追加する（GOM-1 のあと：1つのボタンから）

```mermaid
sequenceDiagram
  actor U as 利用者
  participant AT as AddTypeButton
  participant CS as CalendarScreen
  participant GC as GarbageCatalog
  participant TE as TypeEditor
  participant SS as SettingsStorage
  U->>AT: 「ゴミの種類を追加」(add-type) を押す
  AT->>CS: onAdd()
  CS->>GC: canAdd()
  GC-->>CS: ok
  CS->>TE: mode add（下書きは曜日を選ばない状態）
  U->>TE: 名前・アイコン・色・収集日を入れて保存
  TE->>CS: onSave(draft)
  CS->>GC: add(draft)（validateDraft で確かめる。曜日が5種類なら WEEKDAY_FULL）
  GC-->>CS: ok(新しい id)
  CS->>SS: save("garbageTypes", list)（案内も閉じたことにする）
  SS-->>CS: ok
  CS-->>U: 「保存しました」、フォーカスは新しいバッジ（いちばん前の曜日の列）へ
```

テキストでの代わり：利用者が「ゴミの種類を追加」を押す → `AddTypeButton` が `onAdd()` → `CalendarScreen` が `canAdd()` で確かめて、曜日を選ばない下書きで `TypeEditor` を開く → 保存で `GarbageCatalog.add` が確かめて足す（曜日がいっぱいなら欄に理由を出す）→ `SettingsStorage.save` で書く → 「保存しました」を出し、フォーカスを新しいバッジに移す。やめたときは「ゴミの種類を追加」のボタンにフォーカスを戻す。

### 種類を削除する

```mermaid
sequenceDiagram
  actor U as 利用者
  participant TB as TypeBadge
  participant CS as CalendarScreen
  participant TE as TypeEditor
  participant CD as ConfirmDialog
  participant GC as GarbageCatalog
  participant SS as SettingsStorage
  U->>TB: 水曜日のバッジを押す
  TB->>CS: onEdit(typeId, "wed")
  CS->>TE: mode edit
  U->>TE: 「この種類を削除」
  TE->>CD: 確認
  U->>CD: 削除する
  TE->>CS: onDelete(id)
  CS->>GC: remove(id)
  CS->>SS: save("garbageTypes", list)
  CS-->>U: フォーカスは「ゴミの種類を追加」(add-type) へ
```

テキストでの代わり：バッジを押して編集を開く → 削除 → 確認の小窓 → `GarbageCatalog.remove` → 保存 → フォーカスは「ゴミの種類を追加」のボタンに戻る。

### 印刷する

```mermaid
sequenceDiagram
  actor U as 利用者
  participant PP as PrintPanel
  participant CS as CalendarScreen
  participant PSM as PrintSheetModel
  participant SS as SettingsStorage
  U->>PP: 印刷ボタン
  PP->>CS: 未保存のタイトルがあれば onSaveTitle(text)
  CS->>PSM: setTitle(text)
  CS->>SS: save("printTitle", title)
  PP->>CS: onPrint()
  CS->>CS: flushSync で見出しを描き直す
  CS->>PSM: print()（window.print）
```

タイトルの欄の読み上げ名は、今は `label`（「タイトル（任意・30文字まで）」）から来る（GOM-4 で変わる見込みの所）。

テキストでの代わり：印刷ボタン → 未保存のタイトルを先に保存 → 見出しを同期に描き直す → `window.print()`。印刷の見た目では `.screen-only`（曜日カレンダーと追加ボタンを含む）は出ず、`PrintSheet` の表だけが出る。
