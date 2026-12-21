# コード生成のまとめ：u1-walking-skeleton（端から端まで動く最小版）

承認済みの `code-generation-plan.md` の Step 1〜17 を順に行いました。アプリのコードはワークスペースの直下に置き、この記録のフォルダには置いていません。git の操作（コミット・プッシュ・ブランチ）は一切していません。

## 作ったもの

ゴミの日カレンダーの最小版です。初期値の5種類（燃えるゴミ・燃えないゴミ・プラスチック・資源ゴミ・古紙）を月〜日の曜日カレンダーに並べ、ゴミを押すと編集画面で曜日を選び直せます。保存はブラウザの localStorage（`gominohi-calendar:settings`、`schemaVersion` 1）だけで、開き直しても残ります。印刷ボタンでブラウザの印刷機能を開き、A4 横・7列の一覧表を1枚に出します。サーバー・データベース・ログイン・外部への通信・計測はありません。

## 作ったファイル・変えたファイル

全体の一覧は `source-manifest.json` にあります（78件）。

| 区分 | ファイル |
|---|---|
| 設定 | `package.json`・`package-lock.json`・`.nvmrc`・`tsconfig.json`・`tsconfig.app.json`・`tsconfig.node.json`・`vite.config.ts`・`vitest.config.ts`・`playwright.config.ts`・`eslint.config.js`・`.prettierrc.json`・`.prettierignore`・`vercel.json`・`index.html` |
| 変えたもとのファイル | `.gitignore`（AI-DLC の区画の後ろに、`node_modules/`・`dist/`・`coverage/`・`playwright-report/`・`test-results/`・`.vercel/` を足しただけ） |
| データの形（Step 3〜5） | `src/domain/model/types.ts`・`colors.ts`・`defaults.ts`・`validateDraft.ts`・`parseGarbageTypes.ts`・`icons.ts` |
| 保存の層（Step 6〜8） | `src/storage/SettingsStorage.ts`・`browserStore.ts`、`src/diagnostics/log.ts` |
| 決まりの層（Step 9〜11） | `src/domain/GarbageCatalog.ts`・`WeeklyArrangement.ts`、`src/i18n/messages.ts`・`Localization.ts` |
| 画面（Step 12〜14） | `src/main.tsx`・`App.tsx`・`ui/CalendarScreen.tsx`・`WeekdayCalendar.tsx`・`TypeBadge.tsx`・`TypeDot.tsx`・`TypeEditor.tsx`・`ScheduleInput.tsx`・`SavedToast.tsx`・`PrintPanel.tsx`・`PrintSheet.tsx`・`ErrorBoundary.tsx`・`globalErrors.ts`、`src/styles/app.css` |
| テスト | `src/**/*.test.ts(x)` 21ファイル、`__fixtures__` 4ファイル、`src/test-setup.ts`、`e2e/u1-walking-skeleton.spec.ts` |
| 道具 | `scripts/serve-dist.mjs`（dist を vercel.json と同じ headers で配る）・`check-bundle-size.mjs`・`post-deploy-check.mjs` |
| CI など | `.github/workflows/ci.yml`・`post-deploy.yml`、`.github/dependabot.yml` |
| 文書 | `docs/deployment.md`・`docs/third-party-assets.md` |

## 主な決めごと

- **窓口は C1 のとおり**：`GarbageCatalog`・`WeeklyArrangement`・`SettingsStorage`・`Localization`・`PrintSheet`。結果は `{ ok: true, value } | { ok: false, code, codes?, params?, detail? }`。理由の記号は20個、確かめの順は `TYPE_LIMIT → NAME_EMPTY → NAME_TOO_LONG → ICON_UNKNOWN → COLOR_UNKNOWN → WEEKDAY_NONE → RULE_MIXED → WEEK_NONE → WEEK_OUT_OF_RANGE → WEEKDAY_FULL`。
- **保存（C2）**：開いただけでは書かない（BR2.2）。確定のたびに全区分の写しを1回で書く。知らない区分・知らない項目（`garbageTypes` の `rule` の中の知らない項目を含む）は覚えておいて書き戻す。読めない（JSON でない・形が違う・版が整数でないか1未満）は初期値で開き、記録に記号だけを出す。新しい版は読み取り専用で、書かずに `NEWER_VERSION_READ_ONLY` を返す。保存領域が使えなくても画面は開く。
- **文言（C3）**：すべての文言に日本語と英語があり、理由の記号ごとに `error.<CODE>` がある（テストで確かめる）。U1 の表示は日本語だけ。
- **記録**：`console.warn('[gominohi]', …)` に決まった項目（event・code・section・detail・errorName）だけを出し、記号の形でない値は捨てる。例外の文や保存データの中身、名前・タイトルは出さない（目印の文字を入れてテストで確かめる）。
- **不具合の受け止め**：React のエラー境界、`error`・`unhandledrejection` の受け止め。白い画面にせず「表示に問題が起きました…」を出す。
- **知らせ**：「保存しました」は status で2秒、「保存できませんでした。このブラウザでは設定が残りません」は alert で、× か次に書けるまで残る。
- **CSP**：`vercel.json` で全ページに固定の値を付け、`X-Content-Type-Options: nosniff`・`Referrer-Policy: no-referrer` も付ける。index.html の中に書いたスクリプト・スタイルはない。
- **通信の禁止**：ESLint で `src/` の `fetch`・`XMLHttpRequest`・`navigator.sendBeacon`・`WebSocket`・`EventSource`・`window.open`・`new Image()`・外部や変数の `import()`・`dangerouslySetInnerHTML` を禁止（標準入力で書いた例がすべて検出されることを確かめた）。
- **版の印**：`<meta name="app-version">` に Vercel のコミット（`VERCEL_GIT_COMMIT_SHA`）を入れる。手元では `local`。
- **CI**：準備 → 整形 → 静的チェック → 型チェック → 単体・部品のテスト → カバレッジ → ビルド → 大きさ → `npm audit --omit=dev --audit-level=high` → 通しのテスト。`permissions: contents: read`、`pull_request` と `main` へのプッシュだけ（`pull_request_target` は使わない）、秘密の値は使わない。
- **公開後の確認**：`deployment_status`（Production・success）と `workflow_dispatch`（`expected_sha`）で動く。比べる版を取り出し、版の印が合うまで30秒ごとに最大10回開き直し、応答・タイトル・CSP（その版の vercel.json の値）を確かめる。失敗したら本人に割り当てた課題を作る。
- **Dependabot**：npm と GitHub Actions を月に1回、それぞれ1つのプルリクエストにまとめる。

## テストの結果（すべて手元で実行。レビュー1回目の指摘を直したあとの値）

| 確かめ | コマンド | 終了コード | 結果 |
|---|---|---|---|
| 整形 | `npm run format:check` | 0 | All matched files use Prettier code style! |
| 静的チェック | `npm run lint` | 0 | 指摘 0 件 |
| 型チェック | `npm run typecheck` | 0 | 誤りなし |
| 単体・画面の部品 | `npm run test:unit` | 0 | 21 ファイル・216 件すべて成功。捕まらない不具合（Unhandled Errors）の報告なし |
| カバレッジ | `npm run test:coverage` | 0 | 12 ファイル・164 件成功。行 99.07%（323/326）、文 98.5%、分岐 93.8%、関数 100%。下限 80% を満たす |
| ビルド | `npm run build` | 0 | JS 249.27 kB（gzip 78.40 kB）、CSS 6.24 kB（gzip 1.88 kB）、HTML 0.58 kB、`third-party-licenses.txt` 4.58 kB |
| ページの大きさ | `npm run size` | 0 | 合計 79.24 KB（gzip、最高圧縮）/ 上限 200 KB |
| 弱点の検査 | `npm audit --omit=dev --audit-level=high` | 0 | found 0 vulnerabilities |
| 通しのテスト | `npm run test:e2e` | 0 | 9 件成功・1 件 skip（上限のデータの PDF の確かめは PDF を書き出せる Chromium だけで行い、WebKit では skip） |

**前の報告の誤り**：1回目の報告では `npm run test:unit` を「215 件すべて成功」と書きましたが、終了コードは 1 でした。`src/ui/ErrorBoundary.test.tsx` が、受け口を外したあとに本物の `window` へ `error` を投げていたため、Vitest がそれを捕まらない不具合（`SyntaxError: x`）として報告していたのが原因です。件数だけを見て、終了コードを確かめていませんでした。いまはテストの相手を、ただの `EventTarget` に変えています。受け口を外したあとは `error` と `unhandledrejection` のどちらも記録に出ないことを確かめ、本物の不具合は外に漏れません。上の表は、すべて終了コードで確かめた値です。

## レビュー1回目の指摘への対応

| 指摘 | 対応 |
|---|---|
| 重大：`npm run test:unit` が終了コード 1 | 上のとおり直した。`test:unit`・`test:coverage` ともに終了コード 0 |
| 1. MIT の表示がビルドの出力に入っていない | 直した。ビルドのたびに、ページに実際に入った部品（`@tabler/icons-react`・`react`・`react-dom`・`scheduler`、すべて MIT）の LICENSE の全文を `dist/third-party-licenses.txt` に書き出す。各 JS の先頭には、縮める処理のあとに部品ごとの著作権表示を注記として付ける（`vite.config.ts` の `thirdPartyLicenses` と `output.postBanner`）。注記を含めた中身でファイル名のハッシュが決まることも確かめた。通しのテストを1件足して、両方が配られることを確かめる。`docs/third-party-assets.md` も実際のとおりに直した |
| 2. `ci.yml` が `main` へのプッシュでも動く | 計画との違いとして下の 18 に書いた |
| 3. 短いコミットの値で公開後の確認が必ず失敗する | 直した。`EXPECTED_SHA` は16進数7〜40文字（大文字も可）か `local` だけを受け付け、それ以外は分かりやすい文で失敗する。版の印とは先頭の一致で比べる。手元で確かめた結果（版の印を40文字の値にしてビルドし、手元の配信に向けて動かした）：40文字 → 成功、7文字 → 成功、12文字の大文字 → 成功、違う値 → 失敗（終了コード 1）、6文字 → 形の誤りで失敗、`local` → 失敗 |
| 4. 保存の層が `rule` の中の知らない項目を落とす | 直した（手間が小さく、C2 の「知らない項目は残す」に合うため）。`garbageTypes` の各項目の `rule` についても、知らない項目を id で対応を取って書き戻す。知っている項目（`weekdays`・`frequency`・`weeks`）は新しい値のまま。先に失敗するテストを書いて確かめた（下の Red-5） |

通しのテストで確かめていること：初期の並び、曜日の選び直しと保存（保存から1秒以内に変わる）、開き直しても残る、印刷ボタンで印刷機能を呼ぶ、印刷の見た目で操作の部品が消え7列・文字 10pt 以上、Chromium の PDF で A4 横1枚（上限の35件・20文字・第N週でも）、幅 320・375・767・768・1280・1920px で横にはみ出さず名前が切れない、自分のアドレス以外への通信 0 件・CSP の違反 0 件・応答の CSP が vercel.json と同じ・版の印がある。

明るさの差：用意した10色の上の白い文字と、白・灰色の背景の上の文字の色は、すべて 4.5:1 以上（`src/domain/model/colors.test.ts`）。

公開後の確認の手順（`scripts/post-deploy-check.mjs`）は、手元の配信に向けて成功と失敗（終了コード 1）の両方を確かめました。短いコミットの値の場合も確かめています（上の「レビュー1回目の指摘への対応」の3）。

通しのテストでは、ほかに、部品の使用許諾の全文（`/third-party-licenses.txt`）と JS の先頭の著作権表示が配られることも確かめています。

## 失敗するテストの記録（TDD の Red）

各層で、先にテストを書き、層ごとのコマンドで失敗することを確かめてから実装しました。

**Red-1：データの形（Step 3）** `npx vitest run src/domain/model`

```
 FAIL  src/domain/model/colors.test.ts
Error: Failed to resolve import "./colors" from "src/domain/model/colors.test.ts". Does the file exist?
 FAIL  src/domain/model/defaults.test.ts
Error: Failed to resolve import "./defaults" from "src/domain/model/defaults.test.ts". Does the file exist?
 FAIL  src/domain/model/parseGarbageTypes.test.ts
Error: Failed to resolve import "./parseGarbageTypes" from "src/domain/model/parseGarbageTypes.test.ts". Does the file exist?
 FAIL  src/domain/model/types.test.ts
Error: Failed to resolve import "./types" from "src/domain/model/types.test.ts". Does the file exist?
 FAIL  src/domain/model/validateDraft.test.ts
Error: Failed to resolve import "./defaults" from "src/domain/model/validateDraft.test.ts". Does the file exist?
 Test Files  5 failed (5)
      Tests  no tests
```

Green：5 ファイル・66 件成功（整理のあとも 66 件成功）。

**Red-2：保存の層（Step 6）** `npx vitest run src/storage` と `npx vitest run src/diagnostics`

```
 FAIL  src/storage/SettingsStorage.test.ts
Error: Failed to resolve import "./SettingsStorage" from "src/storage/SettingsStorage.test.ts". Does the file exist?
 Test Files  1 failed (1)

 FAIL  src/diagnostics/log.test.ts
Error: Failed to resolve import "./log" from "src/diagnostics/log.test.ts". Does the file exist?
 Test Files  1 failed (1)
```

Green：2 ファイル・30 件成功。

**Red-3：決まりの層（Step 9）** `npx vitest run src/domain/GarbageCatalog.test.ts src/domain/WeeklyArrangement.test.ts src/i18n`

```
 FAIL  src/domain/GarbageCatalog.test.ts
Error: Failed to resolve import "./GarbageCatalog" from "src/domain/GarbageCatalog.test.ts". Does the file exist?
 FAIL  src/domain/WeeklyArrangement.test.ts
Error: Failed to resolve import "./WeeklyArrangement" from "src/domain/WeeklyArrangement.test.ts". Does the file exist?
 FAIL  src/i18n/Localization.test.ts
Error: Failed to resolve import "./Localization" from "src/i18n/Localization.test.ts". Does the file exist?
 FAIL  src/i18n/messages.test.ts
Error: Failed to resolve import "./messages" from "src/i18n/messages.test.ts". Does the file exist?
 Test Files  4 failed (4)
```

Green：4 ファイル・65 件成功。

**Red-4：画面（Step 12）** `npx vitest run src/ui`

```
 FAIL  src/ui/CalendarScreen.test.tsx / src/ui/TypeEditor.test.tsx
Error: Failed to resolve import "../CalendarScreen" from "src/ui/__fixtures__/screen.tsx". Does the file exist?
 FAIL  src/ui/ErrorBoundary.test.tsx / PrintSheet.test.tsx / SavedToast.test.tsx / ScheduleInput.test.tsx / WeekdayCalendar.test.tsx
Error: Failed to resolve import "./ErrorBoundary" ("./PrintSheet", "./SavedToast", "./ScheduleInput", "./WeekdayCalendar") ... Does the file exist?
 FAIL  src/ui/TypeBadge.test.tsx
Error: Failed to resolve import "../styles/app.css?raw" from "src/ui/TypeBadge.test.tsx". Does the file exist?
 Test Files  8 failed (8)
```

Green：8 ファイル・47 件成功。最後の確かめで画面全体のテストを2件（見出しの階層と領域、文字の入力欄がないこと）足し、49 件になりました。

**Red-5：レビューの指摘4（rule の中の知らない項目）** `npx vitest run src/storage`

```
     × 収集ルール（rule）の中の知らない項目も書き戻す。曜日を変えても残り、知っている項目は新しい値になる 10ms
 FAIL  src/storage/SettingsStorage.test.ts > 保存の層（SettingsStorage）の書き込み > 収集ルール（rule）の中の知らない項目も書き戻す。曜日を変えても残り、知っている項目は新しい値になる
AssertionError: expected { weekdays: [ 'tue' ], …(1) } to deeply equal { holidayShift: 'next-day', …(2) }
      Tests  1 failed | 29 passed (30)
```

Green：30 件成功。

## 書いたが、ここでは動かしていないもの

- `.github/workflows/ci.yml`：GitHub 上で動くもの。中の各手順は手元で同じコマンドを動かして成功を確かめた。
- `.github/workflows/post-deploy.yml`：Vercel の本番の公開と GitHub の変数 `PRODUCTION_URL` が必要。中のスクリプトは手元の配信で確かめた。課題を作る手順は動かしていない。
- `.github/dependabot.yml`：GitHub 上でだけ動く。
- `vercel.json` の Vercel 上での効き方：手元では `scripts/serve-dist.mjs` が同じ headers を付けて通しのテストで確かめた。Vercel 上での CSP・残す時間はプレビューで確かめる必要がある。
- build-and-test に回したもの（`traceability.json` の Deferred 8 件）：Lighthouse での速さ（NFR3.1・NFR3.2・AC1.1.5）、実機の iPhone・Android と Edge・Firefox（AC4.2.3・AC4.2.4）、各環境の印刷の画面と「PDF として保存」（NFR1.2・AC5.1.5）、secret scanning の設定（NFR6.3）。

## 計画との違い（理由つき）

1. **ESLint を 9 系に固定**：`eslint-plugin-react` 7.37.5 が ESLint 10 に対応しておらず、入れるときに依存の食い違いで止まったため `eslint@^9`・`@eslint/js@^9` にした。
2. **計画に名前のない部品を3つ追加**：`@types/react`・`@types/react-dom`・`@types/node`（型チェックに必要な型の定義だけ。ページには入らない）。
3. **テストのファイルを足した**：`validateDraft.test.ts`・`icons.test.ts`・`browserStore.test.ts`・`log.test.ts`（それぞれの部品の正常系と異常系を直接確かめるため）。
4. **画面の部品を足した**：`src/ui/CalendarScreen.tsx`（起動の流れと状態をまとめ、`App.tsx` はエラー境界で包むだけ）、`TypeDot.tsx`（色の丸とアイコンの共通部品。整理の段で切り出した）、`src/ui/__fixtures__/screen.tsx`。
5. **Vitest の準備ファイル**：`setupFiles` に `@testing-library/jest-dom` を直接書く代わりに `src/test-setup.ts` で `@testing-library/jest-dom/vitest` を読み、毎回 `cleanup` する。スタイルの色の値をテストで読むため `css: { include: [/app\.css/] }` を足した。カバレッジの下限（80%）は変えていない。
6. **`Localization.sectionValue()`**：C1 にない読み取りだけの関数を1つ足した（保存の写しに言語の区分を戻すため）。C1 の関数は変えていない。
7. **記録の `detail`**：理由の記号に加えて、`NAME_NEWLINE`・`WEEKDAY_UNKNOWN`・`ORDER_OUT_OF_RANGE`・`DUPLICATE_ID`・`DUPLICATE_ORDER` など、どこで読めなかったかを表す記号を出す（大文字と下線だけの形に限る）。
8. **燃えないゴミのアイコン**：設計の候補「缶」が Tabler Icons にないため `IconTrashX` にした（`docs/third-party-assets.md` に記録）。
9. **週の印**：1〜5 の外の週は印に入れず、ほかに週がなければ印なしにする（読み込みで弾くので通常は起きない）。
10. **明るさの差の「白・黒の文字」**：色の上は白いアイコン、白と灰色の背景の上は濃い文字として確かめた。
11. **vercel.json の残す時間**：Vercel で同じパスに2つの規則が当たったときの順を確かめられなかったため、`/assets/` とそれ以外で重ならない書き方にした。
12. **通しのテストの幅**：計画の 375・1280px に加えて、NFR2.1 の 320・768・1920px と境目の 767px でも確かめる。保存から1秒以内に変わること（NFR3.4）も足した。上限のデータは「種類は20まで」の決まりに合わせ、20種類を35か所に割り当てる形にした。
13. **上限の PDF の確かめは Chromium だけ**：WebKit の Playwright は PDF を書き出せないため。
14. **ESLint の指摘で直した点**：`GarbageCatalog.ts` の中の関数 `useDefaults` をフックと紛らわしいので `applyDefaults` に改名。`CalendarScreen.tsx` でフォーカスを戻す仕組みを、効果の中で状態を変えない形（ref）に直した（テストはすべて成功のまま）。
15. **GitHub Actions の版**：`actions/checkout@v4.2.2`・`actions/setup-node@v4.4.0`・`actions/upload-artifact@v4.6.2` のように版の名前で固定した（コミットの値での固定ではない）。最新の版かどうかは確かめていない。Dependabot が月に1回更新を出す。
16. **資料の確認**：ライブラリの資料を引く Context7 が使えなかった（鍵が無効）ため、ライブラリの使い方は手元に入った部品の実物と実行の結果で確かめた。
17. **移行の決まり**：版 1 より古い保存データの形がないため、移行の表（`MIGRATIONS`）は空で、移行のテストはない。
18. **CI は `main` へのプッシュでも動く**：計画は「プルリクエストごと」だが、`push: branches: [main]` も足した。理由は2つ。(1) ブランチの保護で必須のチェックが通ったプルリクエストだけが取り込まれるが、取り込んだあとの `main` の状態（ほかの変更と合わさったもの）も同じ確かめで緑であることを記録に残すため。(2) Dependabot の更新や、のちに GitHub の画面から直接直したものも確かめるため。秘密の値は使わず、`permissions: contents: read` のままなので、動く場所が増えても危なさは増えない。
19. **部品の使用許諾の表示をビルドの出力に入れる**：計画にない仕組みとして `vite.config.ts` に `thirdPartyLicenses`（`third-party-licenses.txt` を書き出す）と `output.postBanner`（JS の先頭の注記）を足した（レビューの指摘1）。ページの大きさの数え方（.js と .css）は変えていない。注記のぶん JS が約 0.2 KB（gzip）増えた。
20. **公開後の確認の版の比べ方**：一致ではなく先頭の一致にした（レビューの指摘3）。Vercel の版の印は40文字なので、7文字以上ならほかのコミットと取り違えることは実際上ない。

## 対応表

`traceability.json`：83 件のうち OK 72 件、Deferred 8 件（build-and-test で確かめる）、N/A 3 件（AC4.1.2・AC4.1.3・AC6.1.2、前提のストーリーが後のユニット）。
