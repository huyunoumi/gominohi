## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-20T10:52:36Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/infrastructure-design/traceability.json > upstream_ids / coverage | cicd-pipeline.md の段階9の行は NFR7.6（2つのページの保存）を根拠にしていますが、traceability.json の upstream_ids と coverage に NFR7.6 がありません。nfr-design 側の upstream_ids にある NFR3.4（保存から曜日カレンダーが変わるまで1秒以内）も、段階9で測ると書いているのに載っていません。 | NFR7.6 と NFR3.4 を upstream_ids と coverage に足し、対象を cicd-pipeline 段階9にする。足さない ID があるなら N/A と理由を書く。 | New |
| R-02 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/infrastructure-design/cicd-pipeline.md > 戻し方（U2 で足す手順）手順 2〜4 | 現行の docs/deployment.md の「戻し方」は、古い版に戻しても読めることに加えて「保存しても新しい版の項目が消えないこと」を確かめるとしています。U2 の手順 3〜4 は読めるかだけで、戻し先の版で保存したあとに新しい項目が消えないかが抜けています。また「戻し先の版（今の本番）のプレビュー」では、使う URL が曖昧です。プレビューと本番は origin が別なので、保存の値は手で写すことになります。 | 手順に「戻し先の版で保存し直しても、新しい版の項目が消えない」の確認を足す。使う URL は、直前に本番だった公開の固有デプロイ URL（Vercel のデプロイ一覧にあるもの）と明記する。開発者ツールで保存の値（`gominohi-calendar:settings`）をそのまま貼り付ける手順を書く。 | New |
| R-03 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/infrastructure-design/cicd-pipeline.md > 段階と取り込みの条件の対応 | 「戻し先の版で読めるかの確かめ」を取り込みの条件に「なる」としています。実際はブランチ保護で機械的に止められず、プルリクエストの説明に結果を書く運用だけです。必須チェックと同じ強さに読めてしまいます。 | 「人の手順で、ブランチ保護では強制されない」と書く。プルリクエストのテンプレートに確認欄を置くなど、忘れにくくする方法があれば足す。なければ運用のみと明記する。 | New |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/infrastructure-design/monitoring-design.md > SLIs / SLOs（表示の速さは手での計測） vs cicd-pipeline.md 段階9（NFR3.6・NFR3.4 を通しのテストで測る） | 表示の速さについて、monitoring-design は「build-and-test の手での計測で確かめる」としています。cicd-pipeline と traceability は、通しのテストで 1 秒以内を測る（CI の合否）としていて、記述が食い違います。さらに、段階5の行には NFR3.6 の「選んだあとすぐ表示が変わる」（0.1 秒目安）の画面の部品のテストが入っていません。NFR4.5 の明るさの差のテストも、traceability には書かれているのに段階5の中身に書かれていません。 | 速さの確かめを CI（通しのテストの 1 秒の合否）と手での計測（目安の確認）に分けて書き、monitoring-design と揃える。段階5の中身に NFR3.6 の部品のテストと NFR4.5 の明るさの差のテストを足す。 | New |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/infrastructure-design/cicd-pipeline.md > 段階3 静的チェック | 既存の eslint.config.js では、`import()` の禁止は `no-restricted-syntax` の配列の中にあります。配列は後から書いた設定が丸ごと置き換えるため、別の設定ブロックに足すと U1 の通信・`dangerouslySetInnerHTML` の禁止が消えます。また、既存の `ImportExpression[source.type!='Literal']` は文字列で書いた `import('@tabler/icons-react')` を止めないため、新しい決まりが別に要ります。`export * from` の再エクスポートの扱いも書かれていません。 | 同じ `no-restricted-syntax` の配列に追記する、または `no-restricted-imports` を使うと決めて書く。対象は `@tabler/icons-react` に対する `import * as`、文字列で書いた `import()`、`export *` の3つとする。禁止が効いていることを確かめるテスト（違反の例を lint に通す）を足すかどうか書く。 | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| 手での突き合わせ（.github/workflows/ci.yml の9段階、package.json のスクリプト、eslint.config.js、vercel.json、post-deploy.yml、docs/deployment.md） | U2 が足すのは既存の9段階の中身、`test:e2e` の対象ファイル、ESLint の決まり、戻し方の手順だけ。新しい job・秘密の値・外部サービス・計測は足さない。 | project.md の禁止・必須（有料なし、秘密なし、計測なし、通信なし）に反しない。`test:unit` と `test:coverage` の対象フォルダは U2 の新しいファイルも含み、スクリプト変更は要らない（確認済み）。`test:e2e` は現状 U1 の1ファイルだけを指すので、U2 のファイルを足す変更が要る（設計に明記済み）。 |
| traceability.json の ID の突き合わせ | 18件が全て OK か N/A。NFR7.6・NFR3.4 は漏れている。 | 上の1件目のとおり。 |

### Summary

U1 の公開の仕組み（vercel.json の CSP、9段階の CI、プレビュー、本番、公開後の確認、戻し方）を変えず、検査の中身と通しのテストだけを足す設計で、実際の CI とスクリプトと矛盾せず、費用・秘密の値・計測も増えません。戻し方の確かめは、プレビューと本番で保存領域が別になるため、保存の値を手で写す運用になります。実施可能ですが、確認項目の抜けと、強制力が弱い点は直してください。Critical と Major はなく、Minor が5件あるため、Code Generation を止めるものはなく READY とします。
