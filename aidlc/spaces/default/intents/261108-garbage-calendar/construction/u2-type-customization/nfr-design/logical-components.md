# 部品の分け方と影響の範囲（logical-components） — U2 種類のカスタマイズ（u2-type-customization）

参照：
- U1 の部品の分け方 `construction/u1-walking-skeleton/nfr-design/logical-components.md`（層と依存の向き。U2 でもそのまま）
- U2 の設計 `construction/u2-type-customization/functional-design/frontend-components.md`
- 作り `performance-design.md`・`security-design.md`（この文書と同じ場所）
- 条件 `construction/u2-type-customization/nfr-requirements/tech-stack-decisions.md`

## 層ごとに U2 で足すもの

| 層 | 足す・変える部品 | 中身 | テスト |
|---|---|---|---|
| 決まり | model/icons（線画13個の表、`Record<LineIconCode, Icon>`）、model/emoji（絵文字30個の表、`Record<EmojiIconCode, string>`、新しく作る）、model/types（LINE_ICON_CODES 13個・EMOJI_ICON_CODES 30個・それをつないだ ICON_CODES 43個）、model/graphemes（countGraphemes、新しく作る。validateDraft の countCharacters を置き換える）、WeeklyArrangement（31通りの週の印、未選択の確認の文）、GarbageCatalog（変更なし。add・remove を画面から使う）、editorDraft（下書きと変更ありの判定、新しく作る） | 確かめ・表示文・数え方 | 単体テスト。行カバレッジ80%の対象 |
| 保存 | SettingsStorage・parseGarbageTypes（記号の一覧の差し替え、UTF-16 の粗い上限） | 読み込みの確かめ | 単体テスト。行カバレッジ80%の対象 |
| 文言 | Localization の文言の表（U2 の文言を日本語・英語で足す） | 文言と差し込み | 単体テスト（両方の言語に同じ鍵があること）。行カバレッジ80%の対象 |
| 画面 | ModalFrame・ConfirmDialog・NameInput・IconPicker・ColorPicker（新しく作る）。TypeEditor・ScheduleInput・CalendarScreen・WeekdayCalendar・TypeBadge（足す） | 表示と操作 | 画面の部品のテスト（数値の条件なし） |
| 通し | `e2e/u2-type-customization.spec.ts`（新しく作る。package.json の `test:e2e` に足す） | 追加 → 編集 → 開き直す → 一覧表 → 削除、上限、2つのタブ、幅、通信0件 | 通しのテスト（Chromium・WebKit） |
| 静的チェックの設定 | eslint.config.js（`@tabler/icons-react` の全体・動的な取り込みを禁止） | 決まりを機械で守る | CI |
| 記録 | docs/third-party-assets.md（線画8個を足す）、docs/deployment.md（公開前の互換の確かめ） | 出どころと手順 | 確認のみ |

依存の向きは U1 のまま「画面 → 決まり・保存・文言」の一方向です。ModalFrame は画面の層の中の部品で、TypeEditor と ConfirmDialog が使います。

## 壊れたときに影響が及ぶ範囲（U2 で増えるもの）

| 壊れるもの | 影響 | 止め方 |
|---|---|---|
| 保存データのアイコン・名前の書き換え | 種類の区分が初期値になる（タイトルなどほかの区分は残る） | parseGarbageTypes が CONTENT_INVALID を返し、区分ごとに初期値で開く（NFR7.4） |
| 端末にない絵文字 | その絵文字が □ で出る（Unicode 11.0 より古い端末だけ） | 名前と色の丸は出るので、どの種類かは分かる（NFR1.3） |
| 小窓の部品の不具合 | 編集できない | 不具合の受け皿が受け止め、開き直しを案内する（U1 の NFR7.2） |
| 二度押し | （起きてはいけない） | 同期の印で2回目を捨てる（NFR7.5） |

## 共有するもの

- アイコンの記号の一覧（LINE_ICON_CODES・EMOJI_ICON_CODES・ICON_CODES）は model/types の1か所にまとめる。決まりの層の確かめ・保存の確かめ・IconPicker の並び（2つのタブ）は、すべてここを読む。
- 線画の表の鍵は LINE_ICON_CODES、絵文字の表の鍵は EMOJI_ICON_CODES と、型で一致させる。単体テストで、2つの一覧の数（13・30）と、重なりがないことを確かめる。
- 書記素の数え方は model/graphemes の countGraphemes の1か所だけにする。

## Assumptions & Open Questions

- [assumption] 新しく作るファイルの名前は上の案で、作る段階で今のフォルダの分け方に合わせて決める。
