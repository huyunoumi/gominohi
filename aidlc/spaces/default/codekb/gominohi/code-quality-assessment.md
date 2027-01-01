# Code Quality Assessment

## テスト

| 種類 | 場所 | 数 | 道具 |
| --- | --- | --- | --- |
| 単体（決まり・保存・文言・記録） | `src/domain/**`、`src/storage/**`、`src/i18n/**`、`src/diagnostics/**` の `*.test.ts` | 19 ファイル | Vitest |
| 部品 | `src/ui/*.test.tsx`、`src/ui/browserLanguages.test.ts` | 21 ファイル（GOM-1 で `AddTypeButton.test.tsx` が増えた） | Vitest＋jsdom＋Testing Library |
| 静的チェックの決まり | `src/lint/iconImportRules.test.ts` | 1 ファイル | Vitest（ESLint を動かす） |
| 通し | `e2e/u1-walking-skeleton.spec.ts`、`u2-type-customization.spec.ts`、`u3-language-and-safety.spec.ts`、`u4-print-finish.spec.ts`、`u5-alignment.spec.ts`（GOM-2） | 5 ファイル（U1〜U4 で 23 件＋u5。u5 の件数は数えていない） | Playwright（Chromium・WebKit） |

- カバレッジ：`vitest.config.ts` で `src/domain/**`・`src/storage/**`・`src/i18n/**` の行 80% を下限にし、CI で確かめる。画面の部品は数値の条件の外（team.md の決まり）。
- テストの作り：保存領域の偽物（`src/storage/__fixtures__/stores.ts`）、保存データの見本（`savedSettings.ts`、秘密の目印の名前・タイトルで記録に漏れないかを確かめる）、画面を描く道具（`src/ui/__fixtures__/screen.tsx`）。
- 異常系もよく書かれている：壊れた JSON、形の違う区分、決まりに合わない内容、新しい版、保存領域が使えない、書き込みの失敗、上限（20種類・5種類・20文字・30文字）、HTML のような入力、CSP の違反と外部への通信が0件。
- **見出しと読み上げ名のテスト**（GOM-4 に関係）：領域は名前（「曜日カレンダー」「印刷」）、タイトルの欄はラベルの文字で取るテストが多い（`dependencies.md` の「GOM-4 で影響を受ける依存」）。見出しの階層（`CalendarScreen.test.tsx` 66〜79行）も確かめている。見出しを消すと、名前で取るテストの書き直しか、名前を残す作りが要る。
- **見た目の並びのテスト**（GOM-2 の前の記録。GOM-2 で `WeekdayCalendar.test.tsx` の CSS の確かめと `e2e/u5-alignment.spec.ts` の位置の測りが増えた）：
  - 部品のテスト（jsdom）は配置を計算しないので、列やバッジの位置は確かめていない。CSS の規則の有無を確かめる例は `TypeBadge.test.tsx`（`app.css?raw` を正規表現で読み、色の値を突き合わせる）だけ。
  - e2e で位置を測っているのは、`e2e/u1-walking-skeleton.spec.ts` の「流れ2」（`calendar-column-mon`・`calendar-column-tue` の `boundingBox()` の x・y を、幅 320〜1920px で比べる。横にはみ出さない、`.type-badge__name` が切れない）、`e2e/u3-language-and-safety.spec.ts`（ボタンが 44px 以上、幅 320px のお知らせ）、`e2e/u4-print-finish.spec.ts`（印刷が A4 横1ページ、幅 320px の欄とボタン）。列の中のゴミの上端や、列をまたいだ同じ順番のゴミの高さは、どのテストも測っていない。
  - 見た目の画像を比べるテスト（`toHaveScreenshot`）はない。
- この作業ではテストを動かしていません（スキャンだけ）。

## 静的チェックと整形

- ESLint（`eslint.config.js`）：typescript-eslint strict、React・Hooks の推奨。`src/` では通信の書き方・`dangerouslySetInnerHTML`・アイコンの `import *` を禁止。
- Prettier（`.prettierrc.json`、`.prettierignore`）。CSS も Prettier で整える。
- TypeScript strict と `noUncheckedIndexedAccess`。
- CSS の静的チェック（stylelint など）はない。
- 抑止のコメント（`eslint-disable`、`@ts-ignore`、`@ts-expect-error`）は0件。TODO・FIXME・HACK も0件（前回の記録。今回は対象の範囲で変わりなし）。

## CI/CD

- `.github/workflows/ci.yml`（ジョブ `checks`）：`npm ci` → 整形 → ESLint → 型 → 単体・部品 → カバレッジ → ビルド → 大きさ（gzip 200KB）→ `npm audit`（本番の部品、高以上）→ Playwright。失敗したら Playwright の報告を7日残す。権限は `contents: read`、`pull_request_target` は使わない、`persist-credentials: false`。
- `.github/workflows/post-deploy.yml`：`main` へのプッシュと手動で、本番のページの版の印・応答・タイトル・CSP を確かめ、失敗したら本人に課題を作る。
- `.github/pull_request_template.md`：保存の形と印刷の見た目を変えたかの確認欄。
- ブランチ保護・Vercel の設定は画面で行い、`docs/deployment.md` に記録。

## 品質の目安（3段階）

| 観点 | 評価 | 根拠 |
| --- | --- | --- |
| 名前の分かりやすさ | good | `canAdd`、`createAddDraft`、`findFocusTarget`、`calendar-column__items` など、役割が分かる |
| 関数の大きさ | fair | 決まりの層と曜日カレンダーの部品は短い（`WeekdayCalendar` 59行、`TypeBadge` 54行）。`CalendarScreen`（428行）と `startUp`、`TypeEditor`（約250行）は大きめ |
| 失敗の扱い | good | 決まりの層は `Result` で返し、保存の層は例外を受け止めて記号で記録する。黙って捨てる所はない |
| テストの有無 | good | 主な処理と画面の流れにテストがある。ただし見た目の並び（位置）は未確認（上） |
| 重なり | fair | `isRecord` が `CalendarScreen.tsx`・`parseGarbageTypes.ts`・`SettingsStorage.ts` に同じ形で3つ。`NameInput` と `TitleInput` の `clean` も似ている。画面と印刷でバッジの中身（`BadgeContent`）を共有しているのはよい所 |
| 使われていない所 | fair | `SavedToast` の `failed` の表示は今の画面からは使われない。`messages.ts` の `calendar.columnLabel`・`editor.weeksFixed`・`editor.preview`・`editor.nameCount` は `src/` のどこからも使われていない（前回の記録） |

## 技術的な負債

- GOM-2 で解消：以下の2つ（列の中の並び・列をまたいだ行）は subgrid と週の印の空きで直った（コミット `2ec7dbd`）。
- **曜日カレンダーの列の中の並びが定まっていない**（GOM-2 の前の記録）：`.calendar-column` は grid なのに行の大きさも `align-content` も決めておらず（`app.css` 245〜253行）、768px 以上で列が伸びたときの中身の位置が成り行きになっている。同じファイルの `.editor__body` では `align-content: start`（418行）を使っており、書き方がそろっていない。
- **列をまたいで同じ順番のゴミをそろえる仕組みがない**（GOM-2）：週の印はバッジの中の別の行で（`TypeBadge.tsx` 20行）、印の有無や名前の折り返しで高さが変わるので、列どうしで横の並びがずれる。
- **領域とテストが見える見出しの文に頼っている**（GOM-4）：`section` の名前は `h2` の `aria-labelledby`、テストの探し方も同じ文。見出しの文を変えると部品とテストが一緒に変わる。
- **依頼の「３０」（全角）と文言の「30」（半角）が違う**：`print.titleLabel`・`print.titleCount`・`error.TITLE_TOO_LONG` は半角。
- `CalendarScreen.tsx` に責任が集まっている（起動・保存・言語・お知らせ・編集の開閉・フォーカス）。
- `app.css` が1ファイルで1057行。
- `ErrorBoundary` の文は日本語だけ。
- `README.md` は2行の英語だけで、開発の始め方が書かれていない（手順は `docs/deployment.md` にある）。
- ESLint 10・TypeScript 7 への版上げを Dependabot で止めている。
- GOM-1 で解消：追加の可否とフォーカスの戻し先が曜日に結び付いていた件（`canAdd()` と `{ kind: 'add' }` に変わった）。

## 文書

- `docs/deployment.md`：画面での設定・公開の流れ・戻し方・互換と印刷の確かめ・手元での確かめ。くわしい。
- `docs/third-party-assets.md`：素材の出どころと使用許諾。
- ソースのコメント：日本語で、設計の記号（BR・NFR・FR・ADR、GOM-1 の FR）を引いて理由を書いている。`app.css` の区切りのコメントも日本語で、幅ごとの並び（BR6.1）や印刷（BR5.x）を引いている。
