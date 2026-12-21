# 守りの作り（security-design） — U4 印刷の仕上げ（u4-print-finish）

参照：
- 条件 `construction/u4-print-finish/nfr-requirements/security-requirements.md`（NFR5.7〜NFR7.10）、`tech-stack-decisions.md`
- U4 の設計 `construction/u4-print-finish/functional-design/rules.md`（BR1.1・BR1.4〜BR1.6・BR2.3・BR2.5）、`entities.md`
- U1・U2 の作り `construction/u1-walking-skeleton/nfr-design/security-design.md`、`construction/u2-type-customization/nfr-design/security-design.md`
  - U1・U2 の作りとは、CSP、通信の書き方の禁止、HTML として差し込む書き方の禁止、不具合の受け皿、記録の1か所のこと。U4 でもそのまま使う
- 約束 `inception/contract-design/contract-summary.md`（C1 の PrintSheet、C4 の clearTitle、記録の決まり）

U4 で、認証・権限・通信の作りは増えません。U1 には3つの守りがあります。外へ出さない、入れた文字を実行しない、壊れても止まらない、の3つです。U4 では、これをタイトルの入力と保存に広げます。CSP（vercel.json）は変えません。

## 1. 外へ出さない・個人の情報を促さない（NFR5.7・NFR5.8）

- **入力欄**：U4 で足す入力欄はタイトルの1つだけです。設定は `type="text"`・`autocomplete="off"`・`spellcheck="false"`・`autocapitalize="off"`・`autocorrect="off"`・`name` 属性なしです。ブラウザが住所や名前を入れないようにし、ブラウザの拡張スペルチェックが入力文字を外へ送らないようにします。
- **例の文字**：「例：〇〇町のゴミの日」（英語は「e.g. Garbage days」）です。番地・人名・電話番号・メールアドレスを促す文言は、文言の表に書きません。
- **PDF の作成**：ブラウザの印刷画面だけを使います。PDF を作る部品も、外のサービスも使いません。
- **確かめ**：
  - 画面の部品のテスト：印刷の操作の領域にある入力欄が1つだけで、`autocomplete`・`spellcheck`・`autocapitalize`・`autocorrect` が上の値であることを確かめます。
  - 通しのテスト：U1 の通信の記録（`page.on('request')`）を使います。タイトルを入れる → 0.5秒待つ → 開き直す → 印刷を押す、の流れで、自分のアドレス以外への通信が0件であることを確かめます。印刷を押す前に `window.print` を何もしない関数に差し替え、印刷画面で止まらないようにします。

## 2. 入れた文字を実行しない（NFR6.6）

- タイトルは、どこでも React の文字の差し込み（`{heading}`、`value={text}`）だけで出します。出す場所は、入力欄・一覧表の見出し・文字数です。
- HTML として差し込む書き方の禁止（U1 の ESLint の決まり）はそのまま使います。
- `document.title` にはタイトルを入れません。サービス名のままにします。
- **確かめ**：
  - 画面の部品のテスト：`<img src=x onerror=alert(1)>` と `<b>燃</b>` をタイトルとして保存します。見出しの `textContent` が同じ文字であることと、見出しの中に要素（img・b）が作られないことを確かめます。
  - 通しのテスト：同じタイトルで開き直します。`dialog` の出来事が0件で、CSP の違反（`securitypolicyviolation`）も0件であることを確かめます。

## 3. 書き換えた保存データで止まらない（NFR7.8）

- 読み込みは `printSheet.loadSection(value)` → `checkTitle(value)` の順です。確かめる順番は次のとおりです。
  1. 値が `undefined`（区分がない）なら空にして ok。`null` は次の2で SHAPE_INVALID。
  2. 文字列でなければ SHAPE_INVALID。
  3. UTF-16 の長さが 1000 を超えれば TITLE_TOO_LONG。この時点では、整えずに長さだけを見ます。
  4. 改行と前後の空白を除いて、30文字を超えれば TITLE_TOO_LONG。
- 失敗したら、CalendarScreen の今の起動の流れ（区分ごとの `reportUnreadable` のあと、U1 の BR4.3「1区分でも合わなければ全体を初期値にする」）に従い、タイトルを含む全区分を初期値で開いて知らせを出します。U4 では保存の層（`sectionShapeOk`）と起動の流れを変えません。
- 文字列でない値（数値・null・配列）は、`loadSection` に届く前に、保存の層の `sectionShapeOk` が SHAPE_INVALID にします。`checkTitle` の型の確かめは、`loadSection` を単体で呼んだときの守りとして残します。
- **1000 の意味**：保存で作られるタイトルは、整えたあとの30文字です。組み合わせの絵文字（家族の絵文字は 11 単位）でも 330 単位ほどなので、保存できた値を読み込みで弾くことはありません。名前の `NAME_RAW_MAX_UTF16` と同じ値で、`src/domain/model/types.ts` に `TITLE_RAW_MAX_UTF16 = 1000` として置きます。
- **確かめ**：単体テスト（`checkTitle`・`loadSection`）で次の値を読み込みます。あわせて CalendarScreen のテストで、31文字と数値のタイトルを持つ保存データから起動し、全区分が初期値になり、知らせが出て、画面が止まらないことを確かめます。
  - 数値、null、配列。
  - 31文字。
  - 前後に空白のある30文字（ok で、整えた値になる）。
  - 改行を含む値（ok で、改行を除いた値になる）。
  - UTF-16 でちょうど1000の値と1001の値。
  - 家族の絵文字30個（330 単位、ok）。
  - 1MB の文字列。TITLE_TOO_LONG になること。時間では測りません（CI で不安定になるため）。代わりに、前後に1000を超える空白があり、整えれば1文字になる値が TITLE_TOO_LONG になることで、整える処理より前に `.length` で弾いていることを確かめます。

## 4. 保存の失敗で止まらない（NFR7.9）

- `onSaveTitle` が返すのは `{ result, revision }` です（frontend-components の約束）。PrintPanel は、成功・失敗にかかわらず、返された `revision` を `seenRevision` にします。そのため、自分の保存で上がった番号を外からの変更と取り違えません。
  - 失敗のときは、TitleDraft の `pendingSave` を true のままにし、`lastSavedValue` は変えません。そのため、次のきっかけで同じ値でも保存し直します。
  - 入力欄の文字はそのまま残します。見出しは、`setTitle` が成功していれば新しい値になります。保存領域への書き込みだけが失敗した場合です。
- 書き込みの失敗の知らせは、U1 の知らせ（STORAGE_FULL・STORAGE_UNAVAILABLE）をそのまま使います。
- 印刷の流れ（performance-design 3）では、保存の結果を見ずに印刷へ進みます。
- **確かめ**：画面の部品のテストで、書き込みが失敗する保存領域の偽物を使い、次のことを確かめます。
  - 知らせが出ること。
  - 入力欄の文字が残ること。
  - 印刷の関数が1回呼ばれること。
  - 次に入力欄を離れたとき、同じ値で書き込みがもう一度呼ばれること。

## 5. 最初の状態に戻したあとに古い値を書かない（NFR7.10）

- `clearTitle()` は、タイトルを空にして `revision` を1つ上げます。保存はしません（C4）。
- PrintPanel は、受け取った `titleRevision` が自分の `seenRevision` と違うときに、次のことをします（BR1.6）。
  - 時計を止める。
  - 入力欄の文字を受け取ったタイトルに置き換える。
  - `pendingSave` を false、`lastSavedValue` を受け取った値にする。
- 確かめは画面の部品のテストで行います。自分の保存（入力欄を離れる・印刷）のあとで欄の文字が上書きされないことと、文字を入れた直後（0.3秒）に外から revision を上げ、時計を1秒進めて、`onSaveTitle` が呼ばれないことを確かめます。

## 6. タイトルを記録に出さない（NFR5.9）

- 記録は U1 の記録の1か所（`src/diagnostics/log.ts` の `logProblem`）だけを通します。
- 記録に入るのは、決まった項目（理由の記号・区分の名前・エラーの名前）だけです。U4 で記録の項目は足しません。`printSheet` も `PrintPanel` も、タイトルの値を記録に渡しません。
- **確かめ**：単体テストと画面の部品のテストで、`console.warn` と `console.error` を見張ります。次の場面で、記録の内容に、入れたタイトルの文字（`秘密のタイトルXYZ` のような目印の文字）が含まれないことを確かめます。
  - 31文字の読み込み。
  - 文字列でない値の読み込み。
  - 保存の失敗。

## 7. 印刷の紙に出るもの（BR2.3）

紙に出る利用者の文字は、タイトルと種類の名前だけです。入力欄・知らせ・小窓・案内は、印刷の見た目で隠します（performance-design 6）。通しのテストでは、印刷の見た目にしたうえで、これらの要素が見えないことを確かめます。

## Assumptions & Open Questions

- [assumption] 英語の例の文字は「e.g. Garbage days」とし、地名を入れない。日本語と同じく、個人の情報を促さない。
