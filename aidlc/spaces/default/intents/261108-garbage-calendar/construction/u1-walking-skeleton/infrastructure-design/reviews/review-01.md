## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-20T09:01:21Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/infrastructure-design/cicd-pipeline.md > 戻し方 手順3 と 公開後の確認 | 戻したあとの確認は `workflow_dispatch` で手動実行するとあるが、「公開後の確認」の表のきっかけには `deployment_status` しか書かれておらず、手動実行の入口が設計に存在しない。さらに確認は CSP を「`vercel.json` と同じ値」と比べるが、手動実行はふつう最新の `main` を取り出すため、戻した古い版の CSP と最新の `vercel.json` が違うと、正しく戻せていても失敗する（CSP を変えた版からの戻しで起きる）。 | 公開後の確認のきっかけに `workflow_dispatch` を明記する。比べる CSP の取得元（どの版の `vercel.json` か）を決める。例：入力で版を指定できるようにする、戻したあとは「応答の成功と見出し」だけを確かめて CSP は固定の期待値と比べる、のいずれかを選んで書く。 | New |
| R-02 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/infrastructure-design/cicd-pipeline.md > 公開後の確認（開くアドレス・確かめること） | 確認は固定の `PRODUCTION_URL` を開いて応答・見出し・CSP を見るだけである。`deployment_status: success` はビルドの完了で届くため、本番のアドレスがまだ前の版を指している間に確認が走ると、前の版が同じ見出しと CSP を持つので、新しい版が公開されていなくても成功になりうる。確認が「今公開した版」を見ている保証がなく、失敗したら戻すという安全網が空振りする。 | 公開した版を見分ける印（例：ビルド時に埋め込むコミットの識別子を、応答の指示かページ内の目に見えない箇所に出す）を設け、合図の `sha` と一致するまで数回やり直して待つ作りにする。または、この限界を許容するなら、その理由を設計に明記する。 | New |
| R-03 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/infrastructure-design/traceability.json > coverage / upstream_ids | 公開の仕組みに直接関わる NFR5.2（計測をしない。Vercel の計測機能を有効にしない）が一覧から抜けている。上流の nfr-design/traceability.json には載っており、infrastructure-specification.md と monitoring-design.md の冒頭にも対応する記述がある。NFR3.4・NFR9.3 の N/A は理由が妥当である。 | `NFR5.2` を `upstream_ids` と `coverage` に追加し、Vercel の Analytics・Speed Insights を有効にしない旨の記述を対応先にする。あわせて NFR5.3 を扱わないなら N/A として理由を書く。 | New |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/infrastructure-design/monitoring-design.md > Alerts 公開後の確認の失敗 | 重大度が最も高い通知の届き先が「GitHub から本人へのメール」だけで、Actions の失敗のメールは通常、その実行を起こした人に届く。`deployment_status` は Vercel の連携が起こすため本人に届く保証がなく、Open Questions で仮定のままになっている。届かないと失敗に気づけず、戻す機会を失う。 | 最初の本番の公開で届くかを実際に確かめる手順を作業の完了条件に入れる。届かない場合の代わりの手段（例：失敗時に Issue を自動で作る）を決めておく。 | New |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/infrastructure-design/cicd-pipeline.md > CI の自動チェック 段階8・段階と取り込みの条件の対応 | 弱点の検査（`npm audit`）は取り込みの必須条件で、コードと無関係に新しい弱点が公開されると、無関係なプルリクエストも止まる。また、フォークのプルリクエストに対する GitHub Actions の「初めての投稿者は承認が必要」の設定が書かれておらず、公開リポジトリの方針として明示がない。 | 弱点で止まった場合の扱い（直す版を先に取り込む等）を一言書く。Actions の外部からのプルリクエストの承認設定を、本人の GitHub 準備の項目に追加する。 | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| なし（この段階に検証ツールの指定なし） | 実行せず | 上流の `security-design.md`・`performance-design.md`・`logical-components.md` と手で突き合わせた。CSP の固定値、`/assets/*` の長期キャッシュと HTML の都度確認は上流と一致した。`pull_request` のみ・読み取り権限・秘密の値なしは公開リポジトリのフォーク対策として妥当で、計測なしの決まりとも矛盾しない。 |

### Summary

無料の GitHub Actions と Vercel Hobby で実現でき、CI の順序、フォークの安全性、CSP とキャッシュの一貫性、計測なしの決まりとの整合は妥当です。Critical はなく、Major は2件（戻したあとの確認の入口と比べる対象が未定義であること、公開後の確認が新しい版を見ている保証がないこと）で、READY の範囲に収まりますが、承認の際に直すことをお勧めします。
