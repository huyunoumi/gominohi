# 自動チェックと公開の流れ（cicd-pipeline） — U3 言語と設定の守り（u3-language-and-safety）

参照：
- U1 の流れ `construction/u1-walking-skeleton/infrastructure-design/cicd-pipeline.md`
  - CI の9段階、プレビュー、本番への公開、公開後の確認、戻し方、秘密の値の扱い。U3 でもそのまま使う
- U2・U4 の流れ（各作業単位の `infrastructure-design/cicd-pipeline.md`）
- U3 の作り `construction/u3-language-and-safety/nfr-design/`（performance-design.md・security-design.md・logical-components.md）
- 進め方 `team.md`（Way of Working・Testing Posture・Deployment）

U3 は U1 の流れを変えません。各段階が確かめる中身を足すだけです。新しい手順（job）・秘密の値・外部のサービスは足しません。

## CI の各段階で U3 が足すもの

| 順番 | 段階 | U3 で足すこと | 失敗の条件 | 関係する条件 |
|---|---|---|---|---|
| 1 | 準備 | なし | U1 のまま | — |
| 2 | 整形 | なし（U3 の新しいファイルも対象） | U1 のまま | team.md の Code Style |
| 3 | 静的チェック | なし（U1 の `dangerouslySetInnerHTML` と通信の書き方の禁止が、カードと U3 の部品にもかかる） | 1つでも違反がある | NFR6.7 |
| 4 | 型チェック | `createLocalization({ fallback })` と `status().protected` の型で、画面と文言・保存の層のずれを止める。文言の表は日本語と英語の両方の鍵を型で必須にしている（U1 のまま） | 型の誤りがある | NFR3.11 |
| 5 | 単体・画面の部品のテスト | 下の「段階5で足すテスト」のとおり。`detectLanguage.ts`・`Localization.ts`・`messages.ts`・`SettingsStorage.ts` は行カバレッジの対象 | テストの失敗、または行カバレッジが 80% 未満 | NFR1.5・NFR3.11・NFR4.10・NFR4.11・NFR5.10・NFR5.11・NFR6.7・NFR7.11〜NFR7.15・NFR9.10 |
| 6 | ビルド | なし | U1 のまま | — |
| 7 | ページの大きさ | なし（U1 の上限 200KB） | 200KB を超える | NFR3.12 |
| 8 | 弱点の検査 | なし（依存部品を足さない） | U1 のまま | NFR8.4 |
| 9 | 通しのテスト | 下の「段階9で足すテスト」のとおり | 1つでも失敗 | NFR1.5・NFR2.4・NFR3.11・NFR5.1・NFR5.10・NFR7.11・NFR7.12・NFR7.15・NFR9.11 |

### 段階5で足すテスト

- **決まりの層**：`detectLanguage`（空・`ja`・`ja-JP`・`JA`・`en-US`・`fr` が先頭で `ja` が2番目）
- **文言の層**：
  - `Localization` の `fallback`・`loadSection`・`setLanguage`
  - 文言の鍵が両方の言語にあること
- **保存の層**：`protected` の立ち上がりと解除
- **起動の流れ**：performance-design の「この手順のテスト」の6通り
- **画面の部品**：
  - 言語の切り替え（文言・`lang`・`document.title`・同じ言語で区分が null のときも保存）
  - カードの役割・閉じるボタンの名前・フォーカスを動かさない
  - 案内の × と種類の保存
  - 警告のカードを閉じても書き込み0回
  - 保存の失敗でカードを出し直す（短い失敗の知らせは出さない）
  - 書き込みが成功したら読み込めなかった警告が消える
  - 最初の状態に戻す（確認・やめる・Escape・戻す・言語は戻さない・英語の初期名）
  - 記録に設定の中身を出さない

### 段階9で足すテスト

`e2e/u3-language-and-safety.spec.ts` を作ります。package.json の `test:e2e` は、ファイル名を並べる方式をやめて `playwright test`（`testDir: './e2e'` の全体）にし、足し忘れが起きないようにします。ブラウザの言語は、`playwright.config.ts` の `use` に既定の `locale: 'ja-JP'` を置き、英語が要る U3 の流れだけ `test.describe` の中で `test.use({ locale: 'en-US' })` で上書きします。中身は次のとおりです。

- `en-US` で開く → 英語の表示と初期名と案内 → 日本語に切り替える → 開き直しても日本語 → 外への通信0件
- `ja-JP` で開く → 日本語で表示される
- 壊れた内容で開く → 警告 → 何もせず開き直す → 保存内容がそのまま → 種類を保存する → 上書きされて警告が消える
- 版 2 の内容で開く → 新しい版の警告 → 種類を保存しても保存内容がそのまま
- `localStorage` を例外にして開く → 保存できない警告 → 表示と印刷ができる
- 最初の状態に戻す → 確認 → 初期値と案内、言語はそのまま
- 幅 320px で4種類のカードがはみ出さない（performance-design の6の作り方）

`test:unit` と `test:coverage` の対象のフォルダは U1 のままで、スクリプトは変えません。
- 行カバレッジ 80% の対象：`src/domain`・`src/storage`・`src/i18n`。U3 の `detectLanguage.ts` は `src/i18n/` に置くので、対象に入ります。
- テストは走るが数値の条件にならないもの：`src/ui`。LanguageSwitch・NoticeList・NoticeCard・ResetButton などが入ります。

## code-generation の完了条件（U3 で CI が静かに外れないための確認）

1. `detectLanguage.ts` が `src/i18n/` にあり、カバレッジの報告に出ていること。
2. package.json の `test:e2e` を `playwright test`（e2e/ の全体）にしたこと。これで、spec の足し忘れで CI が緑のまま走らないことがなくなる。
3. 通しのテストの結果で、U3 の spec が Chromium と WebKit の両方で実行されたこと。
4. U1・U2・U4 の通しのテストが、U3 の変更（ブラウザの言語での初期値、失敗の知らせのカードへの置き換え）のあとも通ること。
   - 既存の spec は `locale` を指定していないため、Playwright の既定（`en-US`）のままだと英語で開きます。`playwright.config.ts` の既定を `locale: 'ja-JP'` にして、既存の spec は書き換えずに日本語の前提を保ちます。
   - 既存の単体・画面の部品のテスト（`CalendarScreen.test.tsx`・`PrintSheet.test.tsx` など）も日本語の文言を確かめています。jsdom の `navigator.languages` は既定で `en-US` なので、`src/test-setup.ts` で `navigator.languages` を `['ja-JP']` に固定します。英語が要るテストだけ、起動の流れの引数（ブラウザの言語）で `en-US` を渡します。
   - 失敗の知らせを確かめているテストは、カードを確かめる形に直します。

## Vercel のプレビュー・本番への公開・公開後の確認

U1 と同じです。

- プルリクエストごとにプレビューを作る。
- `main` に取り込むと本番に公開する。
- 公開後の確認で、応答・見出し・CSP の値を確かめる。

公開後の確認（`scripts/post-deploy-check.mjs`）は、配られた HTML の `<title>ゴミの日カレンダー</title>` を確かめます。U3 は `index.html` を変えず、`document.title` を変えるのは起動後のプログラムだけです。そのため、公開後の確認は変えずに通ります。U3 で vercel.json は変えないので、比べる CSP の値も変わりません（NFR10.4）。

## 戻し方

U1 と同じです（Vercel で直前の公開版を本番に昇格させる）。U3 は保存の形を変えないので、戻し先の版でも保存内容を読めます。戻し先が U3 より前の版なら、表示はいつも日本語になります。それでも、保存された言語の値は区分として残ります（U1 の BR4.3）。
