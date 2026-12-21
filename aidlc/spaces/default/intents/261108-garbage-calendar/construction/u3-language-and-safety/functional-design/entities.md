# データの形（entities） — U3 言語と設定の守り（u3-language-and-safety）

参照：`inception/contract-design/contract-summary.md`（C3 の SavedSettings、C1 の各部品の窓口）、U1 の `construction/u1-walking-skeleton/functional-design/entities.md`。

保存の形（`schemaVersion: 1`）は変えません。U3 は、すでにある区分に値を入れて読むだけです。

## 保存する値

| 区分 | 値 | U3 での使い方 |
| --- | --- | --- |
| `language` | `ja` \| `en` \| `null` | 利用者が選んだ言語。`null` か値なしは「選んでいない」で、ブラウザの言語で決める。選んだときだけ書く（BR1.1・BR1.3） |
| `notices` | `[{ noticeId: 'sample-schedule', dismissed: boolean }]` | 案内を閉じたか。種類の保存か × で `true`、最初の状態に戻すで `false`（BR3.2・BR4.2） |
| `garbageTypes` | U1・U2 のまま | 最初の状態に戻すで初期の5種類（今の言語の名前） |
| `printTitle` | U4 のまま | 最初の状態に戻すで空 |

## 画面の中だけの値（保存しない）

### DisplayLanguage（Localization が持つ）

| 項目 | 型 | 説明 |
| --- | --- | --- |
| display | `ja` \| `en` | 今の表示の言語。保存された値、なければブラウザの言語で決める |
| saved | `ja` \| `en` \| `null` | 区分として保存する値。ブラウザの言語で決めただけなら `null` のまま |

### BrowserLanguages（ブラウザから読む値）

| 項目 | 型 | 説明 |
| --- | --- | --- |
| languages | 文字列の並び（空のこともある） | `navigator.languages`。なければ `navigator.language` の1つだけ。どちらもなければ空 |

判定（`detectLanguage`）は、並びの先頭が `ja` か `ja-` で始まる（大文字小文字を区別しない）なら `ja`、それ以外（空を含む）は `en`（BR1.1）。

### StorageStatus（SettingsStorage が持つ。C1 の status）

| 項目 | 型 | 説明 |
| --- | --- | --- |
| available | boolean | 保存領域が使えるか。開いたときに使えなければ false。途中の書き込みの失敗では変えない |
| unreadable | boolean | 開いたときに読み込めなかったか（読み込み・区分の確かめ） |
| protected | boolean | 保護中か。unreadable になったら true、書き込みが1回成功したら false（BR2.1・BR2.2） |
| readOnly | boolean | 新しい版の設定を読んだか。抜けない（U1 の BR4.4） |

### NoticeCards（CalendarScreen が持つ）

| 項目 | 型 | 説明 |
| --- | --- | --- |
| storageWarning | `hidden` \| `shown` \| `dismissed` | 保存できない警告 |
| loadWarning | `hidden` \| `shown` \| `dismissed` | 読み込めなかった警告 |
| newerWarning | `hidden` \| `shown` \| `dismissed` | 新しい版の警告 |
| sampleSchedule | boolean | 案内を出すか（`notices` の `dismissed` の逆） |

`dismissed` は画面の中だけの値で、書かない（BR3.3）。流れ E で同じ失敗がまた起きたら `shown` に戻す。

## まとめ

- 新しい保存の項目はありません。
- 新しい理由の記号もありません（`LANGUAGE_UNKNOWN`・`STORAGE_UNAVAILABLE`・`WRITE_FAILED`・`NEWER_VERSION_READ_ONLY` は C1 にあります）。

## Assumptions & Open Questions

- [assumption] `navigator.languages` は、どの対象ブラウザでも、好みの順に並んでいる。
