# テストの結果（GOM-1：追加ボタンを1つにする）

- 動かした日：2027-01-01
- ブランチ：`feature/single-add-button`（コミット前の作業ツリー）
- 動かした場所：手元の macOS

## ビルド
- `npm run build`：終了コード 0。成功

## 単体テスト（`unit-test-instructions.md` の範囲を絞ったコマンド）
- コマンド：`npx vitest run src/domain/editorDraft.test.ts src/domain/GarbageCatalog.test.ts src/i18n/messages.test.ts src/ui/AddTypeButton.test.tsx src/ui/WeekdayCalendar.test.tsx src/ui/TypeEditor.test.tsx src/ui/CalendarScreen.test.tsx src/ui/ScheduleInput.test.tsx`
- 終了コード 0。8 ファイル、201 件成功、失敗 0、飛ばし 0
- 動いた場所：Node＋jsdom（DOM をまねる仕組み）

## 全体のチェック
| コマンド | 終了コード | 結果 |
| --- | --- | --- |
| `npm run format:check` | 0 | すべてのファイルが整形どおり |
| `npm run lint` | 0 | 指摘なし |
| `npm run typecheck` | 0 | 誤りなし |
| `npm run test:unit` | 0 | 41 ファイル、525 件成功、失敗 0 |
| `npm run test:coverage` | 0 | 18 ファイル、338 件成功。行 99.24%（395/398）、文 98.76%、分岐 94.84%、関数 100% |
| `npm run size` | 0 | JS 85.41 KB＋CSS 3.04 KB＝合計 88.44 KB（gzip）／上限 200 KB |
| `npm run test:e2e` | 0 | 43 件成功、1 件飛ばし、失敗 0（Chromium と WebKit の実ブラウザ。Playwright） |
| `npm audit --omit=dev --audit-level=high` | 0 | 弱点 0 件 |

- 通しのテストで飛ばした 1 件は、「PDF の確かめは Chromium だけ」という前からの設定によるものです。
- 行カバレッジは、プロジェクト全体に下限をかける `test:coverage` を、組み上がった状態で 1 回動かした結果です。

## 失敗の詳しいこと
- この段階で失敗したものはありません。
- 参考：Code Generation の Step 11 で、WebKit の流れ 1・流れ 4 が一度だけ 30 秒の時間切れで落ちました。動かし直すと通り、Step 12 とこの段階の全体の実行でもすべて通っています。テストも設定も変えていません。

## 要件ごとの確かめ（実ブラウザ）
`e2e/u2-type-customization.spec.ts`（Chromium・WebKit）で、次のことを確かめました。
- ボタンが 1 つだけ、曜日カレンダーと印刷の間にある（FR1.1・FR1.2・FR1.3）
- 追加の画面は曜日を選んでいない状態で開く（FR2.1）
- 種類が 20 あると押せず、「種類は20までです」と出る（FR3.1）
- 閉じたあと、ボタンにフォーカスが戻る（FR4.1）
- 印刷の見た目ではボタンが出ない（NFR1）

## Target Verification Matrix
`build-and-test-summary.md` の表が最終の結果です。
