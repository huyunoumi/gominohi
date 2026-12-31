# 実装のまとめ：追加ボタンを1つにする（GOM-1）

## 作業のブランチ

- `main` を最新にし（`git pull --ff-only origin main`：すでに最新）、`feature/single-add-button` を切りました。コミット・プッシュはしていません。

## 作ったファイル

| ファイル | 内容 |
| --- | --- |
| `src/ui/AddTypeButton.tsx` | 「＋ ゴミの種類を追加」の横長のボタン。記号「＋」は読み上げで隠す。種類が20のときは押せず、理由「種類は20までです」を見える文字で添えて `aria-describedby` でつなぐ。`data-testid="add-type"`・理由は `data-testid="add-type-reason"` |
| `src/ui/AddTypeButton.test.tsx` | 記号と文字・読み上げの名前（日本語・英語）・押したとき・押せないときと理由のつなぎ（4件） |

## 直したファイル

| ファイル | 内容 |
| --- | --- |
| `src/domain/editorDraft.ts` | `createAddDraft()` を引数なしにし、曜日を選ばない下書き（`weekdays: []`）を返す |
| `src/domain/GarbageCatalog.ts` | 曜日ごとの `canAddTo(weekday)` を消し、`canAdd()`（20種類のときだけ `TYPE_LIMIT`）を足す。曜日のいっぱい（`WEEKDAY_FULL`）は今までどおり `add` の確かめで断る |
| `src/i18n/messages.ts` | `calendar.add` を「ゴミの種類を追加」／"Add garbage type" に。`calendar.addFull` を削除。`calendar.empty` を新しいボタンを指す文に |
| `src/ui/WeekdayCalendar.tsx` | 曜日の列の中の `AddButton`・`onAdd`・`addState`・`AddState` を削除 |
| `src/ui/TypeEditor.tsx` | `mode: 'add'` から `weekday` をなくし、`createAddDraft()` を使う |
| `src/ui/CalendarScreen.tsx` | `WeekdayCalendar` と `PrintPanel` の間に `AddTypeButton` を置く（押せないのは `atLimit` のとき）。`EditTarget`・`FocusTarget` の `add` から曜日をなくし、閉じたあと・削除のあとの戻し先は `add-type`。`openAdd()` は `catalog.canAdd()` が ok のときだけ開く |
| `src/styles/app.css` | `.calendar-column__add`・`.add-button` の指定を、新しい `.add-type` の指定に置き換え。`.screen-only` の中に置くので印刷には出ない |
| `src/domain/editorDraft.test.ts`・`src/domain/GarbageCatalog.test.ts`・`src/i18n/messages.test.ts`・`src/ui/WeekdayCalendar.test.tsx`・`src/ui/TypeEditor.test.tsx`・`src/ui/CalendarScreen.test.tsx`・`src/ui/ScheduleInput.test.tsx` | 要件ごとのテストを足し、曜日ごとの［＋］についてのテストを置き換え |
| `e2e/u2-type-customization.spec.ts` | 流れ1・2・4・5を `add-type` を押して画面で曜日を選ぶ形に。流れ2の「5種類の曜日の［＋］が押せない」は「保存のときに案内が出て、ほかの曜日なら入る」に置き換え。流れ1の印刷の見た目で追加ボタンが写らないことを確かめる1行を足した |

保存の形（`SettingsStorage`・`schemaVersion`）には触れていません（NFR3）。

## 主な決めごと

- **ボタンの置き場所**：`WeekdayCalendar` の領域（`region`）の外、`PrintPanel` の前に置きました。曜日カレンダーの領域の中に入れないので、列の中のボタンはゴミのボタンだけになります（FR1.1・FR1.2）。
- **押せなくする条件**：種類が20のときだけ（FR3.1）。5種類ある曜日は、追加の画面で選んで保存したときに `WEEKDAY_FULL` の文（「〇曜日はすでに5種類あります」）で断ります（FR3.2）。これは既存の `validateDraft` の確かめをそのまま使っています。
- **追加の画面の曜日**：最初はどれも選ばれていない状態で開きます（FR2.1）。そのまま保存すると既存の `WEEKDAY_NONE`（「曜日を選んでください」）が出て、曜日の欄を指し、保存しません（FR2.2）。
- **追加したあとのフォーカス**：追加した種類のゴミのボタンのうち、いちばん前の曜日の列のものを指します（以前は押した曜日の列のもの）。ボタンが見つからなければ追加のボタンを指します。
- **理由の文の id**：画面に追加のボタンは1つだけなので、理由の文の id は固定の `add-type-reason` にしました。

## TDD の記録（Red → Green → Refactor）

| 層 | Red（失敗の記録） | Green | Refactor |
| --- | --- | --- | --- |
| 処理（下書き・目録） | `npx vitest run src/domain/editorDraft.test.ts src/domain/GarbageCatalog.test.ts` → 6件失敗（`catalog.canAdd is not a function` ×5、`createAddDraft()` の `weekdays` が `[undefined]`）。FR2.2 のテストは既存の `validateDraft` を固定するもので、最初から通った | 同じコマンドと `ScheduleInput.test.tsx` で33件成功 | 使われていない取り込みはなし（`Weekday`・`PER_WEEKDAY_MAX`・`countOn` は `limits` で使用中） |
| 文言 | `npx vitest run src/i18n/messages.test.ts` → 3件失敗（`calendar.add` が `{weekday}にゴミを追加`、`calendar.addFull` が残っている、`calendar.empty` が古い文） | 91件成功 | なし |
| 画面部品 | `npx vitest run src/ui/AddTypeButton.test.tsx src/ui/WeekdayCalendar.test.tsx src/ui/TypeEditor.test.tsx src/ui/CalendarScreen.test.tsx` → AddTypeButton は部品がなく読み込み失敗、CalendarScreen 53件・TypeEditor 11件が失敗（主な理由は `catalog.canAddTo is not a function`：処理の層で先に消したため）。WeekdayCalendar の新しいテストは、`onAdd` を渡さない描き方なので Red の段階でも通った（列の中にボタンがないことを守るテスト） | 8ファイル201件成功 | 古い［＋］の注釈・型・スタイルの名残がないことを検索で確認。型チェック・静的チェックも通過。Prettier で変更したファイルを整形 |

## 全体の確かめ（Step 12）

| コマンド | 終了コード | 結果 |
| --- | --- | --- |
| `npm run format:check` | 0 | すべて整形どおり |
| `npm run lint` | 0 | 指摘なし |
| `npm run typecheck` | 0 | 誤りなし |
| `npm run test:unit` | 0 | 41ファイル・525件成功（変更前は40ファイル・514件） |
| `npm run test:coverage` | 0 | 338件成功。行カバレッジ 99.24%（下限 80%） |
| `npm run build` | 0 | 成功 |
| `npm run size` | 0 | 合計 88.44 KB（gzip）／上限 200 KB |
| `npm run test:e2e` | 0 | 43件成功・1件飛ばし（`u1-walking-skeleton.spec.ts` の PDF の確かめは Chromium だけ、という既存の設定） |

行カバレッジ 80%・大きさ 200KB の上限、静的チェック・型チェックの決まりは変えていません。

## 書いたが動かしていないテスト

- ありません。

## 計画との違い

- **通しのテストの最初の実行**：Step 11 で `npx playwright test e2e/u2-type-customization.spec.ts` を4並列で動かしたとき、WebKit の流れ1・流れ4が30秒の時間切れで落ちました（通った WebKit のテストも約30秒かかっており、WebKit の起動が遅かったためと見ています。失敗時の画面の写しでは、追加のボタンは正しく1つだけ、曜日カレンダーと印刷の間に出ていました）。WebKit だけを1並列で動かし直すと5件とも約1秒で通り、Step 12 の `npm run test:e2e`（4並列）でも全部通りました。テストや設定は変えていません。
- **既存テストの書き換え**：`GarbageCatalog.test.ts` の `canAddTo` を使っていた既存のテスト4件を、`canAdd()` と `add` の結果で確かめる形に直しました（`canAddTo` を消すため。計画の Step 4「型の定義も合わせる」に含まれるものとして扱いました）。`TypeEditor.test.tsx` の削除のあとのフォーカスのテストは、戻し先を `add-type` に直しました。
- **追加したあとのフォーカス**：計画には書いていませんが、追加の画面に曜日がなくなったため、追加したゴミのうちいちばん前の曜日の列のものを指すようにしました（上の「主な決めごと」）。
- それ以外は計画どおりです。
