# テストの動かし方（unit-test-instructions） — U1 最小版（u1-walking-skeleton）

参照：計画 `code-generation-plan.md`、進め方 team.md（Testing Posture）。

## テストの道具と設定

| 種類 | 道具 | 設定ファイル |
|---|---|---|
| 単体・画面の部品のテスト | Vitest（環境は jsdom）、React Testing Library、`@testing-library/jest-dom`、`@testing-library/user-event` | `vitest.config.ts` |
| カバレッジ | `@vitest/coverage-v8`（対象は `src/domain/`・`src/storage/`・`src/i18n/`、行 80% を下限に設定） | `vitest.config.ts` |
| 通しのテスト | Playwright（Chromium・WebKit）。ビルドした `dist` を `scripts/serve-dist.mjs` で `vercel.json` と同じ headers を付けて配る | `playwright.config.ts` |

準備（最初に1回）：

```bash
npm ci
npx playwright install chromium webkit
```

## この作業単位のテストの動かし方

U1 のテストのファイルは、下の決まったフォルダとファイルだけです。どのコマンドも U1 のファイルだけを動かします。

1. 単体と画面の部品のテスト（最初の TDD の Red の前から動く。Step 2 で確かめる）：

```bash
npx vitest run src/domain src/storage src/i18n src/ui src/diagnostics
```

2. 1つの層だけを動かす（TDD の途中で使う）：

```bash
npx vitest run src/domain/model
npx vitest run src/storage
npx vitest run src/domain/GarbageCatalog.test.ts src/domain/WeeklyArrangement.test.ts src/i18n
npx vitest run src/ui
```

3. カバレッジ（下限の判定を含む。ほかの手順と分けて、これだけで動かす）：

```bash
npx vitest run --coverage src/domain src/storage src/i18n
```

4. 通しのテスト（先にビルドする。ビルドとテストは別のコマンド）：

```bash
npm run build
```

```bash
npx playwright test e2e/u1-walking-skeleton.spec.ts
```

## 期待するカバレッジ

- 決まりの層と保存の層（`src/domain/`・`src/storage/`・`src/i18n/`）で行カバレッジ 80% 以上（team.md・mvp の下限）。`vitest.config.ts` の `thresholds.lines: 80` で設定し、この値は下げません。
- この下限はプロジェクト全体のもので、最終的には Build and Test が、組み上がったプロジェクトのテスト全部で確かめます。上の3のコマンドが下限の判定だけで失敗し、選んだテストがすべて通っているときは、そのことをこの作業単位の結果に書きます（テストの失敗ではありません）。
- 画面の部品（`src/ui/`）はテストを書きますが、数値の条件にはしません。

## テストの数の目安（Standard）

| 部品 | 件数の目安 |
|---|---|
| データの形と確かめ（types・colors・defaults・parseGarbageTypes・validateDraft） | 計 12〜16 |
| SettingsStorage | 10〜14（正常・異常・境界） |
| GarbageCatalog | 6〜8 |
| WeeklyArrangement | 6〜8（毎週・第1〜第5週の境界を含む） |
| Localization と文言の表 | 5〜7 |
| 画面の部品（7つ） | 各 5〜8 |
| 通しのテスト | 3本 × 2ブラウザ |

## 差し替えと偽物の使い方

- 保存領域：`SettingsStorage` は、`getItem`・`setItem` だけの小さな窓口を受け取ります。テストでは、記憶だけの偽物（`createMemoryStore()`）と、読みや書きで例外を出す偽物（`createFailingStore({ read?, write? })`）を使います。本物の localStorage には頼りません。
- 時刻：「保存しました」の2秒は、Vitest の偽の時計（`vi.useFakeTimers()`）で進めます。
- 印刷：`window.print` は `vi.spyOn(window, 'print')` で置き換え、呼ばれたかだけを見ます。
- 記録：`console` は `vi.spyOn(console, 'error')`・`'warn'`・`'info'` で受け、名前・タイトル・保存データの中身・例外の文が出ていないことを確かめます。
- 通信：単体のテストに通信はありません。通しのテストでは Playwright の `page.on('request')` で、自分のアドレス以外への通信が0件であることを確かめます。

## テストのデータ

- 初期の5種類は `src/domain/model/defaults.ts` をそのまま使います。テストの中で同じ値を書き写しません（変わったときに両方を直す手間と、食い違いを避ける）。
- 保存データの例（正しいもの・壊れたもの・古い版・新しい版・知らない項目つき）は、`src/storage/__fixtures__/` に小さな関数として置き、テストごとに新しく作ります。
- 利用者の入力に見立てた名前やタイトルには、記録に出ていないかを確かめるため、見分けやすい文字（例：`SECRET-NAME-123`）を使います。
- 通しのテストは毎回、空の保存領域から始めます（Playwright の新しいブラウザの文脈）。
