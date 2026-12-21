# コード生成の結果：U4 印刷の仕上げ

**Collaborator:** aidlc-developer-agent

## 作ったもの

U2 までの版に、印刷の仕上げを足しました。

- **一覧表のタイトル**：印刷の領域に入力欄を置きました（30文字まで、改行は取り除く）。保存は次の3つのきっかけで、自動で行います。
  - 入力が止まって0.5秒たったとき
  - 欄を離れたとき
  - 印刷の前
- **印刷ボタン**：押した操作の中で、タイトルの保存、見出しの描き直し（`flushSync`）、`window.print` を順に同期で行います。そのため、iOS Safari でも印刷画面が開き、紙には必ず最新のタイトルが出ます。保存に失敗しても印刷は続け、知らせを出します。次のきっかけでは同じ値でも保存し直します。
- **白黒でも見分けられる見た目**：印刷の色の丸に 0.5pt の濃い灰色の枠線を付け、絵文字を 11pt にしました。
- **スマートフォンの案内**：幅 767.98px 以下のときだけ、印刷ボタンの下に共有メニューから印刷する案内を出します。

保存の形（`schemaVersion: 1`）と保存の層（`SettingsStorage.ts`）は変えていません。壊れたタイトルを読み込むと、U1 の BR4.3 のとおり全部の区分を初期値で開きます。

作業の進め方：U2 と同じく、承認された計画と TDD の順番どおりに、会話の中で直接作りました。

## 作ったファイル・変えたファイル

| 種類 | ファイル |
| --- | --- |
| データの形と確かめ | 新規：`src/domain/printTitle.ts`（`normalizeTitle`・`checkTitle`）<br>変更：`src/domain/model/types.ts`（`TITLE_MAX_LENGTH`・`TITLE_RAW_MAX_UTF16`） |
| タイトルの持ち主 | 新規：`src/domain/PrintSheetModel.ts`（`createPrintSheet` を `src/ui/PrintSheet.tsx` から移した。`revision`・`clearTitle` を足した） |
| 文言 | `src/i18n/messages.ts`（`print.titleLabel`・`print.titlePlaceholder`・`print.titleCount`・`print.mobileHint`、日本語と英語） |
| 画面 | 新規：`TitleInput`・`MobilePrintHint`<br>書き直し：`PrintPanel`（時計・保存・印刷の流れ）<br>変更：`CalendarScreen`（表示用の写し、`saveTitle`、`flushSync` での印刷）、`PrintSheet`（画面の部品だけにした） |
| 見た目 | `src/styles/app.css`：印刷の領域を縦並びにした。欄とボタンは 44px 以上。案内は 768px 以上で隠す。印刷では色の丸に枠線を付け、絵文字を 11pt にし、操作の領域を隠す |
| 通しのテスト | 新規：`e2e/u4-print-finish.spec.ts`（5本 × Chromium・WebKit） |
| 文書 | `docs/deployment.md`（公開前の印刷の確かめ、手順0〜5）、`.github/pull_request_template.md`（印刷の見た目の確認欄） |
| 実行の設定 | `package.json`（`test:e2e` に U4 の通しのテストを足した） |

## テスト

| 種類 | 結果 |
| --- | --- |
| 単体・画面の部品（全体） | 35ファイル・425件すべて通過。U4 で足した主なもの：printTitle 12、PrintSheetModel 9、TitleInput 6、PrintPanel 12、MobilePrintHint 2、CalendarScreen 8（起動の流れ4・保存と印刷4）、PrintSheet 2、文言 3 |
| カバレッジ（`src/domain`・`src/storage`・`src/i18n`） | 行 99.24%、分岐 94.73%。`printTitle.ts`・`PrintSheetModel.ts` はどちらも行・分岐とも 100% で、報告に出ている |
| ページの大きさ | 圧縮後 86.56KB（上限 200KB） |
| 通しのテスト（全体） | 29件通過、1件は設計どおりに飛ばした（U1 の上限の PDF の確かめは Chromium だけ）。U4 の spec は Chromium と WebKit の両方で5本ずつ通った |

確かめのコマンド（format:check・lint・typecheck・test:unit・test:coverage・build・size・test:e2e）は、すべて終了コード 0 で通りました。

## cicd-pipeline.md の完了条件

1. `PrintSheetModel.ts` と `printTitle.ts` は `src/domain/` にあり、カバレッジの報告に出ている。
2. `package.json` の `test:e2e` に `e2e/u4-print-finish.spec.ts` を足した。
3. U4 の spec が Chromium と WebKit の両方で実行された（10件通過）。
4. `.github/pull_request_template.md` に印刷の確認欄を足した。

## 設計との違い・気づいたこと

- **枠線の太さの確かめ**：通しのテストで、計算後の色の丸の枠線を「0.5pt 以下」で確かめる予定でした。しかし Chromium は、計算後の太さを機器の1画素（1px）に切り上げます。そのため、合格の基準を「実線で、1px 以下」にしました。指定の値（0.5pt）は CSS にそのまま書いてあります。
- **読み込みに失敗したときの知らせ**：壊れたタイトルを読み込んだときの「知らせ」は、今は U1 と同じく記録（コンソール）の理由の記号だけです。画面に出す知らせと、壊れたデータを上書きしない守り（ADR-006）は U3 で作ります。
- **自分の保存の見分け方**：タイトルの変更の番号は増えるだけです。そのため、PrintPanel は「自分の保存で覚えた番号より大きい番号」だけを外からの変更とみなします。これで、親の描き直しが一瞬遅れても、自分の保存を外からの変更と取り違えません。
- **改行の文字**：行区切り（U+2028）と段落区切り（U+2029）は、正規表現に生の文字で書くと構文の誤りになります。そのため、文字コードの集合で取り除く書き方にしました。
- **clearTitle の呼び出し**：「最初の状態に戻す」画面から clearTitle を呼ぶのは U3 の仕事です。U4 では、clearTitle と、番号が外から上がったときの PrintPanel の動き（時計を止めて欄を置き換える）までを作ってテストしました。
- **成功の知らせ**：タイトルの保存では、成功の知らせ（「保存しました」）を出しません。自動の保存のたびに出ると邪魔になるためです。失敗したときだけ知らせを出します。

## 手で確かめること（公開前）

`docs/deployment.md` の「公開前の印刷の確かめ」に沿って、本人が実機で確かめます。対象はパソコンの4つのブラウザ・白黒のプレビュー・iPhone・Android です。確かめられなかった環境は「未確認」と書きます。

## Assumptions & Open Questions

- [assumption] Firefox と Edge の印刷画面も `@page` の A4 横に従う。従わない場合は、手の確かめで見つけて案内を足す。
