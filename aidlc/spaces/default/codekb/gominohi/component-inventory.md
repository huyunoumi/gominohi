# Component Inventory

各部品の責任と依存の一覧です（この一覧の持ち主はこのファイルです。ほかの文書はここを参照します）。見出しの名前は `reverse-engineering-timestamp.md` の `components` と同じにしています。

## 入口

### main
- 場所：`src/main.tsx`
- 責任：全体の不具合の受け口を付け（`installGlobalErrorHandlers`）、`#root` に `StrictMode` で `App` を描く。React の既定の記録は使わず、種類の名前だけを記録する。
- 依存：`App`、`log`、`globalErrors`

### App
- 場所：`src/App.tsx`
- 責任：`getBrowserStore()` で localStorage を1回だけ取り、`ErrorBoundary` で `CalendarScreen` を包む。`VITE_PUBLIC_SITE_URL` を `siteUrl` として渡す。
- 依存：`browserStore`、`CalendarScreen`、`ErrorBoundary`、`app.css`

## 画面の部品（`src/ui/`）

### CalendarScreen
- 場所：`src/ui/CalendarScreen.tsx`（430行）
- 責任：画面全体の持ち主。起動の流れ（`startUp`）、言語の切り替え、お知らせ、種類の追加・変更・削除、タイトルの保存、印刷、最初の状態に戻す、編集画面を閉じたあとのフォーカスの戻し先。
- 追加に関わる所（GOM-1 で変わる）：
  - `EditTarget` の `{ mode: 'add'; weekday }`、`FocusTarget` の `{ kind: 'add'; weekday }`（165〜168行）
  - `findFocusTarget` が `[data-testid="add-<曜日>"]` を探す（170〜179行）
  - `closeEditor`：追加をやめたらその曜日の［＋］へ戻す（219〜227行）
  - `saveDraft`：追加できたら新しいバッジへ（318〜332行）。`deleteType`：削除のあとはその曜日の［＋］へ（334〜341行）
  - `openAdd(weekday)`・`addState(weekday)`：`catalog.canAddTo(weekday)` で曜日ごとに判断（343〜351行）
  - 描画：`main.app__main` の中に `empty-notice` → `limit-notice` → `WeekdayCalendar`（`onAdd`・`addState` を渡す）→ `PrintPanel` → `ResetButton`（372〜399行）。追加の `TypeEditor` は `key={'add-' + weekday}` で描く（400〜410行）
- 依存：`GarbageCatalog`、`PrintSheetModel`、`WeeklyArrangement`、`SettingsStorage`、`Localization`、`detectLanguage`、`browserLanguages`、`log`、各部品

### WeekdayCalendar
- 場所：`src/ui/WeekdayCalendar.tsx`（108行）
- 責任：見出し「曜日カレンダー」（h2）の `section.card.calendar` に、月〜日の7列（`div.calendar-column`、`role="group"`、`data-testid="calendar-column-<曜日>"`）を描く。各列は曜日の見出し（h3）、種類のバッジの並び（なければ「なし」）。
- 追加ボタン（今の作り）：内部の部品 `AddButton`（21〜55行）を、`onAdd` が渡されたときに**各列の最後に1つずつ（計7個）**描く（95〜102行）。
  - `button.add-button`、見える文字は「＋」（`aria-hidden`）、読み上げ名 `calendar.add`（例：「金曜日にゴミを追加」）、`data-testid="add-<曜日>"`
  - `addState(weekday)` が `limit`／`full` なら `disabled` にし、理由の文（`calendar.addLimit`／`calendar.addFull`）を `span.add-button__reason` で添え、`aria-describedby` で結ぶ
  - 入れ物は `div.calendar-column__add`
- export：`WeekdayCalendar`、`AddState`
- 依存：`TypeBadge`、`WeeklyArrangement`（`weekdayShort`・`weekdayLong`）、`messages`

### TypeBadge
- 場所：`src/ui/TypeBadge.tsx`
- 責任：週の印・色の丸のアイコン・名前のバッジ。画面では編集を開くボタン（`data-testid="type-badge-<id>"`、`data-type-id`）、印刷では飾りだけ。
- 依存：`TypeDot`、`WeeklyArrangement`

### TypeDot
- 場所：`src/ui/TypeDot.tsx`
- 責任：色の丸の上の白い線画アイコン、または絵文字。読み上げない。
- 依存：`icons`、`emoji`

### TypeEditor
- 場所：`src/ui/TypeEditor.tsx`（250行）
- 責任：種類の追加（`mode: 'add'`、**`weekday` が必須**）と編集（`mode: 'edit'`）の画面。名前 → アイコン → 色 → 収集日 → 理由 →（編集だけ）削除。保存のときの不正は欄ごとに出し、最初の欄を指す。変更があれば閉じる前に確認する。
- 追加の下書き：`createAddDraft(props.weekday)` で、押した曜日を選んだ状態で始める（73〜75行）。
- 依存：`editorDraft`、`NameInput`、`IconPicker`、`ColorPicker`、`ScheduleInput`、`ModalFrame`、`ConfirmDialog`

### NameInput
- 場所：`src/ui/NameInput.tsx`
- 責任：名前の欄。改行を除き、見た目の20文字で切る（変換中は切らない）。文字数の表示。
- 依存：`graphemes`

### IconPicker
- 場所：`src/ui/IconPicker.tsx`
- 責任：「用意したアイコン」「絵文字」のタブと、選ぶ部品（radiogroup、矢印キーで移動）。
- 依存：`icons`、`emoji`、`useRovingRadio`

### ColorPicker
- 場所：`src/ui/ColorPicker.tsx`
- 責任：10色から選ぶ。選んだ色に ✓。
- 依存：`useRovingRadio`

### ScheduleInput
- 場所：`src/ui/ScheduleInput.tsx`
- 責任：出す週（毎週／第N週）、週（第1〜第5）、曜日（`weekday-toggle-<曜日>`、`aria-pressed`）、確認の文（`rule-preview`）。
- 依存：`WeeklyArrangement`、`editorDraft`

### ModalFrame
- 場所：`src/ui/ModalFrame.tsx`
- 責任：小窓の土台。`document.body` に描き、開いている間は `#root` と下の小窓を `inert` にする。Tab を中に閉じ込め、Escape は一番上だけが受ける。
- 依存：`react-dom`（`createPortal`）

### ConfirmDialog
- 場所：`src/ui/ConfirmDialog.tsx`
- 責任：確認の小窓（`alertdialog`）。開くと「やめる」を指し、閉じたら元の場所にフォーカスを戻す。
- 依存：`ModalFrame`

### PrintPanel
- 場所：`src/ui/PrintPanel.tsx`
- 責任：見出し「印刷」（h2）の `section.card.print-panel`。タイトルの欄（0.5秒止まる・欄を離れる・印刷の前に保存）、印刷ボタン（`print-button`）、スマートフォンの案内。曜日カレンダーとは別の領域。
- 依存：`TitleInput`、`MobilePrintHint`

### TitleInput
- 場所：`src/ui/TitleInput.tsx`
- 責任：タイトルの欄（30文字まで、改行なし、文字数の表示）。
- 依存：`graphemes`

### MobilePrintHint
- 場所：`src/ui/MobilePrintHint.tsx`
- 責任：幅 768px 未満だけに出す印刷の案内（表示の切り替えはスタイル）。
- 依存：`messages`

### PrintSheet
- 場所：`src/ui/PrintSheet.tsx`
- 責任：印刷のときだけ出す7列の表。見出しはタイトル（空ならサービス名）、下の行にサービス名と本番のアドレス。
- 依存：`TypeBadge`、`WeeklyArrangement`

### NoticeList
- 場所：`src/ui/NoticeList.tsx`
- 責任：警告3枚と案内1枚を決まった順に置き、見せないものは `hidden`。
- 依存：`NoticeCard`

### NoticeCard
- 場所：`src/ui/NoticeCard.tsx`
- 責任：お知らせのカード（案内は `status`、警告は `alert`）と閉じるボタン。
- 依存：`messages`

### SavedToast
- 場所：`src/ui/SavedToast.tsx`
- 責任：「保存しました」を2秒出す。書けなかったときの知らせ（今の画面では使っていない）。
- 依存：`messages`

### LanguageSwitch
- 場所：`src/ui/LanguageSwitch.tsx`
- 責任：日本語・英語を選ぶ `select`。
- 依存：`messages`

### ResetButton
- 場所：`src/ui/ResetButton.tsx`
- 責任：「最初の状態に戻す」の文字ボタンと確認。閉じたらこのボタンにフォーカスを戻す。
- 依存：`ConfirmDialog`

### ErrorBoundary
- 場所：`src/ui/ErrorBoundary.tsx`
- 責任：描く途中の不具合を受け止め、日本語の文を出す。記録には種類の名前だけ。
- 依存：`log`、`messages`

### useRovingRadio
- 場所：`src/ui/useRovingRadio.ts`
- 責任：radiogroup の矢印キーの動き。

### browserLanguages
- 場所：`src/ui/browserLanguages.ts`
- 責任：`navigator.languages` を読む（保存も記録もしない）。

### globalErrors
- 場所：`src/ui/globalErrors.ts`
- 責任：`error`・`unhandledrejection` を受けて記録する。

## 決まりの層（`src/domain/`）

### GarbageCatalog
- 場所：`src/domain/GarbageCatalog.ts`
- 責任：種類と収集ルールの持ち主。一覧・上限・追加・変更・削除・初期値・区分の読み込み。`canAddTo(weekday)` で曜日ごとに追加できるかを返す。窓口は `api-documentation.md`。
- 依存：`validateDraft`、`parseGarbageTypes`、`defaults`、`types`

### WeeklyArrangement
- 場所：`src/domain/WeeklyArrangement.ts`
- 責任：7曜日の列にする（列の中は追加した順）、週の印・読み上げ・ルールの文。
- 依存：`messages`、`types`

### PrintSheetModel
- 場所：`src/domain/PrintSheetModel.ts`
- 責任：一覧表のタイトルの持ち主と、変更の番号。印刷の関数は画面から渡す。
- 依存：`printTitle`

### editorDraft
- 場所：`src/domain/editorDraft.ts`
- 責任：編集画面の下書き。`createAddDraft(weekday)` は曜日を1つ選び、アイコンは `trash`、色は `red`、毎週で始める。
- 依存：`types`、`validateDraft`

### printTitle
- 場所：`src/domain/printTitle.ts`
- 責任：タイトルの整え（改行・前後の空白を除く）と30文字の確かめ。
- 依存：`graphemes`、`types`

### model
- 場所：`src/domain/model/`
- 責任：型と記号の一覧（`types.ts`：曜日・アイコン43・色10・理由の記号・上限）、下書きの確かめ（`validateDraft.ts`）、保存データの種類の読み取り（`parseGarbageTypes.ts`）、初期値の5種類（`defaults.ts`）、線画アイコンの対応（`icons.ts`）、絵文字（`emoji.ts`）、色の値と明るさの差（`colors.ts`）、見た目の文字数（`graphemes.ts`）。
- 依存：`@tabler/icons-react`（`icons.ts`）、`log`（`graphemes.ts`）

## 保存・文言・記録

### SettingsStorage
- 場所：`src/storage/SettingsStorage.ts`
- 責任：保存の層。読み込み・版の確かめ・区分の形の確かめ・保護中・読み取り専用・知らない項目の書き戻し・書き込み。形は `api-documentation.md`。
- 依存：`browserStore`、`log`、`types`

### browserStore
- 場所：`src/storage/browserStore.ts`
- 責任：使える localStorage を返す（使えなければ `null`）。

### Localization
- 場所：`src/i18n/Localization.ts`
- 責任：表示の言語の持ち主（区分の値、なければブラウザの言語）、文言と理由の文、初期値の名前。
- 依存：`messages`、`defaults`、`WeeklyArrangement`

### messages
- 場所：`src/i18n/messages.ts`
- 責任：日英の文言の表と差し込み（`formatMessage`）・並べ方（`joinList`）。追加ボタンの文言は `calendar.add`・`calendar.addFull`・`calendar.addLimit`、空のときの案内 `calendar.empty`（「曜日の［＋］から追加してください」）、上限の知らせ `calendar.limitNotice`。

### detectLanguage
- 場所：`src/i18n/detectLanguage.ts`
- 責任：ブラウザの言語の並びの先頭が `ja` なら日本語、それ以外は英語。

### log
- 場所：`src/diagnostics/log.ts`
- 責任：`console.warn` に決まった項目だけを出す（記号の形でない値は捨てる）。

## スタイル

### app.css
- 場所：`src/styles/app.css`（1005行）
- 責任：すべてのスタイル。追加ボタンは `.calendar-column__add`・`.add-button`・`.add-button:disabled`・`.add-button__reason`（638〜664行）。画面の縦の並びは `.app__main`（grid、間 16px）。カード `.card`、印刷の領域 `.print-panel`（748〜756行）、768px 以上の7列（798〜848行）、印刷（897〜1005行）。

## 道具と自動化

### serve-dist
- 場所：`scripts/serve-dist.mjs`
- 責任：通しのテストのために `dist/` を `vercel.json` と同じ headers で配る。

### check-bundle-size
- 場所：`scripts/check-bundle-size.mjs`
- 責任：`dist/` の .js・.css の gzip の合計が 200KB を超えたら失敗。

### post-deploy-check
- 場所：`scripts/post-deploy-check.mjs`
- 責任：本番のページの版の印・応答・タイトル・CSP を確かめる。

### CI
- 場所：`.github/workflows/ci.yml`、`.github/workflows/post-deploy.yml`、`.github/dependabot.yml`、`.github/pull_request_template.md`
- 責任：プルリクエストごとの自動チェック、公開後の確認、依存の更新、PR の確認欄。くわしくは `code-quality-assessment.md`。
