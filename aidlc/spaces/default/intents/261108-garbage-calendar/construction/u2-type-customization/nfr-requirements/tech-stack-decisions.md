# 技術の選定（tech-stack-decisions） — U2 種類のカスタマイズ（u2-type-customization）

参照：
- U1 の選定 `construction/u1-walking-skeleton/nfr-requirements/tech-stack-decisions.md`（U2〜U4 もそのまま使う）
- 作ったもの `package.json`（React 19、Vite、Vitest、React Testing Library、Playwright、ESLint、Prettier、@tabler/icons-react）
- 進め方 `team.md`（Testing Posture・Code Style・Deployment）、決まり `project.md`
- U2 の設計 `construction/u2-type-customization/functional-design/`

U2 は、U1 で選んで作った道具をそのまま使います。新しい依存部品は足しません。どれも無料です（NFR8）。

## U2 で使い方を決めるもの

| 分野 | 選んだもの | 理由 | 比べたもの |
|---|---|---|---|
| 線画のアイコン | U1 で入れた @tabler/icons-react（MIT）から、使う13個だけを読み込む（IconTrash・IconFlame・IconBottle・IconRecycle・IconGlass・IconTrashX・IconNews・IconBox・IconBattery・IconBulb・IconShirt・IconLeaf・IconAlertTriangle） | U1 で許諾と出どころの記録を済ませてある。使うものだけを読み込めば、ページが大きくならない（NFR3.5） | 線画の SVG を手で写す（更新に弱い）、ほかのアイコン集を足す（許諾の確認が増える） |
| 絵文字 | 端末の文字（Unicode の絵文字）を、記号から文字への表で出す。部品は足さない | 外部の読み込みがなく、ページも大きくならない（NFR5.6） | 絵文字の画像集（Twemoji など。ページが大きくなり、許諾の記録も増える） |
| 名前の文字数の数え方 | ブラウザに入っている Intl.Segmenter（書記素で数える）。数える前に UTF-16 の長さ200を上限として粗く弾く | 組み合わせの絵文字も1文字と数えられ、部品を足さずに済む（BR1.1）。NFR1.1 の各ブラウザの最新版にある。粗い上限で、書き換えた長い名前でも遅くならない（NFR7.4） | 文字列の長さ（UTF-16 の数で、絵文字を2文字以上と数える）、書記素を数える部品を足す |
| 小窓（編集画面・確認の小窓） | 自前の部品（React）。Tab の閉じ込めと、後ろの画面の inert は自前で作る | 部品を足さずに済み、ページの大きさと CSP の条件を守れる | HTML の dialog 要素（Safari 系の古い版との違いに注意が要る）、小窓の部品を足す |
| 二度押しの防止 | React の useRef で同期して読み書きできる印を持つ | 画面の再描画を待たずに2回目を捨てられる（NFR7.5） | ボタンを押せない状態にするだけ（同じ瞬間の2回を防げない） |
| テスト | U1 と同じ（Vitest・React Testing Library・Playwright の Chromium と WebKit） | team.md の TDD と行カバレッジ80%（NFR9） | — |

## 条件との対応

| ID | 条件 | 合格の基準 | 確かめ方 |
|---|---|---|---|
| NFR8.2 | 費用 | U2 で有料の部品・サービスを足さない。新しい依存部品も足さない | package.json の依存部品が U1 から増えていないことを、code-generation のまとめで確かめる |
| NFR9.4 | カバレッジ | U2 で足す処理（アイコン・絵文字の一覧と確かめ、週の印31通り、名前の数え方、変更ありの判定）を含めて、決まりの部品の行カバレッジ 80% 以上 | U1 と同じ、CI のカバレッジの確かめ |
| NFR9.5 | 通しのテスト | 「[＋] で追加 → 名前・アイコン・色・第N週を選んで保存 → 開き直す → 一覧表に出る → 削除」の通しのテストが、Chrome 系と Safari 系で CI で通る | U2 用の通しのテストのファイルを作り、package.json の `test:e2e` の対象に加える。Playwright を CI で動かす |
| NFR9.6 | テストの進め方 | 先に失敗するテストを書いてから作る（TDD、team.md） | code-generation の手順で守る |
| NFR10.2 | 公開後の確認 | U1 の公開後の確認をそのまま使う。U2 で CSP（vercel.json）を変えない（NFR6.2 の値のまま） | U1 の通しのテストと公開後の確認が CSP の値を確かめているので、U2 の変更後もそれが通ること |

## Assumptions & Open Questions

- [assumption] Intl.Segmenter は NFR1.1 の各ブラウザの最新版にある。ない環境では、入力中は文字列の長さ（UTF-16）で20を上限にし、読み込みでは長さで弾かない（UTF-16 の長さ200の粗い上限だけを使う）。これで、書記素で20文字の名前が、Segmenter のない環境で初期値に戻ることはない。ない環境であることは記録に出す
- [assumption] 通しのテストの対象のファイル名は、U1 の `e2e/u1-walking-skeleton.spec.ts` に加えて U2 用のファイルを作り、`test:e2e` の対象に足す（code-generation で決める）。
