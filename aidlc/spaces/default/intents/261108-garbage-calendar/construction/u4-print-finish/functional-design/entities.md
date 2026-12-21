# データの形（entities） — U4 印刷の仕上げ（u4-print-finish）

参照：約束 `inception/contract-design/contract-summary.md`（C1 の SavedSettings の `printTitle`、C4）、U1 の `construction/u1-walking-skeleton/functional-design/entities.md`。

U4 では、保存の形（`schemaVersion: 1`）を変えません。U1 で用意した `printTitle` の区分に値を入れるだけです。下の YAML が正本です。

```yaml
entities:
  - name: PrintTitle
    description: 一覧表の見出しにする、利用者が入れたタイトル。保存データの printTitle 区分に入る
    attributes:
      - name: value
        type: string
        required: true
        default: ""
        min: 0
        max: 30
        constraints: "見た目の文字で数える。改行なし。前後の空白は保存の前に除く。空なら見出しはサービス名（rules.md BR1.2）"
  - name: TitleDraft
    description: タイトル欄に入力中の文字。保存はしない（画面の中だけ）
    attributes:
      - name: text
        type: string
        required: true
        constraints: "改行を取り除き、変換が終わった時点で30文字に切る。前後の空白はまだ除かない"
      - name: composing
        type: boolean
        required: true
        default: false
        constraints: "日本語の変換中は true。true の間は切らず、保存もしない"
      - name: pendingSave
        type: boolean
        required: true
        default: false
        constraints: "入力してから保存できていない間は true。0.5秒たったとき・欄を離れたとき・印刷の前に保存し、書けたら false にする。書けなければ true のまま。外からタイトルが変わったら取り消して false にする"
      - name: lastSavedValue
        type: string
        required: true
        constraints: "最後に書けたタイトル。整えた値がこれと同じなら保存しない（rules.md BR1.3）。書けなかったときは変えない"
      - name: seenRevision
        type: integer
        required: true
        constraints: "最後に合わせた PrintSheetModel.revision() の値。自分の保存以外で番号が上がったとき（clearTitle など）だけ、欄の文字を合わせる（rules.md BR1.6）"
    relationships:
      - to: PrintTitle
        cardinality: "1 対 1"
        direction: "TitleDraft を整えたものが PrintTitle になる"
```

## まとめ

- **PrintTitle**：保存する値です。0〜30文字で、空ならサービス名を見出しにします。
- **TitleDraft**：入力欄の中だけの状態です。変換中かどうかと、まだ保存していない入力があるかどうかを持ちます。

## Assumptions & Open Questions

None.
