# テストの結果（GOM-4）

実行日：2027-01-02。ブランチ `feature/header-cleanup`（`origin/develop` の `19e3957` から。コミット前の作業ツリー）。すべて、この段階で改めて動かした結果です。

| 確かめたこと | コマンド | 結果 |
| --- | --- | --- |
| 整形 | `npm run format:check` | 終了コード 0（All matched files use Prettier code style） |
| 静的チェック | `npm run lint` | 終了コード 0 |
| 型チェック | `npm run typecheck` | 終了コード 0 |
| ビルド | `npm run build` | 終了コード 0 |
| 大きさ | `npm run size` | 88.61 KB（JS 85.45 KB、CSS 3.16 KB）／上限 200 KB |
| 今回の変更の部品のテスト | `npx vitest run src/i18n/messages.test.ts src/ui/TitleInput.test.tsx src/ui/PrintPanel.test.tsx src/ui/WeekdayCalendar.test.tsx src/ui/CalendarScreen.test.tsx src/ui/PrintSheet.test.tsx` | 190件成功 |
| 単体・部品のテスト（全部） | `npm run test:unit` | 41ファイル、544件成功 |
| カバレッジ | `npm run test:coverage` | 340件成功、行 99.24%（395/398）。しきい値 80% は変えていない |
| 通しのテスト（Chromium・WebKit） | `npm run test:e2e` | 61件成功、1件スキップ（もとからある WebKit の PDF の確かめ） |
| 依存部品の弱点 | `npm audit --omit=dev --audit-level=high` | 0件 |

## 失敗と直し

この段階での失敗はありません。Code Generation のときに、通しのテスト u4 の1件が探し方の重なりで失敗しました（同じ名前の領域と入力欄に当たった）。そのため、入力欄の役割で探すように直しています（`code-summary.md`）。

## 目で確かめたこと

- 幅 1280px・375px の画面の撮影（`test-results/u6-header-cleanup-*.png`、git の対象外）を見て、見出しが消え、印刷のカードの見出しが「タイトル（任意・30文字まで）」になり、つまりすぎや空きすぎがないことを確かめました。
- 実機のスマートフォンでの確認は、本人の判断で省きました（ゲスト用 Wi-Fi のため Mac に届かなかった。2027-01-02）。
