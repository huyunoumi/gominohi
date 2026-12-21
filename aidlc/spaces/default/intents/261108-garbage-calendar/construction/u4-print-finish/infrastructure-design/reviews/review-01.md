## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-21
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/infrastructure-design/cicd-pipeline.md > 「CI の各段階で U4 が足すもの」の下の段落（test:unit と test:coverage の対象のフォルダ） | 「対象のフォルダは U1 のまま。U4 の新しいファイルもその中（src/domain・src/ui）に置く」とあるが、`package.json` の `test:coverage` と `vitest.config.ts` のカバレッジ対象は `src/domain`・`src/storage`・`src/i18n` で、`src/ui` は含まれない（`test:unit` には含まれる）。読み手は `src/ui` も 80% の対象だと誤読しうる。実際は `printTitle.ts` と `PrintSheetModel.ts` を `src/domain` に置く前提（nfr-design/performance-design.md）で、これなら対象に入る | 「カバレッジの対象は `src/domain` だけが関係し、`src/ui` は `test:unit` のみ」と書き分ける。あわせて、`PrintSheetModel.ts` を `src/domain/` に置くことを code-generation の確認項目に入れる | New |
| R-02 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/infrastructure-design/cicd-pipeline.md > 段階9 と「実機の印刷の確かめ」の末尾（プルリクエストのひな形） | 現在の `package.json` の `test:e2e` は `e2e/u1-walking-skeleton.spec.ts` と `e2e/u2-type-customization.spec.ts` を明示列挙している。U4 のファイルを足し忘れると、CI は緑のまま通しのテストが走らない（NFR9.8 が静かに外れる）。同様に、`.github/pull_request_template.md` には印刷の確認欄がまだ無く、設計の「足す」だけで検知する仕組みがない | code-generation の完了条件に、(a) `test:e2e` に `e2e/u4-print-finish.spec.ts` を足したこと、(b) CI のログで U4 の spec が Chromium・WebKit の両方で実行されたこと、(c) ひな形に確認欄が入ったこと、を明記する | New |
| R-03 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/infrastructure-design/cicd-pipeline.md > 「実機の印刷の確かめ」手順 1〜4 | 手順はプレビューの URL を iPhone・Android・Firefox・Edge で開く前提だが、Vercel Hobby のプレビューは既定で Vercel のログインが要る場合がある（`docs/deployment.md` は Fork Protection のみ記載）。携帯端末でログインできない、または共有用リンクを使うと、確かめが「未確認」になりやすい。環境を揃える手間と、実機が手元に無い場合の扱いも書かれていない | 手順にプレビューへのアクセス方法（端末で Vercel にログインする、またはその端末で開ける URL を使う）を1行足す。持っていない端末は「未確認」と書いてよい、と明記する（NFR1.4 の既存の扱いと合わせる） | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| traceability.json の確認（上流 NFR ID 18件、全件 `OK`、nfr-requirements の NFR1.4・NFR9.7・NFR9.8・NFR10.3 を突き合わせ） | PASS | 参照は解決し、各 ID の対応先（cicd-pipeline の段階・monitoring-design の節）も実在する |
| 既存 CI との突き合わせ（`.github/workflows/ci.yml`・`post-deploy.yml`、`package.json`、`vercel.json`、`playwright.config.ts`） | PASS（上記 Minor を除く） | 9段階の説明は ci.yml と一致。新しい job・秘密の値・外部サービス・依存部品は足されない。Playwright は Chromium と WebKit の2つで、WebKit は `page.pdf` が使えないため高さ 190mm の確かめにしたのは妥当。`vercel.json` を変えない点も整合 |
| 無料枠・秘密なし | PASS | Vercel Hobby の静的配信、通常の GitHub Actions（公開リポジトリ）のみ。`post-deploy.yml` は `github.token` と `vars.PRODUCTION_URL` だけを使う。アクセス解析なしの決まりとも矛盾しない |

### Summary

U4 は U1 の公開の仕組みを変えずに、各段階の確かめと実機の印刷の手順だけを足しており、既存の CI・vercel.json と矛盾せず、NFR の網羅も追跡できる。指摘は、カバレッジ対象の書き方、`test:e2e` への登録とひな形の足し忘れを防ぐ確認項目、実機確認でのプレビューへのアクセス方法の3点の Minor のみで、ブロックにはならない。
