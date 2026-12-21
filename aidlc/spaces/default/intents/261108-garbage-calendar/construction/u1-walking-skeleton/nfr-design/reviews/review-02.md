## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-20T08:45:17Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/nfr-design/security-design.md > 1. 外へ出さない（CSP の項） | 「Vercel の設定ファイルで CSP を本番にだけ付け、プレビューには付けない」としているが、`vercel.json` の `headers` は本番とプレビューを区別せず、すべてのデプロイに同じように付く。このため、設計のとおりには実装できない。本番だけに付ける仕組み（ビルド時に `VERCEL_ENV` を見て設定を書き分ける、など）が書かれていない。また、CI の通しのテスト（NFR6.2 の確かめ方）で同じ CSP を付けて配る方法も書かれていない。CSP が本番に付かない、またはプレビューで画面が壊れる、のどちらにもなりうる。 | CSP を本番にだけ付ける具体的な方法（例：ビルドの手順で `VERCEL_ENV=production` のときだけヘッダー定義を出力する）を決める。CI の通しのテストで同じ値の CSP を付ける方法（プレビュー用サーバーのヘッダー設定など）と、CSP の値を1か所だけに持つ作りも書く。 | New |
| R-02 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/nfr-design/traceability.json > upstream_ids・coverage | 追跡表が NFR7.3 で終わっており、NFR8.1・NFR9.1・NFR9.2・NFR9.3・NFR10.1 が入っていない。確認事項（nfr-design-questions.md）は「NFR1.1〜NFR10.1 と作りの対応」を作ると書いており、実物と食い違う。NFR9.1（行カバレッジ80%）は logical-components.md の表に出てくるだけで、CI での確かめ方がない。NFR10.1（公開後に開けることと CSP の確認）と NFR8.1（無料の範囲、Vercel の計測を有効にしない）は、どの資料にも設計がない。 | 追跡表に NFR8.1・NFR9.1〜NFR9.3・NFR10.1 を加え、それぞれの作りを書く。または、deployment-pipeline や ci-pipeline など後の段階へ渡すものとして理由と受け渡し先を明記する。upstream_ids と coverage の並びも整える。 | New |
| R-03 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/nfr-design/security-design.md > 3. 壊れても止まらない（記録の項） | 記録に出す補足を「区分の名前、確かめの記号」としている。C1 の記録の決まりでは、`detail` に利用者の入力した文字を入れない。区分の名前が利用者が付けた名前を指すなら、NFR7.2 に反して個人の入力が記録に出る。「区分の名前」が区分の ID を指すのか、利用者が付けた名前を指すのかがはっきりしない。 | 補足に入れてよい項目を決まった列挙（区分の ID、確かめの記号、件数など）で定義し、利用者が付けた名前・タイトルは型として渡せないことを明記する。 | New |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/nfr-design/security-design.md > 3. 壊れても止まらない（不具合の受け皿） | React の受け皿は、表示のときの不具合しか受け止めない。イベント処理や非同期処理の中の例外は受け止めない。「予期しない不具合でも白い画面にしない」(NFR7.2) の範囲が実際より広く書かれている。受け皿が「理由を記録に出す」ときに例外のメッセージをそのまま渡すと、記録の決まりを破るおそれもある。 | 受け皿が受け止める範囲と、受け止められないもの（イベント処理・非同期処理）の扱い（例：`window.onerror` や `unhandledrejection` の取り扱い）を書く。受け皿は例外のメッセージを記録に渡さず、決まった記号だけを出すと明記する。 | New |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/nfr-design/security-design.md > 1. 外へ出さない（通信の禁止） | 禁止する「通信に使う書き方」の範囲が `fetch` と例示されるだけで、XMLHttpRequest、`navigator.sendBeacon`、WebSocket、EventSource、動的な `<img>`・`<script>` の挿入が入っているかがわからない。静的チェックの決まりは作る段階で決めるとされており、NFR5.1 の主な手当てが抜け道のある形のまま残る。 | 禁止する API の一覧を設計の段階で決めて書く。通しのテストの通信0件の確かめが最後の砦であることも書く。 | New |
| R-06 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/nfr-design/security-design.md > findings report | security-design.md の「付け方」で、CSP をプレビューと本番の両方に同じ値で `vercel.json` の `headers` から付ける形に直っています。プレビューのツールバーを切ること、CI で同じ `headers` を付けて配ることも書かれています。security-requirements.md の仮定も同じ内容に更新されています。ツールバーを切る設定の可否は、仮定として作る段階での確認に回されています。 | security-design.md の「付け方」で、CSP をプレビューと本番の両方に同じ値で `vercel.json` の `headers` から付ける形に直っています。プレビューのツールバーを切ること、CI で同じ `headers` を付けて配ることも書かれています。security-requirements.md の仮定も同じ内容に更新されています。ツールバーを切る設定の可否は、仮定として作る段階での確認に回されています。 | New |
| R-07 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/nfr-design/security-design.md > findings report | logical-components.md に「自動チェックと公開の作り」が加わり、NFR8.1・NFR9.1〜9.3・NFR10.1 のそれぞれに作りがあります。NFR10.1 はデプロイの状態の通知で動く確認として書かれています。traceability.json にも 5 件が OK で入っており、upstream_ids と一致しています。 | logical-components.md に「自動チェックと公開の作り」が加わり、NFR8.1・NFR9.1〜9.3・NFR10.1 のそれぞれに作りがあります。NFR10.1 はデプロイの状態の通知で動く確認として書かれています。traceability.json にも 5 件が OK で入っており、upstream_ids と一致しています。 | New |
| R-08 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/nfr-design/security-design.md > findings report | 記録に出す項目が、理由の記号・区分の記号（garbageTypes・language・printTitle・notices）・確かめの記号・不具合の種類の名前に限られています。例外の文と保存データの中身は出さず、出力は 1 か所にまとめる形です。contract-summary.md の C1 の記録の決まり（利用者の文字を入れない）とも矛盾しません。 | 記録に出す項目が、理由の記号・区分の記号（garbageTypes・language・printTitle・notices）・確かめの記号・不具合の種類の名前に限られています。例外の文と保存データの中身は出さず、出力は 1 か所にまとめる形です。contract-summary.md の C1 の記録の決まり（利用者の文字を入れない）とも矛盾しません。 | New |
| R-09 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/nfr-design/security-design.md > findings report | security-design.md の 3 に、ページ全体の `error` と `unhandledrejection` の受け口が加わっています。保存は Result で返すので、ここに来るのは予期しない不具合だけだと整理されています。 | security-design.md の 3 に、ページ全体の `error` と `unhandledrejection` の受け口が加わっています。保存は Result で返すので、ここに来るのは予期しない不具合だけだと整理されています。 | New |
| R-10 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/nfr-design/security-design.md > findings report | 禁止する通信の書き方が列挙されています。fetch、XMLHttpRequest、sendBeacon、WebSocket、EventSource、window.open、外部の import()、new Image() です。 | 禁止する通信の書き方が列挙されています。fetch、XMLHttpRequest、sendBeacon、WebSocket、EventSource、window.open、外部の import()、new Image() です。 | New |
| R-11 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/nfr-design/logical-components.md > 自動チェックと公開の作り > NFR10.1 公開後の確認 | デプロイの状態の通知は、プレビューの公開でも届きます。本番の公開だけで動かすよう絞る条件（環境名が Production であること、成功状態であること）が書かれていません。絞らないと、プレビューの確認が Vercel のログイン保護で失敗する、または本番と違うアドレスを検査する恐れがあります。 | deployment-pipeline で、環境が本番で状態が成功のときだけ動く条件と、検査するアドレスの取り方を決める。この文書にも一文で触れておくと確実です。 | New |
| R-12 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/nfr-requirements/security-requirements.md > 条件の一覧 NFR6.2 の行 | 本文の行はまだ「本番の CSP」と書かれています。一方、末尾の仮定は「プレビューにも同じ CSP」に更新されており、読み手に食い違って見えます。 | NFR6.2 の行の「本番の CSP」を「CSP（プレビューと本番で同じ値）」の言い方に揃える。不要なら、仮定の記述で上書きされることを明記するだけでも構いません。 | New |

> R-01 Not re-checked this round

> R-02 Not re-checked this round

> R-03 Not re-checked this round

> R-04 Not re-checked this round

> R-05 Not re-checked this round

> R-06 Reviewer note: Reviewer supplied prior ID R-1

> R-07 Reviewer note: Reviewer supplied prior ID R-2

> R-08 Reviewer note: Reviewer supplied prior ID R-3

> R-09 Reviewer note: Reviewer supplied prior ID R-4

> R-10 Reviewer note: Reviewer supplied prior ID R-5

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| 相互参照の手作業確認（traceability.json の upstream_ids と coverage、NFR 番号の対応） | 26 件すべて対応 | 抜けや重複はない |
| C1 記録の決まりとの照合 | 矛盾なし | 区分の記号はプログラム側の固定値で、利用者の文字ではない |

### Summary

前回の Major 3 件と Minor 2 件はすべて直っており、直しによる新しい構造上の問題もありません。残るのは、公開後の確認を本番だけに絞る条件と、NFR6.2 の行の言い回しという Minor 2 件だけです。このまま次に進めます。
