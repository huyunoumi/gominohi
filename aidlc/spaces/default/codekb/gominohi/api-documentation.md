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

GOM-1 はこの形を変えない見込みです。

## 決まりの層の窓口

### `GarbageCatalog`（`src/domain/GarbageCatalog.ts`）

| メソッド | 返り値 | 内容 |
| --- | --- | --- |
| `list()` | `GarbageType[]` | 追加した順の写し |
| `limits()` | `CatalogLimits` | 件数・上限（20・5）・曜日ごとの件数 |
| `canAddTo(weekday)` | `Result` | 20件なら `TYPE_LIMIT`、その曜日が5件なら `WEEKDAY_FULL`。今は曜日の［＋］を押せるかの判断にだけ使う |
| `validate(draft, editingId?)` | `Result` | `validateDraft` を呼ぶ |
| `add(draft)` | `Result<string>` | 確かめて足し、新しい id を返す |
| `update(id, draft)` | `Result` | 確かめて置き換える（追加した順は変えない） |
| `remove(id)` | `Result` | ないときは `TYPE_NOT_FOUND` |
| `resetToDefaults(language)` | `Result` | 初期値の5種類 |
| `loadSection(value)` | `Result` | 保存データの区分を読む |

### 確かめの理由の記号（`REASON_CODES`、`src/domain/model/types.ts`）

確かめの順（`VALIDATION_ORDER`）：`TYPE_LIMIT` → `NAME_EMPTY` → `NAME_TOO_LONG` → `ICON_UNKNOWN` → `COLOR_UNKNOWN` → `WEEKDAY_NONE` → `RULE_MIXED` → `WEEK_NONE` → `WEEK_OUT_OF_RANGE` → `WEEKDAY_FULL`。最初の記号を `code`、すべてを `codes` に入れ、`WEEKDAY_FULL` のときは `params.weekdays` にいっぱいの曜日を入れます。保存・読み込みの記号（`STORAGE_UNAVAILABLE`、`WRITE_FAILED`、`DATA_UNPARSABLE`、`VERSION_UNKNOWN`、`SHAPE_INVALID`、`CONTENT_INVALID`、`NEWER_VERSION_READ_ONLY`）もここにあり、画面の文は `messages.ts` の `error.<記号>` です。

### そのほかの窓口

| 窓口 | 主な関数 |
| --- | --- |
| `WeeklyArrangement.ts` | `arrange(types, language)` → 7曜日の列、`weekMark`、`spokenWeeks`、`describeRule`、`confirmationText`、`weekdayShort`、`weekdayLong` |
| `editorDraft.ts` | `createAddDraft(weekday)`（**曜日を1つ選んだ状態**で始める）、`createEditDraft(type)`、`setFrequency`、`toggleWeek`、`toggleWeekday`、`toGarbageTypeDraft`、`isDraftDirty` |
| `PrintSheetModel.ts` | `title()`、`revision()`、`setTitle()`、`clearTitle()`、`loadSection()`、`print()` |
| `SettingsStorage.ts` | `load()`、`register()`、`save(section, value)`、`saveAll()`、`reportUnreadable()`、`status()` |
| `Localization.ts` | `current()`、`setLanguage()`、`text()`、`messageFor(code, params)`、`defaultTypeNames()`、`loadSection()`、`sectionValue()` |

## 画面の部品の窓口（GOM-1 に関係するもの）

| 部品 | props | 備考 |
| --- | --- | --- |
| `WeekdayCalendar` | `columns`、`language`、`types?`、`onEdit(typeId, weekday)`、`onAdd?(weekday)`、`addState?(weekday) → 'ok' \| 'limit' \| 'full'` | `onAdd` を渡すと各曜日に［＋］（`data-testid="add-<曜日>"`）を出す。`AddState` 型を export |
| `TypeEditor` | `{ mode: 'add'; weekday }` か `{ mode: 'edit'; type; weekday? }`、`language`、`onSave(draft)`、`onDelete?(id)`、`messageFor`、`onClose` | add は曜日が必須 |
| `PrintPanel` | `language`、`title`、`titleRevision`、`onSaveTitle(text) → SaveTitleOutcome`、`onPrint` | `section.card.print-panel`、見出し「印刷」 |
| `CalendarScreen` | `store`、`siteUrl`、`browserLanguages?` | 画面全体 |

部品の一覧と全体の責任は `component-inventory.md` にまとめています。
