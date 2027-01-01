# テストの結果（GOM-2）

実行日：2027-01-01。ブランチ `feature/top-align-cells`（コミット前の作業ツリー）。

## ビルド

| コマンド | 終了コード | 結果 |
| --- | --- | --- |
| `npm run build` | 0 | 成功 |
| `npm run size` | 0 | 合計 88.65 KB（gzip）／上限 200 KB。JS 85.48 KB、CSS 3.17 KB |

## 整形・静的チェック・型チェック

| コマンド | 終了コード |
| --- | --- |
| `npm run format:check` | 0 |
| `npm run lint` | 0 |
| `npm run typecheck` | 0 |

## テスト

| コマンド | どこで動いたか | 終了コード | 件数 |
| --- | --- | --- | --- |
| `npx vitest run src/ui/TypeBadge.test.tsx src/ui/WeekdayCalendar.test.tsx src/ui/PrintSheet.test.tsx`（この作業の範囲） | Node＋jsdom | 0 | 3ファイル、32件成功 |
| `npm run test:unit` | Node＋jsdom | 0 | 41ファイル、535件成功、失敗 0 |
| `npm run test:coverage` | Node＋jsdom | 0 | 338件成功。行カバレッジ 99.24%（395/398）、分岐 94.84%、関数 100% |
| `npm run test:e2e` | 実ブラウザ（Chromium・WebKit、Playwright） | 0 | 55件成功、1件スキップ、失敗 0 |

- スキップの1件は、もとからある `e2e/u1-walking-skeleton.spec.ts` の PDF 書き出しの確かめです。Chromium だけで動かすもので、WebKit では飛ばします。
- `e2e/u5-alignment.spec.ts`（新規）は、位置と高さを実ブラウザで測ります。測るのは、縦の上端、印のあり・なしの高さ、印が名前の下にあること、曜日をまたいだ2番目・3番目の行のそろい、印刷の表での同じ確かめです。

## 依存の部品の弱点

| コマンド | 結果 |
| --- | --- |
| `npm audit --omit=dev --audit-level=high` | found 0 vulnerabilities |

## 失敗の詳細

- ありません。
