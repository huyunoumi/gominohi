## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-20T10:09:22Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Critical | src/ui/ErrorBoundary.test.tsx > describe「ページ全体の受け口」のテスト「error と unhandledrejection を受け止め…」（58行目、`uninstall()` のあとの `window.dispatchEvent(new ErrorEvent('error', { error: new SyntaxError('x') }))`） | 受け口を外したあとに本物の error イベントを投げているため、Vitest が未処理の例外（`SyntaxError: x`）として拾います。`npm run test:unit` を2回実行して、215 件成功のまま `Errors 1 error` で終了コード 1 になることを確認しました。CI の「Unit and component tests」手順がこれで失敗し、team.md と project.md の「失敗している変更を main に取り込まない」により、この最小版は最初のプルリクエストで取り込めません。code-summary.md の「215 件すべて成功」は、終了コードを見ていない報告です。 | 「外すと受けない」の確かめは、本物の error イベントを投げる方法をやめます。たとえば `logProblem` が呼ばれないことを、`defaultPrevented` や `vi.spyOn(window, 'addEventListener')` と `removeEventListener` の対で確かめるか、`preventDefault` 済みで投げる形に直します。そのうえで `npm run test:unit` が終了コード 0 になることを確かめ、結果を code-summary.md に書き直します。 | New |
| R-02 | Minor | docs/third-party-assets.md > Tabler Icons の「表示の義務」行 | 「MIT の著作権表示と許諾文は、部品の LICENSE ファイルとして含まれる」と書いてありますが、公開する `dist/assets/*.js` には許諾文も著作権表示も入っていません（`MIT License`・`Pawe` を grep して 0 件でした）。ソースの `node_modules` には入っていても、配るものには入りません。project.md の「素材の使用許諾に問題のないものだけ」に対して、記録が事実と合っていません。 | `docs/third-party-assets.md` を実際の状態に合わせます。あわせて、ライセンス表記をページから辿れるようにします。たとえば `public/` に `THIRD-PARTY-NOTICES.txt` を置いて公開するか、ビルドでライセンスのコメントを残す設定にします。後続の Unit で行うなら、その旨と担当を記録します。 | New |
| R-03 | Minor | .github/workflows/ci.yml > on（`push: branches: [main]`）、post-deploy.yml > workflow_dispatch の `expected_sha` と `SHA_PATTERN` | (1) CI のきっかけが `pull_request` に加えて `main` へのプッシュです。`contents: read` で秘密の値は無く、`pull_request_target` も使っていないため安全ですが、依頼の想定（pull_request のみ）と違います。code-summary.md には書かれています。(2) 公開後の確認は、メタタグの版の印を完全一致で比べます。手動実行で 7 桁の短いコミットを渡すと、Vercel が入れる 40 桁と一致せず、必ず失敗します。 | (1) このまま許容するなら plan の逸脱として明記します。(2) docs/deployment.md の手順に「40 桁のコミットを渡す」と書くか、前方一致で比べるように直します。 | New |
| R-04 | Minor | src/storage/SettingsStorage.ts > `KNOWN_ITEM_KEYS` と `withUnknownItemFields` | 知らない項目を書き戻すのは、最上位の区分、`garbageTypes`・`notices` の各項目の直下までです。`garbageTypes[].rule` の中など、さらに内側の知らない項目は、画面で更新すると消えます。C2 は「区分・項目とも消さない」としています。U1 の範囲では実害は無く、`rule` の拡張は後続 Unit で起こりえます。 | 内側の項目は対象外だと SettingsStorage.ts の冒頭に書き、後続 Unit の設計で扱うことを残します。または `rule` も同様に書き戻すテストと実装を足します。 | New |
| R-05 | Critical | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/code-generation/code-generation-plan.md > findings report | `npm run test:unit` を再実行し、216 件が通過、終了コード 0 を確認した。ErrorBoundary.test.tsx の未処理エラーは解消している。 | `npm run test:unit` を再実行し、216 件が通過、終了コード 0 を確認した。ErrorBoundary.test.tsx の未処理エラーは解消している。 | New |
| R-06 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/code-generation/code-generation-plan.md > findings report | `npm run build` で `dist/third-party-licenses.txt`（Tabler の MIT 全文を含む）が出力され、JS の先頭に著作権の注記コメントが付いていることを確認した。 | `npm run build` で `dist/third-party-licenses.txt`（Tabler の MIT 全文を含む）が出力され、JS の先頭に著作権の注記コメントが付いていることを確認した。 | New |
| R-07 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/code-generation/code-generation-plan.md > findings report | (1) push-to-main のトリガーは残したが、理由を code-summary.md の逸脱 18 に記録した。権限は `contents: read` のままで秘密の値も使わず、受け入れ可能な説明になっている。(2) `scripts/post-deploy-check.mjs` は 7〜40 桁の16進数または `local` を受け付け、`versionMatches` が前方一致で比べる。短い SHA でも失敗しなくなった。 | (1) push-to-main のトリガーは残したが、理由を code-summary.md の逸脱 18 に記録した。権限は `contents: read` のままで秘密の値も使わず、受け入れ可能な説明になっている。(2) `scripts/post-deploy-check.mjs` は 7〜40 桁の16進数または `local` を受け付け、`versionMatches` が前方一致で比べる。短い SHA でも失敗しなくなった。 | New |
| R-08 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/code-generation/code-generation-plan.md > findings report | `SettingsStorage.ts` は `rule` 内の未知の項目を `unknownKeysOf` で保持して書き戻す。Red-5 として TDD で追加された。 | `SettingsStorage.ts` は `rule` 内の未知の項目を `unknownKeysOf` で保持して書き戻す。Red-5 として TDD で追加された。 | New |
| R-09 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/code-generation/code-summary.md > 逸脱 18 | CI の push-to-main トリガーは計画にない追加で、逸脱として記録されている。ブランチ保護と重複するが害はなく、ブロックしない。 | 対応は任意。人が承認時に逸脱 18 を了承すればよい。 | New |

> R-01 Not re-checked this round

> R-02 Not re-checked this round

> R-03 Not re-checked this round

> R-04 Not re-checked this round

> R-05 Reviewer note: Reviewer supplied prior ID R-1

> R-06 Reviewer note: Reviewer supplied prior ID R-2

> R-07 Reviewer note: Reviewer supplied prior ID R-3

> R-08 Reviewer note: Reviewer supplied prior ID R-4

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| npm run test:unit | PASS（216 件、終了コード 0） | R-1 の解消を確認した。 |
| npm run build | PASS | ライセンスファイルと JS 先頭の注記が出力されている。 |
| npm run size | PASS（79.24 KB gzip、上限 200 KB） | 注記を足しても予算内。 |
| CSP の確認 | 変更なし（`script-src 'self'`） | 注記は `/*! ... */` のコメントで、実行されるコードではない。インラインのスクリプトや外部ファイルも増えていない。 |
| 出力の安定性 | 注記は部品名と LICENSE 先頭行から決まる固定の文字列 | ビルドごとに変わる要素を含まないため、ハッシュは安定している。 |
| SettingsStorage と契約 C2 | 未知の項目を保持する動作が追加されたが、既知の項目の検証は変わっていない | C2 を損なう変更は見当たらない。 |

### Summary

前回の Critical（テストの終了コード 1）を含む指摘 4 件はすべて解消した。修正による CSP、サイズ予算、ハッシュの安定性、契約 C2 への悪影響も見当たらない。残りは任意対応の Minor 1 件のみで、実装は READY と判断する。
