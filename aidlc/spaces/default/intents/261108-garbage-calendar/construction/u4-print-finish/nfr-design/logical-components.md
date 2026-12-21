# 部品の分け方と影響の範囲（logical-components） — U4 印刷の仕上げ（u4-print-finish）

参照：
- U1・U2 の部品の分け方 `construction/u1-walking-skeleton/nfr-design/logical-components.md`、`construction/u2-type-customization/nfr-design/logical-components.md`
  - 層と依存の向きを決めたもの。U4 でもそのまま使う
- U4 の設計 `construction/u4-print-finish/functional-design/frontend-components.md`
- 作り `performance-design.md`・`security-design.md`（この文書と同じ場所）
- 条件 `construction/u4-print-finish/nfr-requirements/tech-stack-decisions.md`

## 層ごとに U4 で足すもの

| 層 | 足す・変える部品 | 中身 | テスト |
|---|---|---|---|
| 決まり | `printTitle.ts`（新しく作る。`normalizeTitle`・`checkTitle`）<br>`PrintSheetModel.ts`（新しく作る。`createPrintSheet` を `src/ui/PrintSheet.tsx` から移し、`revision`・`clearTitle` を足す）<br>`model/types.ts`（`TITLE_MAX_LENGTH`・`TITLE_RAW_MAX_UTF16` を置く） | タイトルの整え・確かめ・持ち主 | 単体テスト。行カバレッジ80%の対象 |
| 保存 | 変更なし（`printTitle` の区分は U1 からある） | — | U1 のテストのまま |
| 文言 | 文言の表に `print.titleLabel`・`print.titlePlaceholder`・`print.titleCount`・`print.mobileHint` を日本語と英語で足す | 文言 | 単体テスト（両方の言語に同じ鍵があること）。行カバレッジ80%の対象 |
| 画面 | TitleInput・MobilePrintHint（新しく作る）<br>PrintPanel（タイトル欄・時計・印刷の流れを足す）<br>CalendarScreen（タイトルと revision を状態に写す、`onSaveTitle`、`flushSync`、最初の状態に戻すときに `clearTitle` を呼ぶ）<br>PrintSheet（画面の部品だけにする） | 表示と操作 | 画面の部品のテスト（数値の条件なし） |
| スタイル | `src/styles/app.css`（印刷の操作の領域の縦並び、案内の幅の切り替え、印刷の色の丸の枠線、絵文字の大きさ、印刷で隠すもの） | 見た目 | 通しのテスト |
| 通し | `e2e/u4-print-finish.spec.ts`（新しく作る。package.json の `test:e2e` に足す） | タイトル → 開き直す → 印刷の見た目、1ページ、幅、通信0件、文字として出る | 通しのテスト（Chromium・WebKit） |
| 記録 | `docs/deployment.md`（実機の印刷の手順を足す） | 手の確かめの手順 | 確認のみ |

- 依存の向きは U1 のままです。「画面 → 決まり・保存・文言」の一方向です。
- `PrintSheetModel` は決まりの層の部品で、`window` には触れません。印刷の関数は CalendarScreen が渡します。
- C1 の窓口（`PrintSheetModel` の型）は、名前と置き場所が変わるだけです。U3 からは、決まりの層のファイルを読み込みます。

## 壊れたときに影響が及ぶ範囲（U4 で増えるもの）

| 壊れるもの | 影響 | 止め方 |
|---|---|---|
| 保存データのタイトルの書き換え | 全区分が初期値で開き、知らせが出る（U1 の BR4.3「1区分でも合わなければ全体を初期値にする」） | 文字列でない値は保存の層の sectionShapeOk、30文字を超える値は `checkTitle` が弾く。画面は止まらない（NFR7.8）。保存の層と起動の流れは変えない |
| タイトルの保存の失敗 | 次に開いたとき、タイトルが前の値になる | 知らせを出し、印刷は続ける。次のきっかけで保存し直す（NFR7.9） |
| 時計の取り残し | （起きてはいけない）古いタイトルを保存し直す | revision の変化で時計を止め、部品が消えるときも止める（NFR7.10） |
| ブラウザが A4 横の指定に従わない | 縦向きや別の用紙で出る | 手順書の確かめで見つけ、印刷画面で用紙を選び直す案内を足す |
| 印刷の部品の不具合 | 印刷できない | 不具合の受け皿が受け止め、開き直しを案内する（U1 の NFR7.2） |

## 共有するもの

- 書記素の数え方は、U2 の `model/graphemes`（`countGraphemes`・`truncateGraphemes`）の1か所だけを使います。
- UTF-16 の粗い上限は、`model/types.ts` に置きます。名前の `NAME_RAW_MAX_UTF16` と、タイトルの `TITLE_RAW_MAX_UTF16` です。保存と読み込みは、同じ値を読みます。
- タイトルの持ち主は `PrintSheetModel` の1つだけです。React の状態は、それを写したものです（BR1.6）。

## Assumptions & Open Questions

- [assumption] ファイルの名前は上の案とし、作る段階で今のフォルダの分け方に合わせて決める。
