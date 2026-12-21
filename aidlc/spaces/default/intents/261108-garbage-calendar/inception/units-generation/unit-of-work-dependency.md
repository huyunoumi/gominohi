# 作業単位（Unit）の前提の関係 — ゴミの日カレンダー

参照：`inception/units-generation/unit-of-work.md`、部品の設計 `inception/domain-design/components.md`・`decisions.md`、要件 `inception/requirements-analysis/requirements.md`、ストーリー `inception/user-stories/stories.md`、回答 `inception/units-generation/units-generation-questions.md`（Q3：A、前提の関係だけを書く）。

「A は B を前提にする」とは、A のプログラムやテストが、B のプログラムがないと作れない・通らないことです。前提の関係がない作業単位は、それぞれ別の作業場所で同時に作れます。どれから作るか（U1 のあと）は次の段階で決めます。

## 前提の関係（機械が読む形）

```yaml
units:
  - name: u1-walking-skeleton
    kind: ui
    depends_on: []
  - name: u2-type-customization
    kind: ui
    depends_on: [u1-walking-skeleton]
  - name: u3-language-and-safety
    kind: ui
    depends_on: [u1-walking-skeleton, u4-print-finish]
  - name: u4-print-finish
    kind: ui
    depends_on: [u1-walking-skeleton]
```

## 図

```mermaid
graph TD
  U2[U2 種類のカスタマイズ] --> U1[U1 最小版]
  U4[U4 印刷の仕上げ] --> U1
  U3[U3 言語と設定の守り] --> U1
  U3 --> U4
```

文字での説明：矢印は「前提にする」の向きです。U2 と U4 は U1 だけを前提にします。U3 は U1 と U4 を前提にします。輪はありません。

## 前提にする理由

| 作業単位 | 前提 | 理由 |
|---|---|---|
| U2 | U1 | 部品の形（GarbageCatalog・TypeEditor・CalendarScreen・WeeklyArrangement）、テストの仕組み、保存の仕組みを U1 で作り、U2 はその中身を足す |
| U4 | U1 | PrintSheet・WeeklyArrangement・SettingsStorage の形を U1 で作り、U4 はタイトルと印刷の仕上げを足す |
| U3 | U1 | Localization・SettingsStorage・CalendarScreen の形を U1 で作り、U3 は切り替えと守りを足す |
| U3 | U4 | 「最初の状態に戻す」はタイトルも空に戻す（FR8.1、ADR-007）。タイトル（PrintTitle）は U4 で作るため |

U3 は U2 を前提にしません。各作業単位が自分の足す文言を日本語と英語の両方で書くため、U3 の切り替えは U2 の文言の有無に関係なく動きます。「最初の状態に戻す」も、種類を初期の5種類に戻すだけなので、U2 の追加・削除がなくても動きます。

## 作業単位どうしのつなぎ

| つなぎ | 使う側 | 作る側 | 中身 |
|---|---|---|---|
| 部品の窓口 | U2・U3・U4 | U1 | components.md の7つの部品の呼び出し口（U1 で形を決める） |
| 保存のまとまり | U3・U4 | U1 | SavedSettings の区分（U4 はタイトルの区分、U3 は言語と案内の区分を使う）。4つの区分と版の番号、古い版の読み替えの仕組みは U1 で作るので、U3・U4 は版を上げずに値を入れるだけでよい |
| 文言の置き場所 | U2・U3・U4 | U1 | Localization の日本語・英語の文言 |
| タイトルを空に戻す | U3 | U4 | PrintSheet の「タイトルを空に戻す」 |

通信はなく、すべて同じページの中の呼び出しです。

## 同時に作れる組み合わせ

- U1 のあと、U2 と U4 は同時に作れる。
- U3 は U4 のあとなら、U2 と同時に作れる。
- 前提の関係を満たす作る順はいくつもあります。どれにするかは次の段階で決めます。

## 最小版（Walking Skeleton）

最初の作業単位 U1 が、team.md の「端から端まで動く最小版」です。U1 は前提がなく、それだけで「開く → 見る → 直す（毎週の曜日）→ 保存 → 開き直す → 印刷する」が動き、Vercel のプレビューで開けます。後の作業単位は、U1 が動いた状態に機能を足していきます。

## Assumptions & Open Questions

- [assumption] 同じ部品のファイルを複数の作業単位が直すため、同時に作るときは取り込みのときにぶつかることがある。部品の窓口を U1 で決めておくことで、ぶつかりを小さくする。
