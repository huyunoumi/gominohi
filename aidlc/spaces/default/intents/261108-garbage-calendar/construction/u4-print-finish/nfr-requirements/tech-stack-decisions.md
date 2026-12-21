# 技術の選定（tech-stack-decisions） — U4 印刷の仕上げ（u4-print-finish）

参照：
- U1 の選定 `construction/u1-walking-skeleton/nfr-requirements/tech-stack-decisions.md`、U2 の選定 `construction/u2-type-customization/nfr-requirements/tech-stack-decisions.md`
- 作ったもの `package.json`（React 19、Vite、Vitest、React Testing Library、Playwright、ESLint、Prettier、@tabler/icons-react）
- 進め方 `team.md`、決まり `project.md`
- U4 の設計 `construction/u4-print-finish/functional-design/`

U4 では、U1・U2 で選んで作った道具をそのまま使います。新しい依存部品は足しません。どれも無料です（NFR8）。

## U4 で使い方を決めるもの

| 分野 | 選んだもの | 理由 | 比べたもの |
|---|---|---|---|
| 印刷 | ブラウザの `window.print` と CSS の `@media print`・`@page`（U1 のまま） | 部品を足さずに済み、PDF もブラウザの機能で作れる（FR6.1） | PDF を作る部品（ページが大きくなり、日本語の文字の形を持つ必要がある） |
| 印刷の前の描き直し | React の `flushSync` で、見出しを同期に描き直してから `window.print` を呼ぶ | 押した操作の中で終わるので、iOS Safari でも印刷画面が開く。古い見出しが紙に出ない（BR2.5） | 描き直しを待ってから印刷する（待つ間に、押した操作との結び付きが切れる） |
| 自動の保存の時計 | `setTimeout`（0.5秒）を部品の中で1つだけ持ち、きっかけのたびに止めてからかけ直す | 部品を足さずに済む。偽の時計（Vitest）でテストできる | 時計の部品（debounce の部品）を足す |
| タイトルの文字数の数え方 | U2 の `countGraphemes`・`truncateGraphemes`（Intl.Segmenter） | 名前と同じ数え方にそろう（BR1.1） | 文字列の長さ（絵文字を2文字以上と数える） |
| 入力と保存値の同期 | PrintSheetModel の `revision()`（変更の番号） | タイトルの持ち場所を1つにでき、U3 に義務を増やさない（BR1.6） | React の状態と二重に持つ |
| テスト | U1 と同じ（Vitest・React Testing Library・Playwright の Chromium と WebKit）。1枚に収まることは Chromium の `page.pdf`、WebKit は一覧表の高さで確かめる | team.md の TDD と行カバレッジ80%（NFR9） | — |

## 条件との対応

| ID | 条件 | 合格の基準 | 確かめ方 |
|---|---|---|---|
| NFR8.3 | 費用 | U4 で有料の部品・サービスを足さない。新しい依存部品も足さない | package.json の依存部品が U2 から増えていないことを、code-generation のまとめで確かめる |
| NFR9.7 | カバレッジ | U4 で足す処理（タイトルの整えと確かめ、読み込み、clearTitle、revision）を、画面の部品から分けて `src/domain/` の純粋な処理（例：`src/domain/printTitle.ts`）に置き、決まりの部品の行カバレッジ 80% 以上にする。`src/ui/PrintSheet.tsx` の `createPrintSheet` は、その処理を呼ぶだけにする | 処理のファイルが `vitest.config.ts` のカバレッジの対象（`src/domain/**`）と `test:coverage` の対象に含まれることを、code-generation のまとめで確かめる。U1 と同じ、CI のカバレッジの確かめ |
| NFR9.8 | 通しのテスト | 「タイトルを入れる → 開き直す → 印刷の見た目で見出しに出る → A4 横1枚・7列・画面の部品なし」の通しのテストが、Chrome 系と Safari 系で CI で通る | U4 用の通しのテストのファイルを作り、package.json の `test:e2e` の対象に加える |
| NFR9.9 | テストの進め方 | 先に失敗するテストを書いてから作る（TDD、team.md） | code-generation の手順で守る |
| NFR10.3 | 公開後の確認 | U1 の公開後の確認をそのまま使う。U4 で CSP（vercel.json）を変えない | U1 の通しのテストと公開後の確認が通ること |

## Assumptions & Open Questions

- [assumption] `flushSync` は React 19 の react-dom にあり、新しい依存部品にはならない。
