## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-20T09:55:55Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Critical | src/ui/ErrorBoundary.test.tsx > describe「ページ全体の受け口」のテスト「error と unhandledrejection を受け止め…」（58行目、`uninstall()` のあとの `window.dispatchEvent(new ErrorEvent('error', { error: new SyntaxError('x') }))`） | 受け口を外したあとに本物の error イベントを投げているため、Vitest が未処理の例外（`SyntaxError: x`）として拾います。`npm run test:unit` を2回実行して、215 件成功のまま `Errors 1 error` で終了コード 1 になることを確認しました。CI の「Unit and component tests」手順がこれで失敗し、team.md と project.md の「失敗している変更を main に取り込まない」により、この最小版は最初のプルリクエストで取り込めません。code-summary.md の「215 件すべて成功」は、終了コードを見ていない報告です。 | 「外すと受けない」の確かめは、本物の error イベントを投げる方法をやめます。たとえば `logProblem` が呼ばれないことを、`defaultPrevented` や `vi.spyOn(window, 'addEventListener')` と `removeEventListener` の対で確かめるか、`preventDefault` 済みで投げる形に直します。そのうえで `npm run test:unit` が終了コード 0 になることを確かめ、結果を code-summary.md に書き直します。 | New |
| R-02 | Minor | docs/third-party-assets.md > Tabler Icons の「表示の義務」行 | 「MIT の著作権表示と許諾文は、部品の LICENSE ファイルとして含まれる」と書いてありますが、公開する `dist/assets/*.js` には許諾文も著作権表示も入っていません（`MIT License`・`Pawe` を grep して 0 件でした）。ソースの `node_modules` には入っていても、配るものには入りません。project.md の「素材の使用許諾に問題のないものだけ」に対して、記録が事実と合っていません。 | `docs/third-party-assets.md` を実際の状態に合わせます。あわせて、ライセンス表記をページから辿れるようにします。たとえば `public/` に `THIRD-PARTY-NOTICES.txt` を置いて公開するか、ビルドでライセンスのコメントを残す設定にします。後続の Unit で行うなら、その旨と担当を記録します。 | New |
| R-03 | Minor | .github/workflows/ci.yml > on（`push: branches: [main]`）、post-deploy.yml > workflow_dispatch の `expected_sha` と `SHA_PATTERN` | (1) CI のきっかけが `pull_request` に加えて `main` へのプッシュです。`contents: read` で秘密の値は無く、`pull_request_target` も使っていないため安全ですが、依頼の想定（pull_request のみ）と違います。code-summary.md には書かれています。(2) 公開後の確認は、メタタグの版の印を完全一致で比べます。手動実行で 7 桁の短いコミットを渡すと、Vercel が入れる 40 桁と一致せず、必ず失敗します。 | (1) このまま許容するなら plan の逸脱として明記します。(2) docs/deployment.md の手順に「40 桁のコミットを渡す」と書くか、前方一致で比べるように直します。 | New |
| R-04 | Minor | src/storage/SettingsStorage.ts > `KNOWN_ITEM_KEYS` と `withUnknownItemFields` | 知らない項目を書き戻すのは、最上位の区分、`garbageTypes`・`notices` の各項目の直下までです。`garbageTypes[].rule` の中など、さらに内側の知らない項目は、画面で更新すると消えます。C2 は「区分・項目とも消さない」としています。U1 の範囲では実害は無く、`rule` の拡張は後続 Unit で起こりえます。 | 内側の項目は対象外だと SettingsStorage.ts の冒頭に書き、後続 Unit の設計で扱うことを残します。または `rule` も同様に書き戻すテストと実装を足します。 | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `npm run test:unit`（vitest run src/domain src/storage src/i18n src/ui src/diagnostics） | 21 ファイル・215 件成功、ただし `Errors 1 error`（Uncaught Exception SyntaxError: x、ErrorBoundary.test.tsx:58）、終了コード 1。2回実行して同じ結果 | CI が失敗します。上の Critical です。 |
| `npm run test:coverage` | 成功（終了コード 0）。行 99.06%（318/321）、分岐 93.67% | 行 80% の下限を満たしています。報告と一致しました。 |
| `npx tsc -b --noEmit` / `npm run lint` | 指摘なし | 報告どおりです。 |
| `npm run build` / `npm run test:e2e` | ビルド成功（gzip で JS 78.23 kB）。通しのテストは 7 件成功・1 件 skip（WebKit の上限 PDF） | 報告と一致しました。skip の理由（WebKit は PDF を書き出せない）は妥当です。 |
| 静的確認（grep ほか） | `src/` に fetch・XHR・sendBeacon・WebSocket・EventSource・dangerouslySetInnerHTML・動的 import はありません。`console` は `log.ts` の `console.warn` 1 か所だけで、記号の形（大文字と `_`、英字だけ）以外は捨てます。vercel.json の CSP は security-design.md の固定値と完全に同じです。index.html に inline のスクリプトやスタイルはありません。 | セキュリティの要点は問題ありません。 |
| traceability.json と source-manifest.json の突き合わせ | 83 件すべてに行があります。OK の対象はすべて実在しました。manifest は作業ツリーの未追跡・変更ファイル（aidlc と .claude を除く）と過不足なく一致しました。 | Deferred 8 件と N/A 3 件の理由（Lighthouse・実機・PDF 保存・secret scanning、後続 Unit の前提）は妥当です。 |

### Summary

C1〜C3 の窓口、結果の記号と順序、storageKey、schemaVersion、新しい版の読み取り専用、読めないデータの扱い、CSP、印刷 CSS（A4 横）、CI の権限、TDD の Red 記録は、設計と一致しており良好です。通信禁止の ESLint の網も確認できました。ただし `npm run test:unit` が未処理の例外で終了コード 1 になり、CI が最初から赤になります。報告は「215 件成功」としていて、事実と食い違っています。このテストを直して終了コード 0 を確かめれば、あとは Minor だけで READY に近い状態です。
