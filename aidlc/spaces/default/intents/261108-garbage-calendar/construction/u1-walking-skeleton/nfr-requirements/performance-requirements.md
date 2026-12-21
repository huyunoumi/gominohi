# 速さと使い心地の条件（performance-requirements） — U1 最小版（u1-walking-skeleton）

参照：要件 `inception/requirements-analysis/requirements.md`（NFR1〜NFR4）、U1 の設計 `construction/u1-walking-skeleton/functional-design/functional-spec.md`・`rules.md`（BR5.4・BR6.1〜BR6.4）、回答 `construction/u1-walking-skeleton/nfr-requirements/nfr-requirements-questions.md`。

U1 はサーバーを持たない1枚のページです。通信はページの読み込みだけで、処理はすべて利用者のブラウザの中で行います。そのため、速さの条件は「ページの読み込み」と「画面の切り替わり」だけです。

| ID | 条件 | 合格の基準 | 確かめ方 |
|---|---|---|---|
| NFR1.1 | 対応ブラウザ | Chrome・Safari・Edge・Firefox の最新版（パソコン）、iPhone の Safari と Android の Chrome の最新版で、表示・曜日の選び直し・保存・印刷の画面を開く操作が動く | CI では通しのテストを Chrome 系（Chromium）と Safari 系（WebKit）で動かす（Q3：A）。WebKit は実機の iPhone の Safari と同じではないため、Firefox・Edge・実機の iPhone の Safari・Android の Chrome は build-and-test で手で確かめる |
| NFR1.2 | 印刷の画面 | 上の各環境で、印刷ボタンからブラウザの印刷の画面が開く（iPhone の Safari は共有メニューからの印刷） | build-and-test で手で確かめる |
| NFR2.1 | 画面の幅 | 幅 320px〜1920px で横スクロールが出ない。768px 未満は曜日が縦7行、以上は横7列（BR6.1） | 通しのテストで 320px・768px・1920px の3つの幅を開き、ページの幅が画面の幅を超えないことを測る |
| NFR3.1 | 初めて開く速さ | 開発者ツールの「モバイル・4G相当」で、初めて開いてから操作できるまで3秒以内 | 本番用に作ったページを計測の道具（Lighthouse のモバイル設定）で測る。build-and-test で確かめる |
| NFR3.2 | 2回目以降の速さ | 同じ条件で、2回目以降は1秒以内 | 同上（ブラウザに残った部品を使う状態で測る） |
| NFR3.3 | ページの大きさの上限 | 本番用に作ったプログラムの合計が、圧縮後 200KB 以下 | ビルドのあとに大きさを測る仕組みを CI に入れ、超えたら失敗にする |
| NFR3.4 | 操作への反応 | 保存を押してから曜日カレンダーが変わるまで、ふつうのスマートフォンで目に見える待ちがない（0.1秒以内を目安） | 通しのテストで、保存のあと曜日カレンダーが変わるまでの時間が 1秒を超えないことを確かめる |
| NFR4.1 | 明るさの差 | 用意した10色と白い文字、白い背景と文字の色は 4.5:1 以上（BR6.2） | 色の値を並べた単体テストで、WCAG 2.1 の計算式で確かめる |
| NFR4.2 | 見出しと領域 | 各画面に見出しがあり、階層が飛ばない。曜日カレンダーと印刷の操作が別の領域（BR6.3） | 画面の部品のテストで、見出しの階層と領域の数を確かめる |
| NFR4.3 | 一覧表の文字 | 印刷で 10pt 以上、上限の設定でも A4 横1枚（BR5.4） | 通しのテストの道具で、上限のデータを印刷用の見た目で描いて高さと文字の大きさを測る |

## まとめ

- 外部のフォントや部品は読み込みません（NFR5）。これは速さにも効きます。
- 3秒・1秒の計測は実際の公開環境に近い形で行う必要があるため、build-and-test で確かめます。CI ではページの大きさの上限（NFR3.3）で、遅くなる変更を早めに止めます。

## Assumptions & Open Questions

- [assumption] ページの大きさの上限 200KB（圧縮後）は、React と U1 のプログラムを入れても余裕がある値として決めた。U2〜U4 で足りなくなったら、その作業単位の設計で見直す。
- [assumption] NFR3.4 の 0.1秒は目安で、テストの合否は 1秒とする（CI の機械の速さがばらつくため）。
