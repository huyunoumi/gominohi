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

### 曜日カレンダーの並び（GOM-2 の場所）

`WeekdayCalendar` のマークアップ（`src/ui/WeekdayCalendar.tsx` 21〜59行）と、効いているスタイル（`src/styles/app.css`）：

```mermaid
flowchart TD
  S["section.card.calendar"] --> H2["h2 曜日カレンダー"]
  S --> G["div.calendar-grid (grid)"]
  G --> C["div.calendar-column x7 (grid, align-items start, no align-content)"]
  C --> D["h3.calendar-column__day"]
  C --> U["ul.calendar-column__items (grid, gap 4px)"]
  C --> NONE["p.calendar-column__none (no items)"]
  U --> LI["li"]
  LI --> B["button.type-badge (grid, gap 2px, min-height 44px)"]
  B --> WM["span.week-mark (only nth rule)"]
  B --> BODY["span.type-badge__body (flex): TypeDot + name"]
```

テキストでの代わり：`section.card.calendar` の中に `h2` と `div.calendar-grid`。`calendar-grid` の中に7つの `div.calendar-column`。各列は `h3.calendar-column__day`（曜日名）と、ゴミがあれば `ul.calendar-column__items`、なければ `p.calendar-column__none`（「なし」）。`ul` の各 `li` に `button.type-badge`。バッジの中は、第N週のときだけ `span.week-mark`（例：「[第2・4週]」）が1行目に入り、その下に `span.type-badge__body`（色の丸 `TypeDot` と名前）。

| 幅 | `.calendar-grid` | `.calendar-column` | 場所 |
| --- | --- | --- | --- |
| 768px 未満 | 1列（縦7行）、間 0 | `grid-template-columns: 48px 1fr`、`align-items: start`、上の線 | `app.css` 239〜253行 |
| 768px 以上 | `repeat(7, minmax(0, 1fr))`、間 8px | `grid-template-columns: 1fr`（見出しとゴミが縦の2行）、左の線 | `app.css` 830〜855行 |

GOM-2 のずれの見込み（ブラウザでは測っていない。根拠は記録の `inception/reverse-engineering/developer-scan.md` の Handoff Summary）：

- **縦（TOP にそろわない）**：768px 以上では7列が一番高い列の高さに伸びる（`.calendar-grid` の既定の stretch）。`.calendar-column` は grid で `align-content` を決めていないため、余った高さが「見出しの行」と「ゴミの行」に配られ、ゴミの少ない列ほどゴミの並びが下にずれる。768px 未満は各列が中身の高さなので起きない。
- **横（第◯週の有無）**：週の印はバッジの中の別の行なので、印のあるバッジだけ高い。列をまたいで行をそろえる仕組み（共通の行・subgrid）がないので、同じ順番のゴミの高さが列ごとにずれる。名前が折り返して2行になったバッジも同じ理由でずれる。
- **印刷**：`PrintSheet` の `<td>` は `vertical-align: top`（947〜952行）で縦はそろうが、同じバッジの中身を使うので横のずれは同じように起きる。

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
- **曜日カレンダーは列ごとに独立した並び**：7列はそれぞれ自分の `ul` を持ち、列をまたいだ行（「n 番目のゴミ」）の概念はない。画面と印刷で同じ `TypeBadge` の中身を使う。

### Improvement Opportunities

- `CalendarScreen.tsx`（428行）が起動・保存・言語・お知らせ・編集の開閉・フォーカスの戻し先を全部持つ。起動の処理（`startUp` など）を別のファイルに出すと読みやすくなる。
- `app.css`（1012行）が1ファイル。部品ごとの区切りはコメントだけ。
- 曜日カレンダーの列の中の並びが、列の高さや週の印の有無で変わる（GOM-2 で直す所）。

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

テキストでの代わり：印刷ボタン → 未保存のタイトルを先に保存 → 見出しを同期に描き直す → `window.print()`。印刷の見た目では `.screen-only`（曜日カレンダーと追加ボタンを含む）は出ず、`PrintSheet` の表だけが出る。
