# データの形（entities） — U1 最小版（u1-walking-skeleton）

参照：部品の設計 `inception/domain-design/components.md`、約束 `inception/contract-design/contract-summary.md`（C1・C2）、要件 `inception/requirements-analysis/requirements.md`、回答 `construction/u1-walking-skeleton/functional-design/functional-design-questions.md`。

技術に依存しない形で書きます。下の YAML が正本です。

```yaml
entities:
  - name: GarbageType
    owner: GarbageCatalog
    description: ゴミの種類1つと、その収集ルール
    attributes:
      - { name: id, type: string, required: true, unique: true, description: "種類を見分ける記号。初期値の5種類は固定の記号、後から足す種類は重ならない記号を作る" }
      - { name: name, type: string, required: true, min: 1, max: 20, description: "前後の空白を除いて数える。改行は持たない。利用者の文字として扱い、翻訳しない" }
      - { name: icon, type: enum, required: true, allowed: "用意したアイコンの記号（U1 は初期値の5つ：burnable, non-burnable, plastic, recyclable, paper）" }
      - { name: color, type: enum, required: true, allowed: [red, brown, ochre, green, teal, blue, indigo, purple, pink, gray] }
      - { name: rule, type: CollectionRule, required: true }
      - { name: addedOrder, type: integer, required: true, min: 0, unique: true, description: "追加した順。曜日の中の並びに使う" }
    constraints:
      - 種類の数は0〜20
      - 1つの曜日に出る種類は5まで
      - 同じ名前の種類は許す
    relationships:
      - { to: CollectionRule, cardinality: "1 対 1", direction: "GarbageType が持つ" }

  - name: CollectionRule
    owner: GarbageCatalog
    description: 種類の収集ルール（値。単独では存在しない）
    attributes:
      - { name: weekdays, type: "set of enum", required: true, allowed: [mon, tue, wed, thu, fri, sat, sun], min: 1 }
      - { name: frequency, type: enum, required: true, allowed: [every, nth] }
      - { name: weeks, type: "set of integer", required: false, allowed: [1, 2, 3, 4, 5], description: "frequency が nth のとき1つ以上。every のときは持たない" }

  - name: SavedSettings
    owner: SettingsStorage
    description: ブラウザの保存領域の1つの場所（storageKey は gominohi-calendar:settings）に入れる設定のまとまり（C2、schemaVersion 1）
    attributes:
      - { name: schemaVersion, type: integer, required: true, default: 1 }
      - { name: garbageTypes, type: "list of GarbageType", required: true, min: 0, max: 20 }
      - { name: language, type: enum, required: true, allowed: [ja, en, null], default: null, description: "null は利用者が選んでいない" }
      - { name: printTitle, type: string, required: true, min: 0, max: 30, default: "" }
      - { name: notices, type: "list of NoticeState", required: true, default: "[{ noticeId: sample-schedule, dismissed: false }]" }
      - { name: unknownFields, type: "map", required: false, description: "読み込んだが知らない区分・項目。保存のときにそのまま書き戻す（保存データの中の名前ではなく、写しの中の扱い）" }
    relationships:
      - { to: GarbageType, cardinality: "1 対 0〜20", direction: "SavedSettings が含む" }
      - { to: NoticeState, cardinality: "1 対 0以上", direction: "SavedSettings が含む" }

  - name: NoticeState
    owner: CalendarScreen
    description: 案内ごとの閉じたかどうか。U1 は値を持って保存するだけで、案内は出さない（案内は U3）
    attributes:
      - { name: noticeId, type: string, required: true, allowed: [sample-schedule] }
      - { name: dismissed, type: boolean, required: true, default: false }

  - name: StorageState
    owner: SettingsStorage
    description: 保存領域の状態（画面の中だけ。保存しない）
    attributes:
      - { name: loadStatus, type: enum, required: true, allowed: [ok, missing, unreadable, newer, unavailable] }
      - { name: available, type: boolean, required: true }
      - { name: readOnly, type: boolean, required: true, description: "新しい版のデータを読んだときだけ true。抜けない" }
      - { name: lastSaveResult, type: enum, required: false, allowed: [saved, failed] }

  - name: WeekdayColumn
    owner: WeeklyArrangement
    description: 曜日1つ分の表示の並び（計算した結果。保存しない）
    attributes:
      - { name: weekday, type: enum, required: true, allowed: [mon, tue, wed, thu, fri, sat, sun] }
      - { name: items, type: "list of { typeId, name, icon, color, weekMark | null }", required: true, max: 5, description: "追加した順。空なら「なし」と表示する" }
```

## 初期値の5種類（FR1.1・FR1.2）

| id | 名前（ja / en） | icon | color | 収集ルール | addedOrder |
|---|---|---|---|---|---|
| burnable | 燃えるゴミ / Burnable | burnable | red | 毎週 月・木 | 0 |
| non-burnable | 燃えないゴミ / Non-burnable | non-burnable | gray | 第2・4週 金 | 1 |
| plastic | プラスチック / Plastic | plastic | blue | 毎週 水 | 2 |
| recyclable | 資源ゴミ（びん・缶・ペットボトル） / Recyclables | recyclable | teal | 毎週 火 | 3 |
| paper | 古紙 / Paper | paper | brown | 第1・3週 土 | 4 |

名前は、初期値を入れるときの表示の言語のものを入れます。入れたあとは利用者の名前として扱い、言語を切り替えても変えません（FR9.4a）。

## まとめ

- 利用者が持つデータは、種類（GarbageType と CollectionRule）、言語、タイトル、案内の状態だけです。住所や名前などの個人を特定できる項目はありません（NFR5、project.md の決まり）。
- 保存は SavedSettings の1つの場所だけです。StorageState と WeekdayColumn は画面の中で計算する値で、保存しません。
- 色の記号と実際の色の値（`design-system-mapping.md`）の対応は、画面の部品が持ちます。

## Assumptions & Open Questions

- [assumption] 色の記号は `design-system-mapping.md` の10色の並び順に、red, brown, ochre, green, teal, blue, indigo, purple, pink, gray とする。初期値の色の割り当ては上の表のとおりとする（どの色も白い文字との明るさの差が 4.5:1 以上）。
- [assumption] アイコンの記号は U1 では初期値の5つだけを決める。実際の絵（素材）と、残りのアイコンの記号は U2 で決める（C2 の Open questions）。U1 の絵は、許諾に問題のない素材を使い、出どころを記録する。
