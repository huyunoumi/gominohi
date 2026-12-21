# ストーリーと作業単位（Unit）の対応 — ゴミの日カレンダー

参照：ストーリー `inception/user-stories/stories.md`（23本）、`inception/units-generation/unit-of-work.md`、要件 `inception/requirements-analysis/requirements.md`、部品の設計 `inception/domain-design/components.md`・`decisions.md`。

1つの行に複数の作業単位を書いたときは、どの作業単位もそのストーリーの一部を作ります。

## 対応表

| Story | Unit ID | Directory | メモ |
|---|---|---|---|
| US1.1 | U1 | u1-walking-skeleton | 初期の5種類と曜日カレンダー |
| US1.2 | U3 | u3-language-and-safety | 「収集日は例です」の案内 |
| US1.3 | U3 | u3-language-and-safety | ブラウザの言語での表示、英語名の初期値 |
| US2.1 | U2 | u2-type-customization | 名前 |
| US2.2 | U2 | u2-type-customization | アイコン |
| US2.3 | U2 | u2-type-customization | 色 |
| US2.4 | U2 | u2-type-customization | 「＋」での追加、追加した順 |
| US2.5 | U2 | u2-type-customization | 削除 |
| US3.1 | U1 | u1-walking-skeleton | 毎週の曜日、1つの曜日に5種類まで |
| US3.2 | U2 | u2-type-customization | 第1〜第5週 |
| US4.1 | U1; U2 | u1-walking-skeleton; u2-type-customization | U1 は初期値の週の印の表示、U2 はあらゆる組み合わせの週の印 |
| US4.2 | U1 | u1-walking-skeleton | スマートフォンの並び |
| US4.3 | U1 | u1-walking-skeleton | アイコンと名前を並べ、色だけに頼らない |
| US5.1 | U1; U4 | u1-walking-skeleton; u4-print-finish | U1 は一覧表と A4 横、U4 は仕上げと1枚に収まる確かめ |
| US5.2 | U4 | u4-print-finish | タイトル |
| US5.3 | U4 | u4-print-finish | 白黒 |
| US5.4 | U4 | u4-print-finish | スマートフォンからの印刷 |
| US6.1 | U1 | u1-walking-skeleton | 保存と再表示 |
| US6.2 | U3 | u3-language-and-safety | 保存できないときの知らせ |
| US6.3 | U3 | u3-language-and-safety | 壊れた内容の知らせと保護 |
| US6.4 | U3 | u3-language-and-safety | 最初の状態に戻す |
| US6.5 | U3 | u3-language-and-safety | 言語の切り替え |
| US6.6 | U1 | u1-walking-skeleton | 外部へ送らない仕組みを U1 で決める（後の単位も守る） |

## 複数の作業単位にまたがるもの

- US4.1・US5.1：上の表のとおり、U1 で基本を作り、後の単位（US4.1 は U2、US5.1 は U4）で広げる。`traceability.json` は1つのストーリーに1つの作業単位しか書けないため、基本を作る U1 を書いている。広げる側の作業単位も、この表のとおりそのストーリーの受け入れ基準を確かめる。
- US6.6（外部へ送らない）、NFR4（見やすさ）、NFR6（安全性）、日本語・英語の文言：すべての作業単位で守る。

## 作業単位の中で作る順

- U1：GarbageCatalog・WeeklyArrangement（初期値と並び）→ SettingsStorage → CalendarScreen → TypeEditor → PrintSheet → 公開と通しのテスト
- U2：GarbageCatalog の確かめ → WeeklyArrangement の週の印 → TypeEditor → CalendarScreen の「＋」
- U3：SettingsStorage の保護中 → 各区分の確かめ → Localization の切り替え → CalendarScreen の案内・警告・最初の状態に戻す
- U4：PrintSheet のタイトル → 印刷の仕上げ → 1枚に収まる確かめ

どの順でも、先に失敗するテストを書いてから作る（TDD）。

## 網羅の確かめ

- 23本のストーリーすべてに作業単位がある。
- どの作業単位にも行がある：U1（8行）、U2（7行）、U3（6行）、U4（4行）。
