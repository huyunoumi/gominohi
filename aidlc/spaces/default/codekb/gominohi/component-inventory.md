# Component Inventory

各部品の責任と依存の一覧です（この一覧の持ち主はこのファイルです。ほかの文書はここを参照します）。見出しの名前は `reverse-engineering-timestamp.md` の `components` と同じにしています。GOM-4 のスキャン（今回）で深く読み直したのは `CalendarScreen`・`WeekdayCalendar`・`PrintPanel`・`TitleInput`・`messages`・`app.css` です。`TypeBadge`・`PrintSheet` は GOM-2 の差分だけを見て直しました。ほかの部品は前回までの記録のままです。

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
- 場所：`src/ui/CalendarScreen.tsx`（428行）
- 責任：画面全体の持ち主。起動の流れ（`startUp`）、言語の切り替え、お知らせ、種類の追加・変更・削除、タイトルの保存、印刷、最初の状態に戻す、編集画面を閉じたあとのフォーカスの戻し先。
- 追加に関わる所（GOM-1 のあと）：
  - `EditTarget` は `{ mode: 'edit'; typeId; weekday } | { mode: 'add' }`、`FocusTarget` は `{ kind: 'badge'; typeId; weekday? } | { kind: 'add' }`（166〜172行）
  - `findFocusTarget` は `[data-testid="add-type"]` を探し、曜日がなければ最初に見つかったバッジを指す（174行〜）
  - `openAdd()` は `catalog.canAdd()` だけで判断（349〜351行）。`atLimit`（356行）を `AddTypeButton` の `disabled` と `limit-notice` に使う
  - 描画：`main.app__main` の中に `empty-notice` → `limit-notice` → `WeekdayCalendar` → `AddTypeButton` → `PrintPanel` → `ResetButton`（372〜398行）。追加の `TypeEditor` は `key="add"`（399〜407行）
- 曜日カレンダーには `columns`（`arrange(types, language)`）と `types` を渡す。列やバッジの見た目には関わらない。
- 見出し：自分で描くのは `h1`（`app.title`）だけ。`h2` は `WeekdayCalendar` と `PrintPanel` が持つ。フォーカスの戻し先は `main` の ref（`calendarRef`）から `data-testid` で探すので、見出しには頼らない。
- テスト：`src/ui/CalendarScreen.test.tsx`（705行）。見出しの階層が飛ばないこと・2つの領域の名前「曜日カレンダー」「印刷」（66〜79行）、追加ボタンが2つの領域の間にあること（124〜136行）、文字を打ち込む欄はタイトルと名前だけ（81〜96行）、英語の領域名 `EN_REGION`（326行）。
- 依存：`GarbageCatalog`、`PrintSheetModel`、`WeeklyArrangement`、`SettingsStorage`、`Localization`、`detectLanguage`、`browserLanguages`、`log`、各部品

### WeekdayCalendar
- 場所：`src/ui/WeekdayCalendar.tsx`（59行）
- 責任：見出し「曜日カレンダー」（h2、`id="calendar-heading"`、`calendar.heading`）の `section.card.calendar`（`aria-labelledby="calendar-heading"`、`data-testid="weekday-calendar"`）に、`div.calendar-grid` と月〜日の7列を描く。`h2` は `section` の読み上げ名の元（GOM-4 で消す見込みの所）。
- 列のマークアップ：`div.calendar-column`（`role="group"`、`aria-labelledby="calendar-day-<曜日>"`、`data-testid="calendar-column-<曜日>"`）の中に、`h3.calendar-column__day`（曜日の短い名前）と、ゴミがあれば `ul.calendar-column__items` の `li` ごとに `TypeBadge`、なければ `p.calendar-column__none`（「なし」）。
- 読み上げ用に、各ゴミの週（`weeksOf(types, typeId)`：第N週なら `rule.weeks`、毎週なら空）を `TypeBadge` に渡す。
- GOM-1 で、列の中の追加ボタン（`AddButton`）と props の `onAdd`・`addState`、型 `AddState` はなくなった。
- 並びのスタイル（GOM-2 で subgrid になった）は `architecture.md` の「曜日カレンダーの並び（GOM-2 のあと）」と `app.css` の項。
- テスト：`src/ui/WeekdayCalendar.test.tsx`（86行：領域を名前「曜日カレンダー」で取る `renderCalendar`、見出し h2、7列の順、「なし」、列の中の順、`onEdit`、列に追加のボタンがないこと、GOM-2 の行の数と subgrid の指定を `app.css?raw` で確かめる）。位置は `e2e/u5-alignment.spec.ts` が実ブラウザで測る。
- 依存：`TypeBadge`、`WeeklyArrangement`（`weekdayShort`）、`messages`

### TypeBadge
- 場所：`src/ui/TypeBadge.tsx`（54行）
- 責任：ゴミの種類のバッジ（BR3.4）。中身は共通の `BadgeContent`：上に `span.type-badge__body`（`TypeDot` と `span.type-badge__name`）、その下に週の印 `span.week-mark`、印がなければ同じ高さの見えない `span.week-mark.week-mark--empty`（`aria-hidden`）（GOM-2）。印・アイコン・名前のどれも省かない。
- 画面では編集を開く `button.type-badge`（`aria-label` は `badge.label`：「金曜日、第2・第4週、燃えないゴミ、編集する」、`data-testid="type-badge-<id>"`、`data-type-id`）。印刷（`variant="print"`）または `onEdit` なしでは `div.type-badge.type-badge--print` で押せない。
- GOM-2 で、印のない種類にも空きを置き、バッジの高さがそろうようになった。
- テスト：`src/ui/TypeBadge.test.tsx`（印・アイコン・名前、毎週は印なし、読み上げ名、`onEdit`、名前を HTML として扱わない、印刷は押せない、色の値が `colors.ts` と同じか `app.css?raw` で確かめる、絵文字）。
- 依存：`TypeDot`、`WeeklyArrangement`（`spokenWeeks`・`weekdayLong`）、`messages`

### TypeDot
- 場所：`src/ui/TypeDot.tsx`（27行）
- 責任：色の丸（`span.type-dot.type-dot--<色>`）の上の白い線画アイコン（18px、stroke 2）、または絵文字（`span.type-dot__emoji`）。どちらも `aria-hidden` で読み上げない。
- 依存：`icons`、`emoji`、`types`（`isEmojiIconCode`）

### AddTypeButton
- 場所：`src/ui/AddTypeButton.tsx`（37行、GOM-1 で追加）
- 責任：「ゴミの種類を追加」のボタンを画面に1つだけ置く（GOM-1 の FR1・FR3.1）。`div.add-type` の中に `button.button.add-type__button`（`data-testid="add-type"`）。「＋」（`span.add-type__mark`）は `aria-hidden` で、読み上げ名は文字だけ。`disabled`（種類が20）のときは理由 `span.add-type__reason`（`id="add-type-reason"`、`data-testid="add-type-reason"`、「種類は20までです」）を添えて `aria-describedby` で結ぶ。
- 置き場所は `CalendarScreen` の中で `WeekdayCalendar` の後ろ、`PrintPanel` の前。曜日カレンダーの `section` の外なので、列の並びには影響しない。`.screen-only` の中なので印刷には出ない。
- テスト：`src/ui/AddTypeButton.test.tsx`（記号と文字、英語の名前、`onAdd`、押せないときの理由と `aria-describedby`）。
- 依存：`messages`

### TypeEditor
- 場所：`src/ui/TypeEditor.tsx`
- 責任：種類の追加（`mode: 'add'`、曜日なしで開く。GOM-1）と編集（`mode: 'edit'`）の画面。名前 → アイコン → 色 → 収集日 → 理由 →（編集だけ）削除。保存のときの不正は欄ごとに出し、最初の欄を指す。変更があれば閉じる前に確認する。
- 追加の下書き：`createAddDraft()` で曜日を選ばない状態で始める。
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
- 場所：`src/ui/PrintPanel.tsx`（130行）
- 責任：見出し「印刷」（`h2#print-heading`、`print.heading`）の `section.card.print-panel`（`aria-labelledby="print-heading"`）。タイトルの欄（0.5秒止まる・欄を離れる・印刷の前に保存、`TitleDraft` と変更の番号で外からの変更を見分ける）、印刷ボタン（`print-button`）、スマートフォンの案内。曜日カレンダーとは別の領域。`@media print` で隠れる。
- GOM-4：見出しの文字を「タイトル（任意・３０文字まで）」にする見込みの所。`h2` は領域の名前の元なので、領域の名前も変わる。
- テスト：`src/ui/PrintPanel.test.tsx`（保存の時計・変換中・欄を離れる・失敗のやり直し・印刷の順・外からの変更・案内）。見出しや領域の名前は確かめていない（`data-testid` で取る）。
- 依存：`TitleInput`、`MobilePrintHint`

### TitleInput
- 場所：`src/ui/TitleInput.tsx`（61行）
- 責任：タイトルの欄（見た目の30文字まで、改行なし、変換中は切らない、文字数の表示）。見える `label.title-input__label`（`print.titleLabel`「タイトル（任意・30文字まで）」）を `htmlFor` で欄に結び、欄の読み上げ名にしている。文字数 `span` は `aria-describedby`。`maxlength` は使わない。
- GOM-4：この `label` の見出しを消す見込みの所。消すなら欄の読み上げ名を別の方法（`aria-labelledby` で印刷の `h2` を指す、`.visually-hidden` で残す など）で残す必要がある。
- テスト：`src/ui/TitleInput.test.tsx`（ラベルの文字で欄を取る＝日英、自動入力を止める、30文字・改行・貼り付け、変換中、文字数）。
- 依存：`graphemes`

### MobilePrintHint
- 場所：`src/ui/MobilePrintHint.tsx`
- 責任：幅 768px 未満だけに出す印刷の案内（表示の切り替えはスタイル）。
- 依存：`messages`

### PrintSheet
- 場所：`src/ui/PrintSheet.tsx`（62行）
- 責任：印刷のときだけ出す7列の表（`section.print-sheet`、`table.print-sheet__table`）。見出しの行に曜日の `th`、本体の1行に曜日ごとの `td` を置き、`td` の中に `TypeBadge`（`variant="print"`、`weeks={[]}`）を並べる。ゴミがなければ `span.print-sheet__none`（「なし」）。見出しはタイトル（空ならサービス名）、下の行にサービス名と本番のアドレス。
- `td` は `vertical-align: top` なので縦は上にそろう。バッジの中身は画面と同じなので、週の印の有無による横のずれは印刷でも起きる見込み。
- 依存：`TypeBadge`、`WeeklyArrangement`（`weekdayShort`）、`messages`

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
- 責任：種類と収集ルールの持ち主。一覧・上限・追加・変更・削除・初期値・区分の読み込み。`canAdd()` で追加の画面を開けるか（種類が20でないか）を返す（GOM-1 で `canAddTo(weekday)` から変わった）。窓口は `api-documentation.md`。
- 依存：`validateDraft`、`parseGarbageTypes`、`defaults`、`types`

### WeeklyArrangement
- 場所：`src/domain/WeeklyArrangement.ts`（87行）
- 責任：7曜日の列にする（`arrange`：列の中は `addedOrder` の順、各ゴミに `weekMark` を付ける）、週の印（`weekMark`）・読み上げ（`spokenWeeks`）・ルールの文（`describeRule`・`confirmationText`）・曜日の名前（`weekdayShort`・`weekdayLong`）。列ごとに独立した並びで、列をまたいだ行の情報は作らない。
- 依存：`messages`、`types`

### PrintSheetModel
- 場所：`src/domain/PrintSheetModel.ts`
- 責任：一覧表のタイトルの持ち主と、変更の番号。印刷の関数は画面から渡す。
- 依存：`printTitle`

### editorDraft
- 場所：`src/domain/editorDraft.ts`
- 責任：編集画面の下書き。`createAddDraft()` は曜日を選ばず、アイコンは最初の線画、色は最初の色、毎週で始める（GOM-1）。
- 依存：`types`、`validateDraft`

### printTitle
- 場所：`src/domain/printTitle.ts`
- 責任：タイトルの整え（改行・前後の空白を除く）と30文字の確かめ。
- 依存：`graphemes`、`types`

### model
- 場所：`src/domain/model/`
- 責任：型と記号の一覧（`types.ts`：曜日・アイコン43・色10・理由の記号・上限、`WeekdayItem`・`WeekdayColumn`）、下書きの確かめ（`validateDraft.ts`）、保存データの種類の読み取り（`parseGarbageTypes.ts`）、初期値の5種類（`defaults.ts`：燃えるゴミ 月・木 毎週、燃えないゴミ 金 第2・4週、プラスチック 水 毎週、資源ゴミ 火 毎週、古紙 土 第1・3週）、線画アイコンの対応（`icons.ts`）、絵文字（`emoji.ts`）、色の値と明るさの差（`colors.ts`）、見た目の文字数（`graphemes.ts`）。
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
- 場所：`src/i18n/messages.ts`（257行）。テストは `src/i18n/messages.test.ts`（197行：全鍵の日英、差し込みの名前、U2〜U4・GOM-1 の鍵と文、`print.titleLabel` の日本語の文）。
- 責任：日英の文言の表と差し込み（`formatMessage`）・並べ方（`joinList`）。見出しの鍵は `calendar.heading`・`print.heading`・`print.titleLabel`（どれも1か所でしか使わない。`api-documentation.md` の表）。追加ボタンの文言は `calendar.add`（「ゴミの種類を追加」）・`calendar.addLimit`、空のときの案内 `calendar.empty`（「「ゴミの種類を追加」から追加してください」）、上限の知らせ `calendar.limitNotice`。GOM-1 で `calendar.addFull` はなくなった。週の印の形は `weekMark.format`。

### detectLanguage
- 場所：`src/i18n/detectLanguage.ts`
- 責任：ブラウザの言語の並びの先頭が `ja` なら日本語、それ以外は英語。

### log
- 場所：`src/diagnostics/log.ts`
- 責任：`console.warn` に決まった項目だけを出す（記号の形でない値は捨てる）。

## スタイル

### app.css
- 場所：`src/styles/app.css`（1057行）
- 責任：すべてのスタイル。区切りの並びは `code-structure.md`。
- 見出し・欄（GOM-4 に関係）：`h1, h2, h3` の余白 0・行の高さ 1.3（43〜47行）、`.visually-hidden`（79〜89行）、`.card h2`（215〜219行：18px・太字・下 8px、768px 以上は 20px）、`.print-panel`（764〜768行：縦の flex、間 12px）、`.title-input`（774〜778行：縦の flex、間 4px）、`.title-input__label`（780〜782行：太字。label を消すと使われなくなる）、印刷では `.print-panel` を隠す。
- 曜日カレンダー（GOM-2 の前の記録。GOM-2 のあとは `architecture.md` の表）：
  - `.calendar-grid`（239〜243行）：grid、1列、間 0。768px 以上は `repeat(7, minmax(0, 1fr))`、間 8px（830〜833行）。`align-items` はなく、列は同じ高さに伸びる。
  - `.calendar-column`（245〜253行）：grid、`grid-template-columns: 48px 1fr`、`align-items: start`、間 8px、上下 8px の余白、上の線、`min-width: 0`。768px 以上は `grid-template-columns: 1fr`、左の線、左 8px の余白（835〜845行）。`grid-template-rows` と `align-content` はない。
  - `.calendar-column__day`（255〜259行）：16px・太字、`padding-top: 10px`（768px 以上は 0、中央そろえ：847〜850行）。
  - `.calendar-column__none`（261〜265行）：`padding-top: 10px`（768px 以上は 0、中央そろえ：852〜855行）。
  - `.calendar-column__items`（267〜274行）：`ul`、grid、間 4px、`min-width: 0`。
- 種類のバッジ：
  - `.type-badge`（278〜289行）：grid、間 2px、幅 100%、`min-height: 44px`、`padding: 4px 6px`、透明な 1px の枠、左そろえ。`grid-template-rows` はなく、週の印があると行が1つ増える。
  - `.type-badge__body`（299〜304行）：flex、`align-items: center`、間 8px。`.type-badge__name`（306〜309行）は `overflow-wrap: anywhere` で折り返す。
  - `.week-mark`（311〜318行）：`justify-self: start`、13px、背景 `--color-week-mark`、角丸 6px。
  - `.type-dot`（320〜331行）：28px の丸、`print-color-adjust: exact`。色は 338〜367行。
- 追加のボタン（GOM-1）：`.add-type`・`.add-type__button`・`.add-type__mark`・`.add-type__button:disabled`・`.add-type__reason`（638〜671行）。
- 画面の縦の並びは `.app__main`（201〜205行、grid、間 16px）。カード `.card`（207〜213行）、印刷の領域 `.print-panel`、768px 以上の上書き（805〜900行）、印刷（902〜1012行。`td` の `vertical-align: top` は 947〜952行、印刷のバッジは 958〜1000行付近）。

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
