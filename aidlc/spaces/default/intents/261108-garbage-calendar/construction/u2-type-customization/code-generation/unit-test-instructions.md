# テストの動かし方（unit-test-instructions） — U2 種類のカスタマイズ（u2-type-customization）

参照：計画 `code-generation-plan.md`、進め方 team.md（Testing Posture）、U1 の `construction/u1-walking-skeleton/code-generation/unit-test-instructions.md`。

## テストの道具と設定

U1 と同じです。新しい道具は入れません。

| 種類 | 道具 | 設定ファイル |
|---|---|---|
| 単体・画面の部品のテスト | Vitest（環境は jsdom）、React Testing Library、`@testing-library/jest-dom`、`@testing-library/user-event` | `vitest.config.ts` |
| カバレッジ | `@vitest/coverage-v8`（対象は `src/domain/`・`src/storage/`・`src/i18n/`、行 80% を下限に設定） | `vitest.config.ts` |
| ESLint の決まりのテスト | Vitest から ESLint の API（`ESLint` クラス）を呼ぶ | `eslint.config.js` |
| 通しのテスト | Playwright（Chromium・WebKit）。`dist` を `scripts/serve-dist.mjs` で配る | `playwright.config.ts` |

準備（最初に1回）：

```bash
npm ci
npx playwright install chromium webkit
```

## この作業単位のテストの動かし方

どのコマンドも U2 で足す・変えるテストのファイルだけを名指しします。

0. 道具が動くことの確認（Step 2、最初の Red の前）：

```bash
npx vitest run src/domain/model/types.test.ts
```

1. 単体と画面の部品のテスト（U2 のファイル全部）：

```bash
npx vitest run src/domain/model/types.test.ts src/domain/model/icons.test.ts src/domain/model/emoji.test.ts src/domain/model/graphemes.test.ts src/domain/model/validateDraft.test.ts src/domain/model/parseGarbageTypes.test.ts src/storage/SettingsStorage.test.ts src/domain/WeeklyArrangement.test.ts src/domain/editorDraft.test.ts src/domain/GarbageCatalog.test.ts src/i18n/messages.test.ts src/ui/ModalFrame.test.tsx src/ui/ConfirmDialog.test.tsx src/ui/NameInput.test.tsx src/ui/IconPicker.test.tsx src/ui/ColorPicker.test.tsx src/ui/ScheduleInput.test.tsx src/ui/TypeEditor.test.tsx src/ui/WeekdayCalendar.test.tsx src/ui/TypeBadge.test.tsx src/ui/CalendarScreen.test.tsx src/lint/iconImportRules.test.ts
```

2. 1つの層だけを動かす（TDD の途中で使う）：

```bash
npx vitest run src/domain/model/types.test.ts src/domain/model/icons.test.ts src/domain/model/emoji.test.ts src/domain/model/graphemes.test.ts src/domain/model/validateDraft.test.ts
npx vitest run src/domain/model/parseGarbageTypes.test.ts src/storage/SettingsStorage.test.ts
npx vitest run src/domain/WeeklyArrangement.test.ts src/domain/editorDraft.test.ts src/domain/GarbageCatalog.test.ts src/i18n/messages.test.ts
npx vitest run src/ui/ModalFrame.test.tsx src/ui/ConfirmDialog.test.tsx src/ui/NameInput.test.tsx src/ui/IconPicker.test.tsx src/ui/ColorPicker.test.tsx src/ui/ScheduleInput.test.tsx src/ui/TypeEditor.test.tsx src/ui/WeekdayCalendar.test.tsx src/ui/TypeBadge.test.tsx src/ui/CalendarScreen.test.tsx
npx vitest run src/lint/iconImportRules.test.ts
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
npx playwright test e2e/u2-type-customization.spec.ts
```

## 期待するカバレッジ

- 決まりの層と保存の層（`src/domain/`・`src/storage/`・`src/i18n/`）で行カバレッジ 80% 以上（team.md・mvp の下限）。`vitest.config.ts` の `thresholds.lines: 80` のままで、下げません。
- この下限はプロジェクト全体のもので、最終的には Build and Test が組み上がったプロジェクトのテスト全部で確かめます。上の3のコマンドが下限の判定だけで失敗し、選んだテストがすべて通っているときは、そのことをこの作業単位の結果に書きます（テストの失敗ではありません）。
- 画面の部品（`src/ui/`）と `src/lint/` はテストを書きますが、数値の条件にはしません。

## テストの数の目安（Standard、U2 で足す分）

| 部品 | 件数の目安 |
|---|---|
| アイコンの記号の一覧・線画・絵文字の表 | 計 8〜10 |
| countGraphemes | 5〜7（Segmenter がない場合を含む） |
| validateDraft（足す分） | 6〜8 |
| parseGarbageTypes・SettingsStorage（足す分） | 8〜10（異常・境界） |
| WeeklyArrangement（足す分） | 6〜8（31通りは1件の表のテストで全部回す） |
| editorDraft | 6〜8 |
| GarbageCatalog（足す分） | 5〜6 |
| 文言の表（足す分） | 4〜5 |
| 画面の部品（新しく5つ、足すもの5つ） | 各 5〜8 |
| ESLint の決まり | 4 |
| 通しのテスト | 5本 × 2ブラウザ |

## 差し替えと偽物の使い方

- 保存領域：U1 と同じく `createMemoryStore()` と `createFailingStore({ read?, write? })` を使い、本物の localStorage には頼りません。
- `Intl.Segmenter` がない環境：`vi.stubGlobal('Intl', { ...Intl, Segmenter: undefined })` で置き換え、テストのあとで `vi.unstubAllGlobals()` で戻します。遅れて作ることは、モジュールを `vi.resetModules()` で読み直して確かめます。
- 日本語の変換：`compositionstart`・`compositionend` の出来事を `fireEvent` で起こします。
- 二度押し：保存の知らせを、解決を待たせる Promise にして2回押し、1回だけ呼ばれることを見ます。失敗させる版も作り、そのあと押せることを見ます。
- inert：jsdom では inert の働きはないため、`#root` に `inert` の属性が付く・外れることを見ます。本当に後ろを押せないことは通しのテストで確かめます。
- 記録：`console` を `vi.spyOn` で受け、名前・保存データの中身が出ないことを確かめます。

## テストのデータ

- 線画13個・絵文字30個・10色は、`src/domain/model/` の表をそのまま使います。ただし、絵文字の世代の確かめ（NFR1.3）だけは、テストの中に決めた30個の文字の一覧を書いて比べます（表が知らないうちに変わったことを見つけるため）。
- 31通りの週の印は、第1〜第5週の組み合わせをテストの中で作り、期待する印（例：「第1・3・5」）の表と比べます。
- 保存データの例は、U1 の `src/storage/__fixtures__/` に、絵文字の種類・第N週の種類・書き換えたデータ（`__proto__`・長い名前・知らない記号）を作る関数として足します。
- 利用者の入力に見立てた名前は、見分けやすい文字（例：`SECRET-NAME-123`）と、`<img src=x onerror=alert(1)>` を使います。
- 通しのテストは毎回、空の保存領域から始めます。20種類の上限の流れは、保存領域に20種類のデータを入れてから開きます。
