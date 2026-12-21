# 速さと使い心地の作り（performance-design） — U4 印刷の仕上げ（u4-print-finish）

参照：
- 条件 `construction/u4-print-finish/nfr-requirements/performance-requirements.md`（NFR1.4〜NFR4.9）、`tech-stack-decisions.md`（NFR8.3〜NFR10.3）
- U4 の設計 `construction/u4-print-finish/functional-design/`（rules.md・functional-spec.md・frontend-components.md・entities.md）
- U1・U2 の作り `construction/u1-walking-skeleton/nfr-design/performance-design.md`、`construction/u2-type-customization/nfr-design/performance-design.md`（U4 でもそのまま使う）

U1・U2 の作りはそのまま使います。静的なファイルを配信網から配り、外部からは読み込まず、大きさを確かめ、印刷用の見た目を持つ、という作りです。この段階では質問はありません。U1 で決めた道具と、U4 の Functional Design で決めた保存のきっかけの中で、作り方を決めるだけだからです。

## 1. 処理の置き場所（NFR9.7）

- **タイトルの整えと確かめ**：`src/domain/printTitle.ts` を新しく作ります。中身は2つです。
  - `normalizeTitle(raw)`：改行（`\r`・`\n`・` `・` `）を除き、前後の空白を除きます。
  - `checkTitle(value)`：結果は `Result` に整えた値を付けた形で返します。確かめる順番は次のとおりです。
    1. 文字列でなければ SHAPE_INVALID。
    2. UTF-16 の長さが `TITLE_RAW_MAX_UTF16`（1000）を超えれば TITLE_TOO_LONG。
    3. 整えます。
    4. `countGraphemes` で30文字を超えれば TITLE_TOO_LONG。
- **タイトルの持ち主**：`createPrintSheet` を `src/ui/PrintSheet.tsx` から `src/domain/PrintSheetModel.ts` に移します。持つ処理は `title()`・`revision()`・`setTitle()`・`clearTitle()`・`loadSection()`・`print()` です。
  - `setTitle` と `loadSection` は `checkTitle` を使います。
  - 印刷の関数は外から渡します（今と同じ）。そのため、決まりの層は `window` に触れません。
  - `src/ui/PrintSheet.tsx` には、一覧表の画面の部品だけを残します。
- **カバレッジ**：この2つのファイルは `src/domain/**` の下にあるので、`vitest.config.ts` のカバレッジ対象と `test:coverage` の対象にそのまま入ります。設定は変えません。

## 2. タイトルの入力の反応と自動の保存（NFR3.8）

- **入力欄の文字**：TitleInput の中で、React の状態として持ちます（TitleDraft）。1文字ごとに変わるのは、この状態と文字数の表示だけです。
- **文字数の数え方**：U2 の `countGraphemes` を使います。Intl.Segmenter は、ページで1つだけ作って使い回します。入力の値は30文字前後なので、毎回数えても目に見える遅れは出ません。
- **時計**：PrintPanel が `useRef` で `setTimeout` の番号を1つだけ持ちます。
  - 入力のたびに、前の時計を止めて、0.5秒の時計をかけ直します。
  - 文字を変換している間（IME）は時計をかけません。変換が終わったときにかけます。
  - 入力欄を離れたときは、時計を止めて、すぐに保存します。
  - 部品が消えるときは時計を止めます。
- **保存の回数**：保存は `onSaveTitle(text)` の1回だけです。
  - 中身は `printSheet.setTitle` → `storage.save('printTitle', …)` の順です。
  - 保存できた値が前回と同じでも、前回が失敗していれば保存し直します（NFR7.9）。それ以外で同じ値なら書きません。
- **確かめ**：画面の部品のテストで次のことを確かめます。
  - 偽の時計（`vi.useFakeTimers`）を使い、1文字入れた直後に（時計を進めずに）文字数が変わっていること。
  - 0.4秒では保存されないこと。
  - 0.5秒で保存が1回だけ呼ばれること。
  - 続けて入れると、最後の入力から0.5秒後に1回だけ呼ばれること。

## 3. 印刷を押したときの流れ（NFR3.9）

押した操作（click）の中で、待ち（Promise・`await`・時計）を挟まずに、次の順番で同期に行います。

1. PrintPanel の時計を止めます。
2. 未保存の文字があれば `onSaveTitle(text)` を呼びます。保存に失敗しても次へ進みます。
3. CalendarScreen は、`flushSync(() => { printSheet.title() と printSheet.revision() をモデルから読み直し、表示用の写しを更新する })` で見出しを描き直します。持ち主はモデルだけで、React の状態は表示のための写しです（BR1.6 の「別に持たない」は、持ち主を2つにしないという意味）。PrintPanel は、手順2で返された `revision` を `seenRevision` にしてあるので、この描き直しで欄を上書きしません。
4. `printSheet.print()`（＝ `window.print()`）を呼びます。

iOS Safari でも印刷画面が開くのは、押した操作の中で呼んでいるからです。古い見出しが紙に出ないのは、印刷の前に描き直しが終わっているからです。

確かめは画面の部品のテストで行います。印刷の関数の偽物の中で見出しの文字を読み、新しいタイトルになっていることと、呼ばれたのが1回であることを確かめます。

## 4. ページの大きさ（NFR3.10・NFR8.3）

- U4 で足すのは、TitleInput・MobilePrintHint の2つの部品、決まりの層の2つのファイル、文言4つ、スタイルの追加です。新しい依存部品は足しません。`flushSync` は今の react-dom にあります。
- 大きさは U1 の CI の確かめ（圧縮後 200KB 以下）をそのまま使います。U2 の終わりで 85.45KB なので、十分に余裕があります。

## 5. 画面の幅（NFR2.3）

- 印刷の操作の領域（`.print-panel`）の中では、タイトル欄と印刷ボタンを縦に並べ、幅を100%にします。
- 文字数は欄の下の右に置きます。
- MobilePrintHint は `@media (max-width: 767.98px)` のときだけ見えるようにします。部品は常に描き、見せるかどうかはスタイルで切り替えます（画面の幅が変わっても描き直しは要りません）。
- 確かめ：U1 の幅のテストを広げます。320px で、ページの幅が画面の幅を超えないことと、タイトル欄・印刷ボタンの高さが 44px 以上であることを測ります。

## 6. 印刷の見た目（NFR1.4・NFR4.8）

- 用紙の指定（`@page { size: A4 landscape; margin: 10mm }`）と、画面の部品を隠す指定は、U1 のまま使います。
- 印刷で隠すものを確かめ直します。印刷の操作の領域、知らせ、小窓、案内の文（`.print-panel`・`.notice`・`.modal-backdrop`・`[data-testid="print-mobile-hint"]`）がすべて隠れるようにします。
- 色の丸：`.print-sheet .type-dot` に `border: 0.5pt solid #555` を付けます。絵文字は `.print-sheet .type-dot__emoji { font-size: 11pt }` にします。
- 文字の大きさは 10pt 以上で、縮めません（`zoom`・`transform: scale` は使いません）。
- 確かめ：
  - Chromium：通しのテストで `page.emulateMedia({ media: 'print' })` にします。そのうえで、上限のデータ（20種類、ある曜日に5種類、長い名前、30文字のタイトル）を入れ、次のことを確かめます。
    - `page.pdf({ format: 'A4', landscape: true })` が1ページであること。
    - 計算後の文字の大きさが 10pt 以上であること。
    - 枠線が 0.5pt であること。
  - WebKit：`page.pdf` がないため、`.print-sheet` 全体の高さが 190mm 以下であることを測ります。
  - 手：docs/deployment.md の手順書に、Firefox・Edge・iPhone の Safari・Android の Chrome での確かめと、灰色のプレビューを目で見る確かめを足します。確かめられなかった環境は「未確認」と書きます。

## 7. 読み上げ（NFR4.9）

- タイトル欄は `<label for>` でラベル「タイトル（任意・30文字まで）」と結び付けます。
- 文字数（`n/30`）の要素に id を付け、`aria-describedby` で結び付けます。
- 文字数の色は U1 の本文の色（明るさの差 4.5:1 以上）を使います。
- 確かめ：画面の部品のテストで、`getByLabelText` で欄が取れることと、`aria-describedby` が文字数の要素を指していることを確かめます。

## Assumptions & Open Questions

- [assumption] `flushSync` を押した操作の中で呼んでも、React 19 で警告は出ない（描き直しの途中ではなく、操作の処理の中で呼ぶため）。作る段階で、テストの警告の出力で確かめる。
