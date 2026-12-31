# ビルドとテストのまとめ（GOM-1：追加ボタンを1つにする）

## 全体の状態
- ビルド：成功（`npm run build` 終了コード 0）
- 前もって必要なもの：`build-instructions.md` を見てください。

## 作ったテストの種類
- Test Strategy は Minimal です。そのため、つなぎ・性能・安全のテストの手順書は新しく作っていません。
- 単体テスト・画面部品のテスト（Vitest＋React Testing Library、jsdom）：Code Generation で作ったものと書き直したもの
- 実ブラウザの通しのテスト（Playwright、Chromium・WebKit）：`e2e/u2-type-customization.spec.ts` を書き直したもの

## カバレッジの目安
- 処理（`src/domain`・`src/storage` など）の行カバレッジ：80% 以上。結果は 99.24% でした。
- 画面の部品は、数値の条件にはしていません（テストは書いています）。

## Target Verification Matrix
| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| TP-COV-80 | `team.md` Testing Posture／`vitest.config.ts` | 処理の行カバレッジ ≥ 80% | 99.24%（395/398） | `npm run test:coverage` 終了コード 0（`test-results.md`） | build-and-test | Met |
| TP-SUITE-GREEN | `org.md` Testing Posture（express）／Testing Contract | 既存のテストもすべて通る | 525/525 成功 | `npm run test:unit` 終了コード 0 | build-and-test | Met |
| TP-REQ-TESTS | Testing Contract（Minimal） | 要件ごとに確かめるテストが 1 つ以上ある | FR1.1〜FR4.2・NFR1〜NFR4 の 13 件すべてにある | `cross-unit-traceability.md` | build-and-test | Met |
| TP-E2E | `team.md` Testing Posture（Q6） | 主な流れの通しのテストが実ブラウザで通る | 43 件成功・1 件飛ばし（前からの設定） | `npm run test:e2e` 終了コード 0（Chromium・WebKit の実ブラウザ） | build-and-test | Met |
| TP-STATIC | `team.md` Code Style（Q11） | 整形・静的チェック・型チェックが通る | 3 つとも指摘なし | `format:check`・`lint`・`typecheck` 終了コード 0 | build-and-test | Met |
| TP-SIZE-200 | `scripts/check-bundle-size.mjs` | gzip 後 ≤ 200 KB | 88.44 KB | `npm run size` 終了コード 0 | build-and-test | Met |
| NFR1 | `requirements.md` | 印刷にボタンが出ない | 印刷の見た目でボタンが隠れている | `e2e/u2-type-customization.spec.ts`（実ブラウザ） | build-and-test | Met |
| NFR3 | `requirements.md` | 保存の形を変えない | `schemaVersion` 1 のまま。保存のテストはすべて通る | `src/storage/SettingsStorage.test.ts` | build-and-test | Met |
| TP-CI-BEFORE-MERGE | `team.md` Testing Posture（CI before merge） | 取り込みの前に CI で動かす | — | — | — | N/A（the plan runs no CI Pipeline。CI（`checks`）はもうリポジトリにあり、プルリクエストで動きます） |

## 準備のできぐあい
- ビルドの準備：できています
- テストの準備：できています（すべて通りました）
- 公開の準備：できています。コミット・プッシュとプルリクエストは、頼まれたときに行います。

## 残っていること・限り
- WebKit の通しのテストは、並列の数が多いとまれに時間切れになることがあります。この段階ではすべて通りました。
- 保存の形は変えていないので、Vercel で前の版に戻しても保存データはそのまま読めます。
