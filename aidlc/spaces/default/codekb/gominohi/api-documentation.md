# API Documentation

## 外部の API

なし。サーバー・HTTP の API・外部のサービスはありません。`src/` では `fetch`・`XMLHttpRequest`・`WebSocket`・`navigator.sendBeacon` などを ESLint で禁止し（`eslint.config.js` 51〜101行）、CSP は `connect-src 'self'`（`vercel.json`）です。公開されるのは静的なファイルと `/third-party-licenses.txt` だけです。

## ブラウザの保存の形（localStorage）

- 鍵：`gominohi-calendar:settings`（`STORAGE_KEY`、`src/storage/SettingsStorage.ts`）
- 値：JSON。`schemaVersion` が `1`（`SCHEMA_VERSION`）。

```json
{
  "schemaVersion": 1,
  "garbageTypes": [
    {
      "id": "burnable",
      "name": "燃えるゴミ",
      "icon": "burnable",
      "color": "red",
      "rule": { "weekdays": ["mon", "thu"], "frequency": "every" },
      "addedOrder": 0
    },
    {
      "id": "non-burnable",
      "name": "燃えないゴミ",
      "icon": "non-burnable",
      "color": "gray",
      "rule": { "weekdays": ["fri"], "frequency": "nth", "weeks": [2, 4] },
      "addedOrder": 1
    }
  ],
  "language": "ja",
  "printTitle": "",
  "notices": [{ "noticeId": "sample-schedule", "dismissed": false }]
}
```

| 区分 | 形 | 決まり |
| --- | --- | --- |
| `garbageTypes` | 配列 | 20件まで。id・addedOrder は重ならない。1曜日に5件まで。名前は前後の空白を除いて1〜20文字（見た目の文字）、改行なし。`icon` は43個の記号、`color` は10個の記号。`frequency` が `nth` のときだけ `weeks`（1〜5）を持つ |
| `language` | `"ja"`／`"en"`／`null` | `null` はブラウザの言語に任せる |
| `printTitle` | 文字列 | 整えて30文字まで |
| `notices` | 配列 | 知らない `noticeId` は読み飛ばす |

- 読めない（JSON でない・版の番号がない・区分の形が違う・決まりに合わない）ときは初期値で開き、保護中にする（書くのは利用者が保存したときだけ）。
- `schemaVersion` が今より大きいときは読み取り専用（`NEWER_VERSION_READ_ONLY`）。
- 書くときは、読み込んだときの知らない項目（最上位・種類の中・`rule` の中・`notices` の項目）を書き戻す。
- 版を上げるときの変換の表 `MIGRATIONS` は、まだ空です。

GOM-1・GOM-2 はこの形を変えていません。GOM-4（見出しの文字だけ）も変えない見込みです。

## 決まりの層の窓口

### `GarbageCatalog`（`src/domain/GarbageCatalog.ts`）

| メソッド | 返り値 | 内容 |
| --- | --- | --- |
| `list()` | `GarbageType[]` | 追加した順の写し |
| `limits()` | `CatalogLimits` | 件数・上限（20・5）・曜日ごとの件数 |
| `canAdd()` | `Result` | 追加の画面を開けるか。種類が20なら `TYPE_LIMIT`。曜日のいっぱいは保存のときに確かめる（GOM-1 で `canAddTo(weekday)` から変わった） |
| `validate(draft, editingId?)` | `Result` | `validateDraft` を呼ぶ |
| `add(draft)` | `Result<string>` | 確かめて足し、新しい id を返す |
| `update(id, draft)` | `Result` | 確かめて置き換える（追加した順は変えない） |
| `remove(id)` | `Result` | ないときは `TYPE_NOT_FOUND` |
| `resetToDefaults(language)` | `Result` | 初期値の5種類 |
| `loadSection(value)` | `Result` | 保存データの区分を読む |

### 確かめの理由の記号（`REASON_CODES`、`src/domain/model/types.ts`）

確かめの順（`VALIDATION_ORDER`）：`TYPE_LIMIT` → `NAME_EMPTY` → `NAME_TOO_LONG` → `ICON_UNKNOWN` → `COLOR_UNKNOWN` → `WEEKDAY_NONE` → `RULE_MIXED` → `WEEK_NONE` → `WEEK_OUT_OF_RANGE` → `WEEKDAY_FULL`。最初の記号を `code`、すべてを `codes` に入れ、`WEEKDAY_FULL` のときは `params.weekdays` にいっぱいの曜日を入れます。保存・読み込みの記号（`STORAGE_UNAVAILABLE`、`WRITE_FAILED`、`DATA_UNPARSABLE`、`VERSION_UNKNOWN`、`SHAPE_INVALID`、`CONTENT_INVALID`、`NEWER_VERSION_READ_ONLY`）もここにあり、画面の文は `messages.ts` の `error.<記号>` です。

### `WeeklyArrangement`（`src/domain/WeeklyArrangement.ts`）

| 関数 | 返り値 | 内容 |
| --- | --- | --- |
| `arrange(types, language)` | `WeekdayColumn[]` | 月〜日の7列。列の中は `addedOrder` の順。各 `WeekdayItem` は `typeId`・`name`・`icon`・`color`・`weekMark`（53〜67行） |
| `weekMark(weeks, language)` | `string \| null` | 第N週の印（例：「[第2・4週]」、英語「[2nd & 4th]」）。毎週なら `null`。1〜5の外の週は捨てる |
| `spokenWeeks(weeks, language)` | `string` | 読み上げ用の週（例：「第2・第4週、」）。毎週なら空 |
| `describeRule(rule, language)` | `string` | ルールの表示文（「毎週 月・水・金曜日」「[第2・4週] 金曜日」） |
| `confirmationText(rule, language)` | `string` | 編集画面の確認の文 |
| `weekdayShort`・`weekdayLong` | `string` | 曜日の短い名前（「月」）と長い名前（「月曜日」） |

`WeekdayItem` と `WeekdayColumn` の型は `src/domain/model/types.ts`（97〜108行）。列をまたいだ行の情報（n 番目のゴミなど）は持っていません。

### そのほかの窓口

| 窓口 | 主な関数 |
| --- | --- |
| `editorDraft.ts` | `createAddDraft()`（**曜日を選ばない状態**で始める。GOM-1）、`createEditDraft(type)`、`setFrequency`、`toggleWeek`、`toggleWeekday`、`toGarbageTypeDraft`、`isDraftDirty` |
| `PrintSheetModel.ts` | `title()`、`revision()`、`setTitle()`、`clearTitle()`、`loadSection()`、`print()` |
| `SettingsStorage.ts` | `load()`、`register()`、`save(section, value)`、`saveAll()`、`reportUnreadable()`、`status()` |
| `Localization.ts` | `current()`、`setLanguage()`、`text()`、`messageFor(code, params)`、`defaultTypeNames()`、`loadSection()`、`sectionValue()` |

## 画面の部品の窓口（曜日カレンダーと追加に関係するもの）

| 部品 | props | 備考 |
| --- | --- | --- |
| `WeekdayCalendar` | `columns`、`language`、`types?`、`onEdit(typeId, weekday)` | `section.card.calendar`（`data-testid="weekday-calendar"`、`aria-labelledby="calendar-heading"`、見出し `h2#calendar-heading`「曜日カレンダー」＝`calendar.heading`。GOM-4 で消す見込み）。各列は `div.calendar-column`（`role="group"`、`data-testid="calendar-column-<曜日>"`）。GOM-1 で `onAdd`・`addState` と `AddState` の export はなくなった |
| `TypeBadge` | `item`、`weekday`、`weeks`、`language`、`variant?: 'screen' \| 'print'`、`onEdit?` | 画面では `button.type-badge`（`data-testid="type-badge-<id>"`、`data-type-id`、読み上げ名 `badge.label`）、印刷または `onEdit` なしでは `div.type-badge.type-badge--print`。中身は共通の `BadgeContent`（色の丸＋名前 → 週の印。印のないときは見えない空き `week-mark--empty`。GOM-2） |
| `TypeDot` | `icon`、`color` | `span.type-dot.type-dot--<色>`（28px の丸）。線画は 18px の svg、絵文字は `span.type-dot__emoji` |
| `AddTypeButton` | `language`、`disabled`、`onAdd()` | `div.add-type` の中に `button.button.add-type__button`（`data-testid="add-type"`、読み上げ名「ゴミの種類を追加」）。`disabled` のときは理由 `span#add-type-reason`（`data-testid="add-type-reason"`、「種類は20までです」）を `aria-describedby` で結ぶ |
| `PrintSheet` | `columns`、`title`、`siteUrl`、`language` | 印刷用の `table.print-sheet__table`（見出しの行に曜日、本体はゴミの順番ごとの行に7つの `td`。GOM-2）。バッジは `variant="print"`。印刷の見出しは `p.print-sheet__title`（`print-title`）で、画面の `PrintPanel` の見出しとは別 |
| `TypeEditor` | `{ mode: 'add' }` か `{ mode: 'edit'; type }`、`language`、`onSave(draft)`、`onDelete?(id)`、`messageFor`、`onClose` | GOM-1 で add の `weekday` はなくなった |
| `PrintPanel` | `language`、`title`、`titleRevision`、`onSaveTitle(text) → SaveTitleOutcome`、`onPrint` | `section.card.print-panel`（`aria-labelledby="print-heading"`）、見出し `h2#print-heading`「印刷」＝`print.heading`（GOM-4 で「タイトル（任意・３０文字まで）」にする見込み）。`TITLE_SAVE_DELAY_MS`（500）と `SaveTitleOutcome` を export |
| `TitleInput` | `value`、`language`、`onChange(value, composing)`、`onBlur` | `div.title-input` の中に `label.title-input__label`（`htmlFor` で欄と結ぶ、`print.titleLabel`。GOM-4 で消す見込み）、`input.title-input__control`（`data-testid="title-input"`、`aria-describedby` で文字数）、`span.title-input__count`（`title-count`、`print.titleCount`）。30文字（`TITLE_MAX_LENGTH`）は見た目の文字で切り、変換中は切らない |
| `CalendarScreen` | `store`、`siteUrl`、`browserLanguages?` | 画面全体 |

### 見出しの文言の鍵（GOM-4 に関係）

| 鍵 | ja | en | 使う所 |
| --- | --- | --- | --- |
| `calendar.heading` | 曜日カレンダー | Weekly calendar | `WeekdayCalendar.tsx` 24行だけ |
| `print.heading` | 印刷 | Print | `PrintPanel.tsx` 117行だけ |
| `print.titleLabel` | タイトル（任意・30文字まで） | Title (optional, up to 30 characters) | `TitleInput.tsx` 28行だけ。`messages.test.ts` 163・173行が鍵と日本語の文を確かめる |

`messages.test.ts` は「すべての鍵に日英がある」「差し込みの名前が日英でそろう」を全体で確かめるので、鍵を消す・文を変えるときも日英の両方をそろえる。

部品の一覧と全体の責任は `component-inventory.md` にまとめています。
