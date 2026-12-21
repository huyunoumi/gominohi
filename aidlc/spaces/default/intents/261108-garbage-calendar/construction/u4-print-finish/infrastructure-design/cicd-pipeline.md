# 自動チェックと公開の流れ（cicd-pipeline） — U4 印刷の仕上げ（u4-print-finish）

参照：
- U1 の流れ `construction/u1-walking-skeleton/infrastructure-design/cicd-pipeline.md`
  - CI の9段階、プレビュー、本番への公開、公開後の確認、戻し方、秘密の値の扱い。U4 でもそのまま使う
- U2 の流れ `construction/u2-type-customization/infrastructure-design/cicd-pipeline.md`
  - 戻し先の版で読めるかの確かめ、プルリクエストのひな形
- U4 の作り `construction/u4-print-finish/nfr-design/`（performance-design.md・security-design.md・logical-components.md）
- 進め方 `team.md`（Way of Working・Testing Posture・Deployment）

U4 は U1 の流れを変えません。各段階が確かめる中身を足すだけです。新しい手順（job）・秘密の値・外部のサービスは足しません。

## CI の各段階で U4 が足すもの

| 順番 | 段階 | U4 で足すこと | 失敗の条件 | 関係する条件 |
|---|---|---|---|---|
| 1 | 準備 | なし | U1 のまま | — |
| 2 | 整形 | なし（U4 の新しいファイルも対象） | U1 のまま | team.md の Code Style |
| 3 | 静的チェック | なし（U1 の `dangerouslySetInnerHTML` と通信の書き方の禁止が、タイトルの表示と U4 の部品にもかかる） | 1つでも違反がある | NFR6.6 |
| 4 | 型チェック | `onSaveTitle` の戻り値 `{ result, revision }` と `PrintSheetModel` の型で、画面と決まりの層のずれを止める | 型の誤りがある | NFR7.10 |
| 5 | 単体・画面の部品のテスト | 次のテストを足す。`src/domain/printTitle.ts`・`PrintSheetModel.ts` は行カバレッジの対象<br>- 決まりの層：タイトルの整えと確かめ（改行・前後の空白・30文字・UTF-16 の1000と1001・1MB・文字列でない値）、clearTitle と revision<br>- 起動の流れ：壊れたタイトルで全区分が初期値になり、知らせが出る<br>- 画面の部品：0.5秒の区切り（偽の時計）、欄を離れたとき、変換中（IME）、印刷の同期の流れ（flushSync のあとの見出し、window.print が1回）、保存の失敗でも印刷する、clearTitle のあとに古い値を書かない、自分の保存で欄を上書きしない、入力欄の属性（autocomplete・spellcheck など）、ラベルと文字数の結び付き、XSS のタイトル、記録にタイトルを出さない | テストの失敗、または行カバレッジが 80% 未満 | NFR3.8・NFR3.9・NFR4.9・NFR5.7・NFR5.9・NFR6.6・NFR7.8〜NFR7.10・NFR9.7 |
| 6 | ビルド | なし | U1 のまま | — |
| 7 | ページの大きさ | なし（U1 の上限 200KB） | 200KB を超える | NFR3.10 |
| 8 | 弱点の検査 | なし（依存部品を足さない） | U1 のまま | NFR8.3 |
| 9 | 通しのテスト | `e2e/u4-print-finish.spec.ts` を作り、package.json の `test:e2e` の対象に足す。中身は次のとおり<br>- タイトルを入れる → 開き直す → 印刷の見た目で見出しに出る<br>- 上限のデータと30文字のタイトルで、Chromium は `page.pdf` が1ページ、WebKit は `.print-sheet` の高さが 190mm 以下<br>- 文字は 10pt 以上、色の丸の枠線は 0.5pt<br>- 画面の部品（操作の領域・知らせ・小窓・案内）が印刷に出ない<br>- 幅 320px ではみ出さない<br>- 外への通信が0件、CSP の違反が0件、XSS のタイトルで dialog が出ない | 1つでも失敗 | NFR1.4・NFR2.3・NFR4.8・NFR5.8・NFR6.6・NFR9.8 |

`test:unit` と `test:coverage` の対象のフォルダは U1 のままで、スクリプトは変えません。書き分けると次のとおりです。

- 行カバレッジ 80% の対象：`src/domain`・`src/storage`・`src/i18n`。U4 の `printTitle.ts`・`PrintSheetModel.ts` は `src/domain/` に置くので、対象に入ります。
- テストは走るが数値の条件にならないもの：`src/ui`。TitleInput・MobilePrintHint・PrintPanel などが入ります。

## code-generation の完了条件（U4 で CI が静かに外れないための確認）

1. `PrintSheetModel.ts` と `printTitle.ts` が `src/domain/` にあり、カバレッジの報告に出ていること。
2. package.json の `test:e2e` に `e2e/u4-print-finish.spec.ts` を足したこと。今のスクリプトはファイル名を並べる方式なので、足し忘れると CI は緑のまま U4 の通しのテストが走らない。
3. 通しのテストの結果で、U4 の spec が Chromium と WebKit の両方で実行されたこと。
4. `.github/pull_request_template.md` に、印刷の確認欄が入ったこと。通しのテストでは、印刷を押す前に `window.print` を何もしない関数に差し替えます。印刷画面で止まらないようにするためです。

## Vercel のプレビュー・本番への公開・公開後の確認

U1 と同じです。

- プルリクエストごとにプレビューを作る。
- `main` に取り込むと本番に公開する。
- 公開後の確認で、応答・見出し・CSP の値を確かめる。

U4 で vercel.json を変えないので、公開後の確認が比べる CSP の値も変わりません（NFR10.3）。

## 実機の印刷の確かめ（U4 で足す手順）

自動のテストでは、実機の印刷画面と紙を確かめられません。そこで、docs/deployment.md に「公開前の印刷の確かめ」を足します（NFR1.4・BR2.7）。

0. 開き方：Vercel のプレビューにログインが要る場合は、その端末のブラウザで Vercel にログインしてから開く。ログインできない端末では、手元のパソコンで `npm run build && npm run preview -- --host` を動かし、同じネットワークの端末から開いてもよい。持っていない端末・開けなかった端末は「未確認」と書いてよい（NFR1.4）。
1. プレビューの URL を、パソコンの Chrome・Safari・Edge・Firefox で開く。上限に近い設定と30文字のタイトルを入れて印刷を押す。プレビューが A4 横1枚・7列で出ることを確かめる。
2. 印刷画面で「カラー」を白黒（グレースケール）にする。種類をアイコンと名前で見分けられることを目で確かめる（NFR4.8）。
3. iPhone の Safari で開き、印刷ボタンを押して印刷画面が開くことを確かめる。開かない場合は、共有メニューの「プリント」から PDF に保存できることを確かめる。
4. Android の Chrome で開き、印刷ボタンから「PDF として保存」ができることを確かめる。
5. 確かめた環境・版・結果を、プルリクエストの本文に書く。確かめられなかった環境は「未確認」と書く。

この手順は人の手順なので、ブランチ保護では強制できません。忘れないよう、プルリクエストのひな形（`.github/pull_request_template.md`）に「印刷の見た目を変えたか／変えたなら実機の印刷の確かめの結果」の確認欄を足します。

## 戻し方

U1 の戻し方（Vercel で直前の版を本番に昇格させる）を使います。U4 は保存の形も値の範囲も変えないので、U2 で足した「戻し先の版で読めるかの確かめ」は要りません。

## 秘密の値の扱い

U1 と同じです。秘密の値は使いません。他人のフォークからのプルリクエストで動く自動チェックにも、秘密の値を渡しません。

## 段階と取り込みの条件の対応

| 段階 | 取り込みの条件になるか |
|---|---|
| CI の自動チェック（1〜9、U4 の追加分を含む） | なる（ブランチ保護で必須） |
| Vercel のプレビューのビルド | なる |
| 実機の印刷の確かめ | ならない（人の手順）。プルリクエストのひな形の確認欄で忘れないようにする |
| 公開後の確認 | ならない（取り込んだあとに動く） |

## Assumptions & Open Questions

- [assumption] U4 の通しのテストで CI の時間が延びるが、無料の範囲（公開リポジトリは無料）で収まる。
