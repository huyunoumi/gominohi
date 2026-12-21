# データの形（entities） — U2 種類のカスタマイズ（u2-type-customization）

参照：
- 約束 `inception/contract-design/contract-summary.md`（C1・C2）
- U1 のデータの形 `construction/u1-walking-skeleton/functional-design/entities.md`
- 画面の詳しいデザイン `inception/refined-mockups/mockups.md`（用意するアイコン）
- 回答 `construction/u2-type-customization/functional-design/functional-design-questions.md`（Q1〜Q3 すべて A）

U2 は、保存の形（C2 の SavedSettings、schemaVersion 1）を変えません。変えるのは、`icon` に入れてよい記号の一覧を広げることだけです。U1 の5つの記号はそのまま使えます。値の範囲を広げるので、U1 だけの版は U2 の新しい記号を読めません。それでも版の番号は上げません。U1 だけの版は一度も公開せず、戻す先が U2 以降の版に限られるためです（rules.md の BR6.4・BR6.5）。

下の YAML が正本です。

```yaml
entities:
  - name: PreparedIcon
    description: 用意した線画のアイコン。並びは編集画面の一覧の順（Q1：A）
    attributes:
      - { name: code, type: string, required: true, unique: true, description: "保存に使う記号" }
      - { name: order, type: integer, required: true, unique: true, min: 1, max: 13 }
      - { name: motif, type: string, required: true, description: "絵柄（画面では読み上げない）" }
      - { name: source, type: string, required: true, description: "素材の出どころ。Tabler Icons（MIT ライセンス）" }
    constraints:
      - 13個ちょうど。順の1番（trash）が新しい種類の初期値
      - U1 の記号 burnable・non-burnable・plastic・recyclable・paper を必ず含む
    values:
      - { order: 1, code: trash, motif: ごみ箱 }
      - { order: 2, code: burnable, motif: 炎 }
      - { order: 3, code: plastic, motif: ペットボトル }
      - { order: 4, code: recyclable, motif: リサイクルの印 }
      - { order: 5, code: glass, motif: ビン（グラス） }
      - { order: 6, code: non-burnable, motif: "×の付いたごみ箱（缶・燃えないゴミ）" }
      - { order: 7, code: paper, motif: 新聞 }
      - { order: 8, code: cardboard, motif: 段ボール（箱） }
      - { order: 9, code: battery, motif: 電池 }
      - { order: 10, code: bulb, motif: 電球 }
      - { order: 11, code: clothes, motif: 服 }
      - { order: 12, code: leaf, motif: 葉 }
      - { order: 13, code: hazard, motif: 注意の三角 }

  - name: EmojiChoice
    description: 用意した絵文字。一覧から選ぶだけで、自由には入力できない（Q2：A）
    attributes:
      - { name: code, type: string, required: true, unique: true, description: "保存に使う記号。emoji- で始まる" }
      - { name: char, type: string, required: true, unique: true, description: "表示する絵文字。見た目は端末の文字に任せる" }
      - { name: order, type: integer, required: true, unique: true, min: 1, max: 30 }
    constraints:
      - 30個ちょうど
      - 保存には code だけを入れ、絵文字の文字そのものは入れない
    values:
      - { order: 1, code: emoji-fire, char: "🔥" }
      - { order: 2, code: emoji-wastebasket, char: "🗑️" }
      - { order: 3, code: emoji-recycle, char: "♻️" }
      - { order: 4, code: emoji-newspaper, char: "📰" }
      - { order: 5, code: emoji-lotion-bottle, char: "🧴" }
      - { order: 6, code: emoji-canned-food, char: "🥫" }
      - { order: 7, code: emoji-bottle, char: "🍾" }
      - { order: 8, code: emoji-package, char: "📦" }
      - { order: 9, code: emoji-battery, char: "🔋" }
      - { order: 10, code: emoji-bulb, char: "💡" }
      - { order: 11, code: emoji-tshirt, char: "👕" }
      - { order: 12, code: emoji-herb, char: "🌿" }
      - { order: 13, code: emoji-warning, char: "⚠️" }
      - { order: 14, code: emoji-broom, char: "🧹" }
      - { order: 15, code: emoji-oil-drum, char: "🛢️" }
      - { order: 16, code: emoji-seedling, char: "🌱" }
      - { order: 17, code: emoji-cup, char: "🥤" }
      - { order: 18, code: emoji-sake, char: "🍶" }
      - { order: 19, code: emoji-toilet-paper, char: "🧻" }
      - { order: 20, code: emoji-sponge, char: "🧽" }
      - { order: 21, code: emoji-basket, char: "🧺" }
      - { order: 22, code: emoji-sneaker, char: "👟" }
      - { order: 23, code: emoji-teddy-bear, char: "🧸" }
      - { order: 24, code: emoji-tv, char: "📺" }
      - { order: 25, code: emoji-laptop, char: "💻" }
      - { order: 26, code: emoji-phone, char: "📱" }
      - { order: 27, code: emoji-couch, char: "🛋️" }
      - { order: 28, code: emoji-bed, char: "🛏️" }
      - { order: 29, code: emoji-pan, char: "🍳" }
      - { order: 30, code: emoji-tree, char: "🌳" }

  - name: GarbageType
    description: U1 と同じ形（C2）。U2 で変わるのは icon の取りうる値だけ
    attributes:
      - { name: id, type: string, required: true, unique: true, description: "追加のときに新しく作る。ほかの種類と重ならない" }
      - { name: name, type: string, required: true, min: 1, max: 20, description: "前後の空白を除いた見た目の文字数" }
      - { name: icon, type: enum, required: true, allowed: "PreparedIcon.code（13個）または EmojiChoice.code（30個）" }
      - { name: color, type: enum, required: true, allowed: "red, brown, ochre, green, teal, blue, indigo, purple, pink, gray（U1 と同じ10色）" }
      - { name: rule, type: CollectionRule, required: true }
      - { name: addedOrder, type: integer, required: true, unique: true, description: "追加した順。削除しても振り直さない" }

  - name: CollectionRule
    description: U1 と同じ形（C2）
    attributes:
      - { name: weekdays, type: "list of weekday", required: true, min: 1, allowed: "mon, tue, wed, thu, fri, sat, sun" }
      - { name: frequency, type: enum, required: true, allowed: "every, nth" }
      - { name: weeks, type: "list of integer", required: "frequency が nth のとき", min: 1, allowed: "1〜5", description: "every のときは持たない" }

  - name: EditorDraft
    description: 編集画面の中だけの下書き。保存するまで GarbageType は変えない。保存の領域には書かない
    attributes:
      - { name: mode, type: enum, required: true, allowed: "add, edit" }
      - { name: editingId, type: string, required: "mode が edit のとき" }
      - { name: name, type: string, required: true, description: "入力中の文字。改行は入らず、20文字で止まる" }
      - { name: icon, type: string, required: true, default: "add のとき trash" }
      - { name: iconTab, type: enum, required: true, allowed: "prepared, emoji", default: "icon が emoji- なら emoji、それ以外は prepared" }
      - { name: color, type: string, required: true, default: "add のとき red" }
      - { name: frequency, type: enum, required: true, default: "add のとき every" }
      - { name: weekdays, type: "list of weekday", required: true, default: "add のとき [＋] を押した曜日だけ" }
      - { name: weeks, type: "list of integer", required: true, default: "edit で nth ならその週、それ以外は空", description: "毎週に切り替えても残しておき、第N週に戻すとまた出す。保存では nth のときだけ使う" }
      - { name: original, type: "EditorDraft の値の写し", required: true, description: "開いたときの値。変更があるかを比べる" }
      - { name: errors, type: "list of reason code", required: true, default: "空" }
    relationships:
      - { to: GarbageType, cardinality: "0..1", direction: "edit のとき1つの GarbageType を指す" }
```

## まとめ

| データ | 中身 | U2 での扱い |
|---|---|---|
| PreparedIcon | 線画のアイコン13個 | 新しく決める。U1 の5つを含む |
| EmojiChoice | 絵文字30個 | 新しく決める。保存には記号だけを入れる |
| GarbageType | 種類 | 形は U1 と同じ。icon の値が43通りになる |
| CollectionRule | 収集ルール | 形は U1 と同じ。第N週を編集画面で選べるようになる |
| EditorDraft | 編集画面の下書き | 画面の中だけ。保存しない |

## Assumptions & Open Questions

- [assumption] 絵文字は記号（例：`emoji-fire`）で保存し、表示のときに文字に置き換える。保存の形（C2）の「用意したアイコンの記号」の決まりをそのまま使え、版の番号を上げずに済む。
- [assumption] 絵文字の見た目は、端末の文字の形に任せる。外部の文字の形（フォント）は読み込まない（NFR5）。30個はすべて Unicode 11.0（2018年）までの絵文字にする。U2 の NFR の見直しで、Unicode 12〜13 の 🪴・🪣・🪑 が古い端末で □ になりうると分かったため、🌱（芽）・🧽（スポンジ）・🛋️（ソファ。大きな家具）に入れ替えた（記号は emoji-seedling・emoji-sponge・emoji-couch）
- [assumption] 素材集にない「缶」は、U1 と同じ「×の付いたごみ箱」で代える（Q1：A）。出どころは `docs/third-party-assets.md` に足して記録する。
