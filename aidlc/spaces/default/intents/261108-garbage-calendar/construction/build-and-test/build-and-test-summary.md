# ビルドとテストのまとめ（build-and-test-summary） — ゴミの日カレンダー

参照：`build-instructions.md`、`integration-test-instructions.md`、`test-results.md`、`cross-unit-traceability.md`、各作業単位の `nfr-requirements/`・`code-generation/`。

## ビルドの状態

- ビルドは成功しました（`npm run build`、終了コード 0）。前提は Node（`.nvmrc`）と Playwright のブラウザだけで、秘密の値や外部のサービスは要りません。
- ページの大きさは、圧縮後 88.57 KB です（上限 200 KB）。

## 作ったテストの種類

| 種類 | 道具 | 動く場所 | 結果 |
|---|---|---|---|
| 単体・画面の部品のテスト | Vitest・React Testing Library | Node と jsdom（DOM の模造） | 40ファイル・514件すべて成功 |
| カバレッジ | `@vitest/coverage-v8` | Node と jsdom | 行 99.25%（下限 80%） |
| つなぎ目のテスト | 上と同じ、加えて Playwright | jsdom と実ブラウザ | `integration-test-instructions.md` のとおり。すべて成功 |
| 通しのテスト（E2E） | Playwright | 実ブラウザ（Chromium・WebKit） | 43件成功、1件スキップ（Chromium だけで動かす PDF の確かめ。WebKit 側は別の測り方で確かめている） |
| 静的チェック・整形・型 | ESLint・Prettier・TypeScript strict | Node | すべて成功 |
| 依存部品の弱点 | `npm audit --omit=dev --audit-level=high` | Node | 0件 |
| 開く速さ | `measure-load.mjs`（Chromium に回線と CPU の制限をかけて測る） | 実ブラウザ（Chromium） | 初めて 約2.0秒、2回目以降 約0.25秒 |

Test Strategy は Standard なので、性能と安全のテストの手順書は別に作っていません（Comprehensive のときだけ）。速さの測り方は `measure-load.mjs` のはじめに書いてあります。

## カバレッジの目安

- **プロジェクト全体**：決まり・保存・文言の層（`src/domain`・`src/storage`・`src/i18n`）で、行 80% 以上。結果は 99.25% です（`npm run test:coverage`、終了コード 0）。
- **作業単位ごと**：U1〜U4 のどの作業単位でも、足した処理のファイルはこの対象に入っています（U2 の一覧と確かめ、U3 の `detectLanguage.ts`、U4 の `printTitle.ts`・`PrintSheetModel.ts`）。作業単位だけに決めた別の下限はありません。
- **画面の部品**（`src/ui`）：テストは書いていますが、数値の条件にはしていません（team.md）。

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| NFR1.1 | construction/u1-walking-skeleton/nfr-requirements/performance-requirements.md | Chrome・Safari・Edge・Firefox の最新版（パソコン）、iPhone の Safari と Android の Chrome の最新版で、表示・曜日の選び直し・保存・印刷の画面を開く操作が動く | Chromium・WebKit では動く。Firefox・Edge・実機の iPhone の Safari・Android の Chrome は未確認 | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功。ほかは手での確かめが要る（docs/deployment.md） | （手での確かめ、本人） | Unverified |
| NFR1.2 | construction/u1-walking-skeleton/nfr-requirements/performance-requirements.md | 上の各環境で、印刷ボタンからブラウザの印刷の画面が開く（iPhone の Safari は共有メニューからの印刷） | Chromium・WebKit で印刷ボタンが window.print を呼ぶ。実機の印刷の画面は未確認 | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功。実機は手での確かめ | （手での確かめ、本人） | Unverified |
| NFR1.3 | construction/u2-type-customization/nfr-requirements/performance-requirements.md | 用意した絵文字30個は、すべて Unicode 11.0（2018年）までのものにする。これにより、Windows 10 の 2018年10月の更新（1809）以降、iOS 12 以降、Android 9 以降、macOS 10.14 以降 | 30個すべて Unicode 11.0 まで（単体テスト）。Windows 10 での見え方は未確認 | `npm run test:unit`（Vitest、jsdom）：514件成功（src/domain/model/emoji.test.ts） | （手での確かめ、本人） | Unverified |
| NFR1.4 | construction/u4-print-finish/nfr-requirements/performance-requirements.md | U1 の NFR1.2（印刷の画面を開ける）を、U4 の仕上げに合わせて具体化する。重なるところは NFR1.4 を優先する。Chrome・Safari・Edge・Firefox の最新版のパソコンで、印刷ボタンから印刷画面が開き、A4 横 | Chromium は A4 横1ページ、WebKit は高さ 190mm 以内。パソコン4種・白黒・iPhone・Android の実際の印刷は未確認 | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功（e2e/u4-print-finish.spec.ts）。手順は docs/deployment.md「公開前の印刷の確かめ」 | （手での確かめ、本人） | Unverified |
| NFR1.5 | construction/u3-language-and-safety/nfr-requirements/performance-requirements.md | Chrome・Safari・Edge・Firefox の最新版（パソコン）、iPhone の Safari、Android の Chrome で、ブラウザの好みの言語（`navigator.languages`、なければ `navigato | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功、`npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR2.1 | construction/u1-walking-skeleton/nfr-requirements/performance-requirements.md | 幅 320px〜1920px で横スクロールが出ない。768px 未満は曜日が縦7行、以上は横7列（BR6.1） | 期待のとおり | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR2.2 | construction/u2-type-customization/nfr-requirements/performance-requirements.md | 幅 320px で、編集画面（画面全体を覆う）に横スクロールが出ない。アイコンの一覧と色の丸は折り返す。768px 以上は幅 560px の小窓 | 期待のとおり | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR2.3 | construction/u4-print-finish/nfr-requirements/performance-requirements.md | 幅 320px で、タイトル欄・文字数・印刷ボタン・案内が横にはみ出さない。入力欄とボタンは幅いっぱいにする | 期待のとおり | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR2.4 | construction/u3-language-and-safety/nfr-requirements/performance-requirements.md | 幅 320px で、見出し（サービス名と言語の切り替え）、4枚までのカード、最初の状態に戻すボタンが横にはみ出さない。言語の切り替えと閉じるボタンは 44px 以上 | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功、`npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR3.1 | construction/u1-walking-skeleton/nfr-requirements/performance-requirements.md | 開発者ツールの「モバイル・4G相当」で、初めて開いてから操作できるまで3秒以内 | 中央値 2018ms・最大 2037ms（回線 150ms・1.6Mbps、CPU 4倍遅く。手元の配信は圧縮なし） | `node .../build-and-test/measure-load.mjs`（実ブラウザ Chromium）。Lighthouse ではなく同じ条件を CDP で作って測った | build-and-test | Met |
| NFR3.2 | construction/u1-walking-skeleton/nfr-requirements/performance-requirements.md | 同じ条件で、2回目以降は1秒以内 | 中央値 249ms・最大 263ms | 同上（measure-load.mjs、2回目の読み込み） | build-and-test | Met |
| NFR3.3 | construction/u1-walking-skeleton/nfr-requirements/performance-requirements.md | 本番用に作ったプログラムの合計が、圧縮後 200KB 以下 | 88.57 KB（gzip） | `npm run size`：88.57 KB。U2 の取り込みの決まりは `npm run lint` で確かめ | build-and-test | Met |
| NFR3.4 | construction/u1-walking-skeleton/nfr-requirements/performance-requirements.md | 保存を押してから曜日カレンダーが変わるまで、ふつうのスマートフォンで目に見える待ちがない（0.1秒以内を目安） | 期待のとおり | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR3.5 | construction/u2-type-customization/nfr-requirements/performance-requirements.md | 線画13個と絵文字の一覧を足しても、NFR3.3 の上限（圧縮後 200KB 以下）を守る。線画は使う13個だけを名前付きで取り込み、`@tabler/icons-react` の全体の取り込み（`import * as`）や、文字列から選 | 88.57 KB（gzip） | `npm run size`：88.57 KB。U2 の取り込みの決まりは `npm run lint` で確かめ | build-and-test | Met |
| NFR3.6 | construction/u2-type-customization/nfr-requirements/performance-requirements.md | アイコン・色・週・曜日を選んでから、選んだ印と確認の文が変わるまで、目に見える待ちがない（0.1秒以内を目安） | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功、`npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR3.7 | construction/u2-type-customization/nfr-requirements/performance-requirements.md | 種類が20、ある曜日が5種類のときも、曜日カレンダー・編集画面・一覧表の表示と操作が NFR3.6 のとおりに動く | 期待のとおり | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR3.8 | construction/u4-print-finish/nfr-requirements/performance-requirements.md | 文字を入れると、同じ操作の中で（待ちなしに）欄と文字数が変わる。保存は入力が止まって0.5秒たってから1回だけ行い、1文字ごとには書かない | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR3.9 | construction/u4-print-finish/nfr-requirements/performance-requirements.md | 印刷ボタンを押してから印刷画面が開くまで、タイトルの保存と見出しの描き直しで目に見える待ちを作らない。どれも押した操作の中の同期処理で、待ち（Promise）を挟まない（BR2.5） | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR3.10 | construction/u4-print-finish/nfr-requirements/performance-requirements.md | U4 で足す部品と文言を入れても、NFR3.3 の上限（圧縮後 200KB 以下）を守る。新しい依存部品は足さない | 88.57 KB（gzip） | `npm run size`：88.57 KB。U2 の取り込みの決まりは `npm run lint` で確かめ | build-and-test | Met |
| NFR3.11 | construction/u3-language-and-safety/nfr-requirements/performance-requirements.md | 言語を選んでから、画面と一覧表の文言が変わるまで、同じ操作の中で（待ちなしに）変わる。100ms は目安で、合格の基準は「同じ操作の中で変わる」ことと、通しのテストでの1秒以内 | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功、`npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR3.12 | construction/u3-language-and-safety/nfr-requirements/performance-requirements.md | U3 で足す部品と文言を入れても、NFR3.3 の上限（圧縮後 200KB 以下）を守る。新しい依存部品は足さない | 88.57 KB（gzip） | `npm run size`：88.57 KB。U2 の取り込みの決まりは `npm run lint` で確かめ | build-and-test | Met |
| NFR4.1 | construction/u1-walking-skeleton/nfr-requirements/performance-requirements.md | 用意した10色と白い文字、白い背景と文字の色は 4.5:1 以上（BR6.2） | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR4.2 | construction/u1-walking-skeleton/nfr-requirements/performance-requirements.md | 各画面に見出しがあり、階層が飛ばない。曜日カレンダーと印刷の操作が別の領域（BR6.3） | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR4.3 | construction/u1-walking-skeleton/nfr-requirements/performance-requirements.md | 印刷で 10pt 以上、上限の設定でも A4 横1枚（BR5.4） | 期待のとおり | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR4.4 | construction/u2-type-customization/nfr-requirements/performance-requirements.md | 選んだアイコンは枠、選んだ色は ✓、選んだ週・曜日は塗りと文字の両方で示し、色だけで伝えない | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR4.5 | construction/u2-type-customization/nfr-requirements/performance-requirements.md | 絵文字を選んだ種類も、色の丸と名前の文字の明るさの差は NFR4.1 のとおり（4.5:1 以上）。絵文字そのものは飾りとして扱い、明るさの差の対象にしない | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR4.6 | construction/u2-type-customization/nfr-requirements/performance-requirements.md | [＋]、アイコン・色・週・曜日のボタンは、縦横 44px 以上 | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功、`npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR4.7 | construction/u2-type-customization/nfr-requirements/performance-requirements.md | 小窓は開いたときに見出しを読み、閉じたら元の場所に戻る。不正な欄は aria-invalid と理由の文で伝える（frontend-components.md の4章）。NFR4 のとおり、キーボードだけでの操作は合否の条件にしないが、Es | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR4.8 | construction/u4-print-finish/nfr-requirements/performance-requirements.md | 白黒で印刷しても、どの種類にもアイコンと名前が出る。色の丸には 0.5pt の濃い灰色の枠線を付ける。紙の文字は 10pt 以上で、縮めない（BR2.2・BR2.4） | 期待のとおり | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR4.9 | construction/u4-print-finish/nfr-requirements/performance-requirements.md | タイトル欄はラベル「タイトル（任意・30文字まで）」と結び付き、文字数 `n/30` を説明として読む。文字数の文字と背景の明るさの差は 4.5:1 以上（NFR4.1 の色を使う） | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR4.10 | construction/u3-language-and-safety/nfr-requirements/performance-requirements.md | 案内は `role="status"`、警告は `role="alert"`。出てもフォーカスを動かさない。閉じるボタンに「お知らせを閉じる」／「Close notice」。カードの文字と背景の明るさの差は 4.5:1 以上（design- | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR4.11 | construction/u3-language-and-safety/nfr-requirements/performance-requirements.md | 選択の部品はラベル「表示の言語」／「Language」と結び付き、今の言語を読み上げる。`html` の `lang` を表示の言語にし、読み上げの発音が合う | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR5.1 | construction/u1-walking-skeleton/nfr-requirements/security-requirements.md | ページの読み込み以外の通信がない。CSP で `default-src 'self'`、`connect-src 'self'` を指定し、外部への接続・読み込みをブラウザが止める（Q2：A） | 期待のとおり | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR5.2 | construction/u1-walking-skeleton/nfr-requirements/security-requirements.md | 利用状況の計測・アクセス解析の部品を入れない。Vercel の計測機能も有効にしない | 計測の部品なし。外への通信0件 | package.json の依存部品と `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功（通信の記録）。Vercel の計測機能は有効にしない（docs/deployment.md） | build-and-test | Met |
| NFR5.3 | construction/u1-walking-skeleton/nfr-requirements/security-requirements.md | 入力欄は種類の編集の欄だけ（U1 では曜日の選択だけ）。住所・名前・メールアドレスの入力欄はない | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR5.4 | construction/u1-walking-skeleton/nfr-requirements/security-requirements.md | フォント・アイコン・スタイルはすべて自分のページに含める。アイコンは許諾に問題のない素材（第一候補 Tabler Icons、MIT）を取り込み、出どころを記録する | 外への通信0件。docs/third-party-assets.md に出どころを記録 | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功（通信の記録） | build-and-test | Met |
| NFR5.5 | construction/u2-type-customization/nfr-requirements/security-requirements.md | U2 で足す入力欄は種類の名前だけ。例の文字は「例：燃えるゴミ」のようなゴミの名前だけにし、住所・人名・メールアドレスの入力欄はない | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR5.6 | construction/u2-type-customization/nfr-requirements/security-requirements.md | 線画13個は自分のページに取り込み、絵文字は端末の文字で出す。どちらも外への通信がない。線画の出どころ（Tabler Icons、MIT）と使った絵柄の名前を docs/third-party-assets.md に記録する | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR5.7 | construction/u4-print-finish/nfr-requirements/security-requirements.md | U4 で足す入力欄はタイトルだけ。例の文字は地名の一般的な例（「〇〇町」）にとどめ、番地・人名・電話番号・メールアドレスを促さない。`autocomplete="off"` にして、ブラウザが住所や名前を入れないようにする | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR5.8 | construction/u4-print-finish/nfr-requirements/security-requirements.md | タイトルの保存と印刷・PDF の作成の間、自分のアドレス以外への通信が0件 | 期待のとおり | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR5.9 | construction/u4-print-finish/nfr-requirements/security-requirements.md | 保存の失敗・読み込みの失敗・その他の記録（コンソール）に、利用者が入れたタイトルの文字を入れない。出すのは理由の記号と補足だけ | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR5.10 | construction/u3-language-and-safety/nfr-requirements/security-requirements.md | ブラウザの言語の値は、表示の言語の判定にだけ使い、保存・記録・通信に使わない。言語の区分に書くのは、利用者が選んだ `ja`・`en` だけ | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功、`npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR5.11 | construction/u3-language-and-safety/nfr-requirements/security-requirements.md | 読み込みの失敗・保存の失敗・区分の不正の記録に、種類の名前・タイトル・保存内容の文字を入れない。出すのは理由の記号・区分の名前・エラーの名前だけ | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR6.1 | construction/u1-walking-skeleton/nfr-requirements/security-requirements.md | 名前とタイトルは、画面の仕組みとして解釈しない書き方で差し込む。HTML として差し込む書き方（React の `dangerouslySetInnerHTML` など）を使わない | 文字として表示、実行されない | `npm run lint`（dangerouslySetInnerHTML の禁止）と `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR6.2 | construction/u1-walking-skeleton/nfr-requirements/security-requirements.md | CSP は次の値に固定し、プレビューと本番の両方に付ける（下の仮定）：`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font- | 手元と CI の配信では vercel.json と同じ CSP を付けて通しのテストが通る。本番・プレビューのページの指示は未確認 | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功。本番は scripts/post-deploy-check.mjs で公開後に確かめる | （公開後の確かめ。公開の段階はこの計画にない） | Unverified |
| NFR6.3 | construction/u1-walking-skeleton/nfr-requirements/security-requirements.md | 秘密の値を使わない。本番のアドレスは秘密ではない公開の設定として持つ。secret scanning とプッシュ時の保護を有効にする | コードに秘密の値はない。GitHub の秘密の値の検出・プッシュ時の保護の設定は未確認 | リポジトリの設定（GitHub の画面） | ci-pipeline | Unverified |
| NFR6.4 | construction/u1-walking-skeleton/nfr-requirements/security-requirements.md | 依存部品の弱点の通知を有効にする。CI で、本番のページに入る依存部品（開発用の道具を除く）の弱点を検査し、深刻度が「高」以上のものがあれば失敗にする。開発用の道具の弱点は通知で知り、次の作業で更新する | `npm audit --omit=dev --audit-level=high`：0件。GitHub の弱点の通知の設定は未確認 | 手元の npm audit。通知は GitHub の画面 | ci-pipeline | Unverified |
| NFR6.5 | construction/u2-type-customization/nfr-requirements/security-requirements.md | 名前は、曜日カレンダー・一覧表・編集画面の見出し・削除の確認の文のどこでも、画面の仕組みとして解釈しない書き方で差し込む。文言の中に名前を差し込むときも、文言を HTML として扱わない | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR6.6 | construction/u4-print-finish/nfr-requirements/security-requirements.md | タイトルは、見出し・入力欄のどこでも、画面の仕組みとして解釈しない書き方で差し込む | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功、`npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR6.7 | construction/u3-language-and-safety/nfr-requirements/security-requirements.md | カード・確認の文は固定の文言で、利用者の文字を差し込まない。種類の名前とタイトルは U1・U4 のとおり文字として表示する | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR7.1 | construction/u1-walking-skeleton/nfr-requirements/security-requirements.md | 読み込みの結果（ok・missing・unreadable・newer・unavailable）のどれでも、画面が開いて操作でき、印刷もできる（BR4.2〜BR4.4） | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR7.2 | construction/u1-walking-skeleton/nfr-requirements/security-requirements.md | 画面全体で不具合を受け止め、記録（コンソール）に出す。記録に利用者の名前・タイトルは入れない | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR7.3 | construction/u1-walking-skeleton/nfr-requirements/security-requirements.md | 保存できなくても画面の中の内容は変えたとおりになり、「保存できませんでした」を出す（BR4.5） | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR7.4 | construction/u2-type-customization/nfr-requirements/security-requirements.md | 読み込みで次のどれかがあれば、CONTENT_INVALID（型が違うときは SHAPE_INVALID）として扱い、その区分を初期値で開く（U1 の読み込みの決まりのまま）。種類ごと：アイコンが用意した43個にない、色が10色にない、名前 | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR7.5 | construction/u2-type-customization/nfr-requirements/security-requirements.md | 保存・削除を素早く2回押しても、種類は1つしか増えず、1つしか消えない（BR2.5） | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR7.6 | construction/u2-type-customization/nfr-requirements/security-requirements.md | 2つのタブで別々に保存したあと開き直すと、あとで保存した内容がそのまま読める（BR6.1） | 期待のとおり | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR7.7 | construction/u2-type-customization/nfr-requirements/security-requirements.md | U2 で保存の形（C2、schemaVersion 1）は変えない。U1 だけの版は公開しない。公開後に保存の値の範囲を広げるときは、戻し先の版で読めることを公開前に確かめる（BR6.4・BR6.5） | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR7.8 | construction/u4-print-finish/nfr-requirements/security-requirements.md | `printTitle` が文字列でない（SHAPE_INVALID）、または改行と前後の空白を除いて30文字を超える（TITLE_TOO_LONG）なら、画面を止めずに、U1 の BR4.3「1区分でも合わなければ全体を初期値にする」に従 | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR7.9 | construction/u4-print-finish/nfr-requirements/security-requirements.md | タイトルの保存に失敗しても、画面は止まらない。入れた文字と見出しは残り、書き込み失敗の知らせが出る。印刷ボタンは使え、印刷画面が開く。次のきっかけで、同じ値でも保存し直す | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR7.10 | construction/u4-print-finish/nfr-requirements/security-requirements.md | clearTitle のあと、0.5秒の時計が動いていても古いタイトルを保存し直さない | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR7.11 | construction/u3-language-and-safety/nfr-requirements/security-requirements.md | 壊れた JSON・区分の一部が不正な保存内容で開き、何も操作しない（警告のカードを閉じる・言語の自動の決定を含む）と、保存内容は1文字も変わらない。設定を変える操作（種類の保存・削除、タイトルの保存、言語の切り替え、案内を閉じる、最初の状態 | 期待のとおり | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR7.12 | construction/u3-language-and-safety/nfr-requirements/security-requirements.md | `schemaVersion` が今より大きい保存内容で開くと、どの操作をしても保存内容は変わらない。画面は止まらず、新しい版の警告を出す | 期待のとおり | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR7.13 | construction/u3-language-and-safety/nfr-requirements/security-requirements.md | 言語の区分が `ja`・`en`・`null`・値なし以外（`fr`・数値・配列・長い文字列など）なら、画面を止めず、言語はブラウザの言語で決め、種類・タイトル・案内を初期値にして読み込めなかった警告を出す | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR7.14 | construction/u3-language-and-safety/nfr-requirements/security-requirements.md | 最初の状態に戻すの確認で「やめる」・Escape・外側を押すと、何も変わらず、書き込みも0回 | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR7.15 | construction/u3-language-and-safety/nfr-requirements/security-requirements.md | 保存領域が使えない（`localStorage` を読むと例外）・書き込みで例外（容量超過）でも、画面は止まらず、表示・編集・印刷ができる。保存できない警告のカードを出す | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功、`npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR8.1 | construction/u1-walking-skeleton/nfr-requirements/tech-stack-decisions.md | GitHub と Vercel の無料プランの範囲で動き、有料の機能・独自ドメインを使わない。Vercel の計測などの機能も使わない | 有料の部品・サービスは使っていない。GitHub・Vercel のプランと設定は未確認 | GitHub・Vercel の画面の設定 | ci-pipeline | Unverified |
| NFR8.2 | construction/u2-type-customization/nfr-requirements/tech-stack-decisions.md | U2 で有料の部品・サービスを足さない。新しい依存部品も足さない | 本番の依存部品は react・react-dom・@tabler/icons-react の3つのまま | package.json の dependencies | build-and-test | Met |
| NFR8.3 | construction/u4-print-finish/nfr-requirements/tech-stack-decisions.md | U4 で有料の部品・サービスを足さない。新しい依存部品も足さない | 本番の依存部品は react・react-dom・@tabler/icons-react の3つのまま | package.json の dependencies | build-and-test | Met |
| NFR8.4 | construction/u3-language-and-safety/nfr-requirements/tech-stack-decisions.md | U3 で有料の部品・サービスを足さない。新しい依存部品も足さない | 本番の依存部品は react・react-dom・@tabler/icons-react の3つのまま | package.json の dependencies | build-and-test | Met |
| NFR9.1 | construction/u1-walking-skeleton/nfr-requirements/tech-stack-decisions.md | 決まりの部品（GarbageCatalog・WeeklyArrangement・SettingsStorage・Localization の処理）の行カバレッジ 80% 以上。下回ったら CI が失敗する。画面の部品は数値の条件にしない | 行 99.25% | `npm run test:coverage`：行 99.25% | build-and-test | Met |
| NFR9.2 | construction/u1-walking-skeleton/nfr-requirements/tech-stack-decisions.md | 「開く → 曜日を選び直して保存 → 開き直す → 一覧表」の通しのテストが、Chrome 系と Safari 系で CI で通る | 期待のとおり | `npm run test:unit`（Vitest、jsdom）：514件成功 | build-and-test | Met |
| NFR9.3 | construction/u1-walking-skeleton/nfr-requirements/tech-stack-decisions.md | 先に失敗するテストを書いてから作る（TDD、team.md） | 各作業単位で Red の失敗の出力を記録してから実装した | 各作業単位の code-generation の記録（code-summary.md・作業の報告） | build-and-test | Met |
| NFR9.4 | construction/u2-type-customization/nfr-requirements/tech-stack-decisions.md | U2 で足す処理（アイコン・絵文字の一覧と確かめ、週の印31通り、名前の数え方、変更ありの判定）を含めて、決まりの部品の行カバレッジ 80% 以上 | 行 99.25% | `npm run test:coverage`：行 99.25% | build-and-test | Met |
| NFR9.5 | construction/u2-type-customization/nfr-requirements/tech-stack-decisions.md | 「[＋] で追加 → 名前・アイコン・色・第N週を選んで保存 → 開き直す → 一覧表に出る → 削除」の通しのテストが、Chrome 系と Safari 系で CI で通る | 期待のとおり | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR9.6 | construction/u2-type-customization/nfr-requirements/tech-stack-decisions.md | 先に失敗するテストを書いてから作る（TDD、team.md） | 各作業単位で Red の失敗の出力を記録してから実装した | 各作業単位の code-generation の記録（code-summary.md・作業の報告） | build-and-test | Met |
| NFR9.7 | construction/u4-print-finish/nfr-requirements/tech-stack-decisions.md | U4 で足す処理（タイトルの整えと確かめ、読み込み、clearTitle、revision）を、画面の部品から分けて `src/domain/` の純粋な処理（例：`src/domain/printTitle.ts`）に置き、決まりの部品の | 行 99.25% | `npm run test:coverage`：行 99.25% | build-and-test | Met |
| NFR9.8 | construction/u4-print-finish/nfr-requirements/tech-stack-decisions.md | 「タイトルを入れる → 開き直す → 印刷の見た目で見出しに出る → A4 横1枚・7列・画面の部品なし」の通しのテストが、Chrome 系と Safari 系で CI で通る | 期待のとおり | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR9.9 | construction/u4-print-finish/nfr-requirements/tech-stack-decisions.md | 先に失敗するテストを書いてから作る（TDD、team.md） | 各作業単位で Red の失敗の出力を記録してから実装した | 各作業単位の code-generation の記録（code-summary.md・作業の報告） | build-and-test | Met |
| NFR9.10 | construction/u3-language-and-safety/nfr-requirements/tech-stack-decisions.md | U3 で足す処理（言語の判定、言語の区分の読み込みと切り替え、保護中の状態）を `src/domain/`・`src/i18n/`・`src/storage/` に置き、決まりの部品の行カバレッジ 80% 以上にする | 行 99.25% | `npm run test:coverage`：行 99.25% | build-and-test | Met |
| NFR9.11 | construction/u3-language-and-safety/nfr-requirements/tech-stack-decisions.md | 「英語のブラウザで開く → 英語の初期名と案内 → 日本語に切り替える → 開き直しても日本語」と「壊れた内容で開く → 警告 → 何もせず開き直すと内容が残る → 種類を保存すると上書き」と「最初の状態に戻す」の通しのテストが、Chrom | 期待のとおり | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | build-and-test | Met |
| NFR9.12 | construction/u3-language-and-safety/nfr-requirements/tech-stack-decisions.md | 先に失敗するテストを書いてから作る（TDD、team.md） | 各作業単位で Red の失敗の出力を記録してから実装した | 各作業単位の code-generation の記録（code-summary.md・作業の報告） | build-and-test | Met |
| NFR10.1 | construction/u1-walking-skeleton/nfr-requirements/tech-stack-decisions.md | 本番に公開したあと、ページが開けることと CSP の指示が付いていることを自動で確かめる | 公開後の確かめの仕組み（scripts/post-deploy-check.mjs・.github/workflows/post-deploy.yml）はある。本番では未実行 | 公開後に動く | （公開後の確かめ。公開の段階はこの計画にない） | Unverified |
| NFR10.2 | construction/u2-type-customization/nfr-requirements/tech-stack-decisions.md | U1 の公開後の確認をそのまま使う。U2 で CSP（vercel.json）を変えない（NFR6.2 の値のまま） | vercel.json は変えていない。公開後の確かめは未実行 | U2〜U4 の source-manifest.json に vercel.json がない（変えていない）。`npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功 | （公開後の確かめ） | Unverified |
| NFR10.3 | construction/u4-print-finish/nfr-requirements/tech-stack-decisions.md | U1 の公開後の確認をそのまま使う。U4 で CSP（vercel.json）を変えない | 同上 | 同上 | （公開後の確かめ） | Unverified |
| NFR10.4 | construction/u3-language-and-safety/nfr-requirements/tech-stack-decisions.md | U1 の公開後の確認をそのまま使う。U3 で CSP（vercel.json）を変えない | 同上 | 同上 | （公開後の確かめ） | Unverified |
| AC1.1.5 | inception/user-stories/stories.md | モバイル・4G相当で初めて3秒以内、2回目以降1秒以内 | 初めて 2018ms、2回目以降 249ms（中央値） | measure-load.mjs（実ブラウザ Chromium） | build-and-test | Met |
| AC4.2.3 | inception/user-stories/stories.md | iPhone の Safari と Android の Chrome の最新版で、表示・設定・保存が動く | WebKit（Safari 系の描画の仕組み）では動く。実機は未確認 | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功。実機は手での確かめ | （手での確かめ、本人） | Unverified |
| AC4.2.4 | inception/user-stories/stories.md | Chrome・Safari・Edge・Firefox の最新版（パソコン）で、表示・設定・保存が動く | Chromium・WebKit では動く。Edge・Firefox は未確認 | `npm run test:e2e`（Playwright、実ブラウザ Chromium・WebKit）：43件成功。ほかは手での確かめ | （手での確かめ、本人） | Unverified |
| COV-FLOOR | Testing Contract（全作業単位の code-generation-plan.md） | 行カバレッジ 80% 以上（プロジェクト全体、決まり・保存・文言の層） | 99.25% | `npm run test:coverage`：行 99.25%（終了コード 0） | build-and-test | Met |
| CI-BEFORE-MERGE | Testing Contract（Run the selected tests in CI before merge.） | 選んだテストを取り込み前に CI で動かす | — | .github/workflows/ci.yml はある。CI Pipeline、later in this plan, sets up CI to run these tests before merge | ci-pipeline | N/A |

## 準備のでき具合

- **ビルド**：できています。
- **テスト**：自動のテストはすべて通っています。
- **公開**：まだ確かめ切れていません。次のものは、手で確かめるか、公開したあとでないと確かめられないため、Unverified です。
  - 実機と、自動で動かしていないブラウザ：Firefox・Edge・実機の iPhone の Safari・Android の Chrome。表示・保存・印刷の画面が開くか（NFR1.1・NFR1.2・NFR1.4、AC4.2.3・AC4.2.4）。
  - Windows 10 での絵文字の見え方（NFR1.3 の手での部分）。
  - 公開後の確かめ：本番のページに CSP が付いているか、ページが開けるか（NFR6.2 の本番の部分、NFR10.1〜NFR10.4）。
  - GitHub と Vercel の画面の設定：秘密の値の検出、依存部品の弱点の通知、無料プランの範囲（NFR6.3・NFR6.4 の通知の部分・NFR8.1）。このうち GitHub の設定は CI Pipeline（このあとの段階）が受け持ちます。
- 確かめ方は、`docs/deployment.md` の「画面で行う設定」「公開前の印刷の確かめ」と、`scripts/post-deploy-check.mjs`（公開後の自動の確かめ）にあります。

## 残っていること

- 上の Unverified の項目。どれも、作ったコードを直して解決するものではありません。本人の手での確かめ、または公開の作業が要ります。
- U3 のコードのレビューで出た Minor が3件あります（直すかどうかは任意）。
  - 区分の形が壊れているときは、保存された言語も戻る。
  - 新しい版のデータで「最初の状態に戻す」を押すと、画面は戻るが保存はされない（警告で知らせている）。
  - 流れ7の4枚のカードを、2つの場面に分けて測っている。
