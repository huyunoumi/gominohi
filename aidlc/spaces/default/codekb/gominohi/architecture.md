# Architecture

## Architecture Analysis

### System Overview

ブラウザだけで動く1ページのアプリ（SPA）です。Vite でビルドした静的なファイルを Vercel が配り、サーバー側の処理・データベース・外部の API はありません。画面（React）は3つの層に分かれます。

- **画面の層** `src/ui/`：React の部品。`CalendarScreen` が画面全体の持ち主。
- **決まりの層** `src/domain/`：画面の道具に頼らない純粋な処理（種類の一覧、並び、下書き、タイトル）。
- **保存・文言・記録の層** `src/storage/`・`src/i18n/`・`src/diagnostics/`：localStorage への読み書き、日英の文言、コンソールへの記録。

### Architectural Style

モノリスの静的 SPA（クライアントだけ）。根拠：`package.json` が1つ、`vercel.json` は静的な配信と headers だけ、`src/main.tsx` が `createRoot` で1つの `App` を描く。状態は `CalendarScreen` の `useState` と、起動時に1回作る決まりの層のオブジェクト（`startUp()`、`CalendarScreen.tsx` 97〜146行）が持ちます。状態管理の部品（Redux など）やルーターはありません。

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
  WC --> AB["AddButton x7 (per weekday)"]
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
  CS --> GC["GarbageCatalog"]
  CS --> WA["WeeklyArrangement"]
  CS --> PSM["PrintSheetModel"]
  CS --> LOC["Localization"]
  CS --> SS["SettingsStorage"]
  SS --> BS["browserStore (localStorage)"]
  GC --> VD["validateDraft / parseGarbageTypes"]
```

テキストでの代わり：`main.tsx` → `App` → `ErrorBoundary` → `CalendarScreen`。`CalendarScreen` は画面の部品（`LanguageSwitch`、`NoticeList`、`WeekdayCalendar`、`PrintPanel`、`ResetButton`、`TypeEditor`、`SavedToast`、`PrintSheet`）と、決まりの層（`GarbageCatalog`、`WeeklyArrangement`、`PrintSheetModel`）・`Localization`・`SettingsStorage` を使う。`WeekdayCalendar` は各曜日の列に `TypeBadge` と `AddButton`（計7個）を描く。`SettingsStorage` は `browserStore` を通して localStorage に触る。

### 画面の並び（GOM-1 の変更の場所）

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
      X["(GOM-1: single add button goes here)"]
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

テキストでの代わり：画面用の `.screen-only` の中は、見出しと言語の切り替え → お知らせ → `main.app__main`。`main` の中は上から、種類が0件の案内（`empty-notice`）、20種類の知らせ（`limit-notice`）、曜日カレンダー（`WeekdayCalendar`）、印刷（`PrintPanel`）、最初の状態に戻す（`ResetButton`）。GOM-1 の新しい1つの追加ボタンは、曜日カレンダーと印刷の間に入る。印刷用の `.print-only` には `PrintSheet` だけがあり、`@media print` で `.screen-only` は隠れる（`app.css` 908〜920行）。

今の［＋］は `WeekdayCalendar` の各列（`div.calendar-column`）の中、種類の並び（または「なし」）の下にあります。幅 768px 以上は7列の横並び（`app.css` 823〜838行）、未満は縦7行で各行が「曜日名 48px ｜ 中身」の2列の grid（245〜253行）です。

### Data Flow

1. **起動**：`SettingsStorage.load()` が localStorage の `gominohi-calendar:settings` を読み、版と区分の形を確かめる → 言語を決める（区分、なければブラウザの言語）→ 各区分を持ち主（`GarbageCatalog.loadSection`、`PrintSheetModel.loadSection`、`Localization.loadSection`、お知らせ）へ渡す → 1つでも合わなければ初期値に戻す → `register`（開いただけでは書かない）。
2. **表示**：`catalog.list()` → `arrange(types, language)` で7曜日の列 → `WeekdayCalendar` と `PrintSheet` が同じ列を描く。
3. **変更**：部品の操作 → `CalendarScreen` の関数 → 決まりの層で確かめて変える → `storage.save(区分, 値)` で全体を書き直す → 結果で警告と「保存しました」を出す。
4. 外部への送信はありません。記録は `console.warn` だけで、決まった記号しか出しません（`src/diagnostics/log.ts`）。

### Key Design Decisions

- **決まりの層を画面から分ける**：`GarbageCatalog` などは React に頼らず、単体テストとカバレッジ（80%）の対象にしている（`vitest.config.ts`）。
- **保存は1つの鍵・版つき・知らない項目を書き戻す**：新しい版の項目を古い版で消さない（`SettingsStorage.ts` の `withUnknownItemFields`）。新しい版のデータは読み取り専用にする。
- **壊れたデータの守り**：読めなければ初期値で開き、利用者が保存するまで書かない（`protected`）。
- **印刷は同じページの別の領域**：`@media print` で画面用を隠し、一覧表だけを出す。印刷は押した操作の中で同期に行う（`flushSync` のあと `window.print()`）。
- **CSP を厳しく**：`script-src 'self'`・`style-src 'self'`・`connect-src 'self'`。インラインのスタイル・スクリプトを使わない（`vite.config.ts` の `assetsInlineLimit: 0`）。
- **追加の入り口は曜日ごと**（今の作り）：曜日の［＋］から開くと、その曜日を選んだ状態の下書きで始まる。曜日が5種類なら、その［＋］を押す前に止める。GOM-1 はこれを1つのボタンに変える。

### Improvement Opportunities

- `CalendarScreen.tsx`（430行）が起動・保存・言語・お知らせ・編集の開閉・フォーカスの戻し先を全部持つ。起動の処理（`startUp` など）を別のファイルに出すと読みやすくなる。
- `app.css`（1005行）が1ファイル。部品ごとの区切りはコメントだけ。
- 追加の可否（`addState`）とフォーカスの戻し先（`FocusTarget`）が曜日に結び付いている。GOM-1 で1つのボタンにすると、この結び付きを外すことになる。

## Interaction Diagrams

### 種類を追加する（今の作り：曜日の［＋］から）

```mermaid
sequenceDiagram
  actor U as 利用者
  participant WC as WeekdayCalendar
  participant CS as CalendarScreen
  participant GC as GarbageCatalog
  participant TE as TypeEditor
  participant SS as SettingsStorage
  U->>WC: 金曜日の［＋］(add-fri) を押す
  WC->>CS: onAdd("fri")
  CS->>GC: canAddTo("fri")
  GC-->>CS: ok
  CS->>TE: mode add, weekday fri（下書きは金曜日を選んだ状態）
  U->>TE: 名前・アイコン・色・収集日を入れて保存
  TE->>CS: onSave(draft)
  CS->>GC: add(draft)（validateDraft で確かめる）
  GC-->>CS: ok(新しい id)
  CS->>SS: save("garbageTypes", list)（案内も閉じたことにする）
  SS-->>CS: ok
  CS-->>U: 「保存しました」、フォーカスは新しいバッジへ
```

テキストでの代わり：利用者が曜日の［＋］を押す → `WeekdayCalendar` が `onAdd(曜日)` → `CalendarScreen` が `canAddTo(曜日)` で確かめて、その曜日の下書きで `TypeEditor` を開く → 保存で `GarbageCatalog.add` が確かめて足す → `SettingsStorage.save` で書く → 「保存しました」を出し、フォーカスを新しいバッジに移す。やめたときは同じ曜日の［＋］にフォーカスを戻す。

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
  CS-->>U: フォーカスは水曜日の［＋］(add-wed) へ
```

テキストでの代わり：バッジを押して編集を開く → 削除 → 確認の小窓 → `GarbageCatalog.remove` → 保存 → フォーカスはその曜日の［＋］に戻る（GOM-1 で戻し先が変わる）。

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

テキストでの代わり：印刷ボタン → 未保存のタイトルを先に保存 → 見出しを同期に描き直す → `window.print()`。印刷の見た目では `.screen-only`（追加ボタンを含む）は出ない。
