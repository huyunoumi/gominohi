## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-20T08:41:41Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/nfr-design/security-design.md > 1. 外へ出さない（CSP の項） | 「Vercel の設定ファイルで CSP を本番にだけ付け、プレビューには付けない」としているが、`vercel.json` の `headers` は本番とプレビューを区別せず、すべてのデプロイに同じように付く。このため、設計のとおりには実装できない。本番だけに付ける仕組み（ビルド時に `VERCEL_ENV` を見て設定を書き分ける、など）が書かれていない。また、CI の通しのテスト（NFR6.2 の確かめ方）で同じ CSP を付けて配る方法も書かれていない。CSP が本番に付かない、またはプレビューで画面が壊れる、のどちらにもなりうる。 | CSP を本番にだけ付ける具体的な方法（例：ビルドの手順で `VERCEL_ENV=production` のときだけヘッダー定義を出力する）を決める。CI の通しのテストで同じ値の CSP を付ける方法（プレビュー用サーバーのヘッダー設定など）と、CSP の値を1か所だけに持つ作りも書く。 | New |
| R-02 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/nfr-design/traceability.json > upstream_ids・coverage | 追跡表が NFR7.3 で終わっており、NFR8.1・NFR9.1・NFR9.2・NFR9.3・NFR10.1 が入っていない。確認事項（nfr-design-questions.md）は「NFR1.1〜NFR10.1 と作りの対応」を作ると書いており、実物と食い違う。NFR9.1（行カバレッジ80%）は logical-components.md の表に出てくるだけで、CI での確かめ方がない。NFR10.1（公開後に開けることと CSP の確認）と NFR8.1（無料の範囲、Vercel の計測を有効にしない）は、どの資料にも設計がない。 | 追跡表に NFR8.1・NFR9.1〜NFR9.3・NFR10.1 を加え、それぞれの作りを書く。または、deployment-pipeline や ci-pipeline など後の段階へ渡すものとして理由と受け渡し先を明記する。upstream_ids と coverage の並びも整える。 | New |
| R-03 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/nfr-design/security-design.md > 3. 壊れても止まらない（記録の項） | 記録に出す補足を「区分の名前、確かめの記号」としている。C1 の記録の決まりでは、`detail` に利用者の入力した文字を入れない。区分の名前が利用者が付けた名前を指すなら、NFR7.2 に反して個人の入力が記録に出る。「区分の名前」が区分の ID を指すのか、利用者が付けた名前を指すのかがはっきりしない。 | 補足に入れてよい項目を決まった列挙（区分の ID、確かめの記号、件数など）で定義し、利用者が付けた名前・タイトルは型として渡せないことを明記する。 | New |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/nfr-design/security-design.md > 3. 壊れても止まらない（不具合の受け皿） | React の受け皿は、表示のときの不具合しか受け止めない。イベント処理や非同期処理の中の例外は受け止めない。「予期しない不具合でも白い画面にしない」(NFR7.2) の範囲が実際より広く書かれている。受け皿が「理由を記録に出す」ときに例外のメッセージをそのまま渡すと、記録の決まりを破るおそれもある。 | 受け皿が受け止める範囲と、受け止められないもの（イベント処理・非同期処理）の扱い（例：`window.onerror` や `unhandledrejection` の取り扱い）を書く。受け皿は例外のメッセージを記録に渡さず、決まった記号だけを出すと明記する。 | New |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u1-walking-skeleton/nfr-design/security-design.md > 1. 外へ出さない（通信の禁止） | 禁止する「通信に使う書き方」の範囲が `fetch` と例示されるだけで、XMLHttpRequest、`navigator.sendBeacon`、WebSocket、EventSource、動的な `<img>`・`<script>` の挿入が入っているかがわからない。静的チェックの決まりは作る段階で決めるとされており、NFR5.1 の主な手当てが抜け道のある形のまま残る。 | 禁止する API の一覧を設計の段階で決めて書く。通しのテストの通信0件の確かめが最後の砦であることも書く。 | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| 手作業での照合（NFR の ID の解決、C1 と components.md の確認） | NFR1.1〜NFR7.3 は解決する。NFR8.1・NFR9.1〜NFR9.3・NFR10.1 は追跡表に入っていない | 追跡表の漏れは Major の指摘のとおり |

### Summary

守りと速さの方針は、静的でクライアントだけのアプリとして筋が通っている。層の分け方と影響の範囲も C1 の窓口と合っている。ただし、(1) CSP を本番にだけ付ける仕組みが Vercel の設定ファイルだけでは実現できない、(2) 追跡表が NFR8〜NFR10 を欠いている、(3) 記録の補足に利用者の名前が入るおそれがある、の Major が3件あるため、NOT-READY とする。
