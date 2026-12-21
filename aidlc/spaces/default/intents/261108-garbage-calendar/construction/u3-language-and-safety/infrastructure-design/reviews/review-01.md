**Reviewer:** aidlc-architecture-reviewer-agent

### Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-21T00:00:00Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u3-language-and-safety/infrastructure-design/cicd-pipeline.md > code-generation の完了条件 4 | 既存の通しのテストには `locale: 'ja-JP'` を足す、と書いてある。一方、`src/ui/CalendarScreen.test.tsx`・`PrintSheet.test.tsx`・`SavedToast.test.tsx`・`TitleInput.test.tsx` は日本語の文言を確かめている。これらは jsdom で動く。jsdom の `navigator.languages` は既定で en-US なので、U3 の起動の流れで言語を判定すると英語で描かれる。`src/test-setup.ts` にも言語を固定する処理はない。失敗は目に見える形で出る（テストが赤になる）が、完了条件には書かれておらず、直し方がずれる恐れがある。 | 完了条件 4 に、既存の単体・画面の部品のテストも対象だと書く。直し方は、`navigator.languages` を `['ja-JP']` に固定する（`test-setup.ts` で共通にするか、各テストで指定する）か、言語を明示して描くこと。 | New |
| R-02 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u3-language-and-safety/infrastructure-design/cicd-pipeline.md > code-generation の完了条件 2・3 | `package.json` の `test:e2e` は spec ファイル名を並べる方式（確認済み）。完了条件 2・3 は、足し忘れを人が見て気づく前提になっている。機械的な見張りがない。足し忘れると CI は緑のまま U3 の通しのテストが走らない。 | `test:e2e` の対象を `e2e/` 全体にする（`playwright test`、`testDir` は設定済み）。または、CI で実行した spec の一覧（`--list`）に U3 の spec が Chromium と WebKit の両方で出ることを確かめる手順を足す。どちらも採らないなら、完了条件として人が確かめる、と明記する。 | New |
| R-03 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u3-language-and-safety/infrastructure-design/traceability.json > coverage | 本文が根拠に挙げている NFR9.10・NFR9.11・NFR8.4・NFR10.4 が、`upstream_ids` と `coverage` に入っていない。センサーは通っているが、行カバレッジの下限（NFR9.10）、通しのテスト（NFR9.11）、CSP を変えないこと（NFR10.4）の対応が追えない。 | この4つを `upstream_ids` と `coverage` に足す。対応先は、cicd-pipeline の段階5・8・9 と、infrastructure-specification の通信の経路の行。 | New |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u3-language-and-safety/infrastructure-design/cicd-pipeline.md > 段階9で足すテスト | 新しい spec のファイル内で `locale` を `test.describe` ごとに指定する、と書いてある。ほかの既存 spec は「ファイル全体で `ja-JP`」にする。この2つを混ぜる運用だと、あとで足す spec が `locale` なしで英語になる恐れが残る。 | 一番簡単なのは、`playwright.config.ts` の `use` に既定の `locale: 'ja-JP'` を置くこと。英語が要る U3 の spec だけが `test.use({ locale: 'en-US' })` で上書きする。そうすれば既存 spec を書き換えなくても済む。採らない場合は、今の案のままでよい。 | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| traceability.json のセンサー | PASS（依頼文による） | 上記の Minor（NFR9.10 などの抜け）は、センサーが見ない範囲 |
| 既存ファイルの確認（`package.json`・`playwright.config.ts`・`vercel.json`・`ci.yml`・`post-deploy.yml`・`post-deploy-check.mjs`・`e2e/`） | 記述と一致 | `test:e2e` は spec 3本を名前で並べている。`playwright.config.ts` に `locale` の既定はない。`context.newPage()`（u2）は `test.use` の `locale` を受けるので、書き換えの影響は受けない。公開後の確認は `<title>` だけを見ており、`index.html` を変えない U3 では通る。`vercel.json` は変更不要。 |

### Summary

U3 は静的な配信のままで、サーバー・依存部品・CSP・保存の形の変更はない。CI の段階5・7・9 で U3 の NFR を確かめる対応も取れており、実装できる。残りは、既存の単体・画面の部品のテストの言語の固定と、`test:e2e` の足し忘れを機械で防ぐ点の Minor だけで、ブロックしない。
