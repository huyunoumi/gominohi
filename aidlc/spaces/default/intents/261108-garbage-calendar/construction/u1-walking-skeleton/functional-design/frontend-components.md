# 画面の部品（frontend-components） — U1 最小版（u1-walking-skeleton）

参照：画面の詳しいデザイン `inception/refined-mockups/interaction-spec.md`・`mockups.md`（「最小版で作る範囲」）・`design-system-mapping.md`、部品の設計 `inception/domain-design/components.md`、約束 `inception/contract-design/contract-summary.md`、動きの仕様 `functional-spec.md`、決まり `rules.md`。

部品の名前は interaction-spec.md のものを使います。U1 では、下の表の「U1 で作る」だけを作ります。

## 部品の階層

```
App（CalendarScreen）
├─ 見出し（サービス名）
├─ WeekdayCalendar（曜日カレンダー：7曜日）
│   └─ TypeBadge（週の印＋色の丸の上のアイコン＋名前。押すと編集）
├─ PrintPanel（「一覧表を印刷・PDF にする」ボタン）
├─ TypeEditor（編集画面。開いているときだけ）
│   └─ ScheduleInput（曜日の選択と、選んだ内容の表示文）
├─ SavedToast（保存の知らせ）
└─ PrintSheet（印刷のときだけ出す一覧表）
```

## 部品ごとの中身

| 部品 | U1 で作る | U1 では作らない | 受け取るもの | 状態 |
|---|---|---|---|---|
| CalendarScreen | 起動の流れ（functional-spec 流れ1）、見出し、ページのタイトル | 言語の切り替え、案内・警告のカード、最初の状態に戻す | 各部品の窓口（C1） | 起動中・表示中 |
| WeekdayCalendar | 7曜日の並び、「なし」、幅 768px での切り替え（BR6.1） | 各曜日の「＋」 | WeekdayColumn[7] | — |
| TypeBadge | 週の印・アイコン・名前を必ず並べる（BR3.4）、押すと編集を開く | — | item（typeId, name, icon, color, weekMark） | — |
| TypeEditor | edit の状態で開く、名前とアイコンは表示だけ、曜日の選択、保存・閉じる、理由の表示 | 名前・アイコン・色の入力、第N週の選択、削除、保存せずに閉じるときの確認 | typeId | Closed・Editing・Invalid |
| ScheduleInput | 曜日の選択（月〜日、複数）、表示文（BR3.3）、第N週の種類は週の印を表示だけ | 毎週／第N週の切り替え、週の選択 | rule | 選んだ曜日 |
| PrintPanel / PrintSheet | 印刷ボタン、A4 横・7列の一覧表、空のタイトルの見出し、下の行（BR5.1〜BR5.3） | タイトルの入力 | WeekdayColumn[7]、printTitle、siteUrl | 通常・印刷中 |
| SavedToast | 「保存しました」は2秒。「保存できませんでした…」は × で閉じるか次の保存で書けるまで出す（BR4.5） | — | 保存の結果 | shown・hidden |

## 入力の決まり（TypeEditor）

- 曜日：1つ以上（BR1.1）。選んだ曜日のどれかに、自分を除いて5種類あれば保存できない（BR1.2）。
- 理由の文は、曜日の欄のすぐ下に出し、読み上げでは欄の説明として読む。理由の記号は画面に出さない。
- 保存を押したときにまとめて確かめる。選んでいる途中では理由を出さない。

## 見やすさ（Accessibility）

- 各画面に見出しを置き、階層を飛ばさない。曜日カレンダーと印刷の操作は別の領域にする（BR6.3）。
- 編集画面を開いたら曜日の選択の最初を指し、閉じたら押したゴミに戻す。
- 曜日のボタンは、選んでいるかどうかを読み上げで分かるようにする。
- 色だけで見分けさせない（BR3.4）。明るさの差は 4.5:1 以上（BR6.2）。

## データのつなぎ

- 外部との通信はありません（BR4.6）。部品は C1 の窓口を同じページの中で呼ぶだけです。
- siteUrl（本番のアドレス）は公開の設定から受け取ります（Q1：A）。秘密の値ではありません。

## Assumptions & Open Questions

- [assumption] interaction-spec では、編集画面を開いたら名前の欄を指すとしている。U1 では名前の欄が入力できないため、曜日の選択の最初を指す。U2 で名前の欄が入力できるようになったら、interaction-spec のとおり名前の欄に戻す。
