# Code Quality Assessment

## テスト

| 種類 | 場所 | 数 | 道具 |
| --- | --- | --- | --- |
| 単体（決まり・保存・文言・記録） | `src/domain/**`、`src/storage/**`、`src/i18n/**`、`src/diagnostics/**` の `*.test.ts` | 19 ファイル | Vitest |
| 部品 | `src/ui/*.test.tsx`、`src/ui/browserLanguages.test.ts` | 20 ファイル | Vitest＋jsdom＋Testing Library |
| 静的チェックの決まり | `src/lint/iconImportRules.test.ts` | 1 ファイル | Vitest（ESLint を動かす） |
| 通し | `e2e/u1-walking-skeleton.spec.ts`、`u2-type-customization.spec.ts`、`u3-language-and-safety.spec.ts`、`u4-print-finish.spec.ts` | 4 ファイル（テスト 22 件） | Playwright（Chromium・WebKit） |

- カバレッジ：`vitest.config.ts` で `src/domain/**`・`src/storage/**`・`src/i18n/**` の行 80% を下限にし、CI で確かめる。画面の部品は数値の条件の外（team.md の決まり）。
- テストの作り：保存領域の偽物（`src/storage/__fixtures__/stores.ts`）、保存データの見本（`savedSettings.ts`、秘密の目印の名前・タイトルで記録に漏れないかを確かめる）、画面を描く道具（`src/ui/__fixtures__/screen.tsx`）。
- 異常系もよく書かれている：壊れた JSON、形の違う区分、決まりに合わない内容、新しい版、保存領域が使えない、書き込みの失敗、上限（20種類・5種類・20文字・30文字）、HTML のような入力、CSP の違反と外部への通信が0件。
- この作業ではテストを動かしていません（スキャンだけ）。

## 静的チェックと整形

- ESLint（`eslint.config.js`）：typescript-eslint strict、React・Hooks の推奨。`src/` では通信の書き方・`dangerouslySetInnerHTML`・アイコンの `import *` を禁止。
- Prettier（`.prettierrc.json`、`.prettierignore`）。
- TypeScript strict と `noUncheckedIndexedAccess`。
- 抑止のコメント（`eslint-disable`、`@ts-ignore`、`@ts-expect-error`）は0件。TODO・FIXME・HACK も0件。

## CI/CD

- `.github/workflows/ci.yml`（ジョブ `checks`）：`npm ci` → 整形 → ESLint → 型 → 単体・部品 → カバレッジ → ビルド → 大きさ（gzip 200KB）→ `npm audit`（本番の部品、高以上）→ Playwright。失敗したら Playwright の報告を7日残す。権限は `contents: read`、`pull_request_target` は使わない、`persist-credentials: false`。
- `.github/workflows/post-deploy.yml`：`main` へのプッシュと手動で、本番のページの版の印・応答・タイトル・CSP を確かめ、失敗したら本人に課題を作る。
- `.github/pull_request_template.md`：保存の形と印刷の見た目を変えたかの確認欄。
- ブランチ保護・Vercel の設定は画面で行い、`docs/deployment.md` に記録。

## 品質の目安（3段階）

| 観点 | 評価 | 根拠 |
| --- | --- | --- |
| 名前の分かりやすさ | good | `canAddTo`、`createAddDraft`、`findFocusTarget` など、動詞＋名詞で役割が分かる |
| 関数の大きさ | fair | 決まりの層は短い。`CalendarScreen`（430行）と `startUp`（約50行）、`TypeEditor`（250行）は大きめ |
| 失敗の扱い | good | 決まりの層は `Result` で返し、保存の層は例外を受け止めて記号で記録する。黙って捨てる所はない |
| テストの有無 | good | 主な処理と画面の流れにテストがある |
| 重なり | fair | `isRecord` が `CalendarScreen.tsx`・`parseGarbageTypes.ts`・`SettingsStorage.ts` に同じ形で3つ。`NameInput` と `TitleInput` の `clean` も似ている |
| 使われていない所 | fair | `SavedToast` の `failed` の表示は今の画面からは使われない（U3 で警告のカードに替えたため）。`messages.ts` の `calendar.columnLabel`・`editor.weeksFixed`・`editor.preview`・`editor.nameCount` は `src/` のどこからも使われていない（`editor.nameCount` は `messages.test.ts` の鍵の一覧にだけある） |

## 技術的な負債

- `CalendarScreen.tsx` に責任が集まっている（起動・保存・言語・お知らせ・編集の開閉・フォーカス）。
- `app.css` が1ファイルで1005行。
- 追加の可否とフォーカスの戻し先が曜日に結び付いている（GOM-1 で外すことになる）。
- `ErrorBoundary` の文は日本語だけ。
- `README.md` は2行の英語だけで、開発の始め方が書かれていない（手順は `docs/deployment.md` にある）。
- ESLint 10・TypeScript 7 への版上げを Dependabot で止めている。

## 文書

- `docs/deployment.md`：画面での設定・公開の流れ・戻し方・互換と印刷の確かめ・手元での確かめ。くわしい。
- `docs/third-party-assets.md`：素材の出どころと使用許諾。
- ソースのコメント：日本語で、設計の記号（BR・NFR・FR・ADR）を引いて理由を書いている。
