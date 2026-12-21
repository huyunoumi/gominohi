## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-20T10:41:54Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/nfr-requirements/performance-requirements.md > NFR1.3 絵文字の表示 | 合格の基準は「NFR1.1 の各環境で文字化けしない」ですが、選び方は「Unicode 13.0 まで」としか書かれていません。entities.md の30個には Unicode 13.0 の 🪴（potted plant）・🪣（bucket）と 12.0 の 🪑（chair）が入っています。ブラウザが最新版でも、絵文字の字形は OS のフォントに依存します。Windows 10 や古い Android・iOS ではこれらが □ になる可能性があります。確かめ方も build-and-test で「手元の環境を目で見る」だけなので、基準が環境次第で満たせるか決まらず、失敗しても機械では止まりません。印刷も端末の字形になるため、□ が印刷物に載ることもあります。 | 次のどちらかを決めて書いてください。(a) 絵文字を、主な OS に広く入っている世代（例：Unicode 11.0 まで）に絞り、🪴・🪣・🪑 を入れ替える。(b) 古い OS で □ になることを許容すると明記し、対象 OS の下限（Android・iOS・Windows の版）を書く。あわせて、build-and-test の確認対象の環境を列挙し、「手元で確認できない環境は未確認と記録する」と書く。 | New |
| R-02 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/nfr-requirements/security-requirements.md > NFR7.4 書き換えた保存データで止まらない | 合格の基準が個々の種類の欄の不正（アイコン・色・名前・週・曜日）に限られています。既存の parseGarbageTypes.ts は、種類が21以上・id の重複・addedOrder の重複・1つの曜日に6種類以上・名前に改行・知らない曜日・型の違い（SHAPE_INVALID）も弾いています。これらが要件に書かれていないため、TDD で要件からテストを起こすと抜けます。アイコン記号の照合に、`constructor` や `__proto__` のような名前が通らない（オブジェクトの鍵ではなく Set や配列で照合する）という条件もありません。 | NFR7.4 の基準に、集合としての不正（21種類以上・id と順序の重複・1曜日6種類以上）、改行入りの名前、知らない曜日、型の違い、`__proto__`・`constructor` を icon に入れた保存データを加えてください。確かめ方にも同じ内容を足してください。 | New |
| R-03 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/nfr-requirements/tech-stack-decisions.md > 名前の文字数の数え方・Assumptions & Open Questions | Intl.Segmenter がない環境では「文字列の長さで数える」としています。この方式だと、書記素で20個に収まる名前（組み合わせの絵文字を含むもの）が、読み込み時に UTF-16 の長さで20を超えます。すると CONTENT_INVALID になり、その区分が初期値に戻ります。保存の書き込みとの整合が取れていません。また、tampered な数 MB の名前を読み込み時に書記素で数えると、遅くなる恐れがあります。上限がありません。 | 読み込み時は、先に UTF-16 の長さの粗い上限（例：名前1つにつき 20×十分な倍数）で弾いてから書記素を数える、と決めてください。Segmenter がない環境では、読み込みの判定をゆるめる（長さでは弾かない）か、その環境では書記素で数えた名前を CONTENT_INVALID にしないと書いてください。テストにも加えてください。 | New |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/nfr-requirements/performance-requirements.md > NFR3.5 ページの大きさ | 「使う13個だけを取り込む」の確かめが、CI の大きさの上限（200KB、現状 約79KB）だけです。この上限は余裕が大きすぎて、`import * as` や文字列キーでの動的な取り込みでアイコン集全体が入っても検知されない恐れがあります。既存の icons.ts は名前付きの取り込みですが、U2 でその形を守る条件がありません。 | 名前付きの取り込みだけを使い、`@tabler/icons-react` の全体取り込み・動的取り込みを ESLint で禁止する条件と、取り込んだ数が13個（U1 の5個を含む）であることを確かめる単体テストか、ビルド成果物の確認を NFR3.5 に足してください。 | New |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/nfr-requirements/performance-requirements.md > NFR4.7 読み上げとキーボード | Escape で閉じる・Tab が小窓の外に出ない・後ろの画面を inert にする、を自前で作るとしていますが、確かめ方は「開いたときと閉じたときに指す場所、aria の状態」だけです。自前の閉じ込めは壊れやすいのに、合格の基準に入っていません。 | 確かめ方に、Escape で閉じる、Tab・Shift+Tab が小窓の中だけを回る、後ろの画面が inert になる、を画面の部品のテストで確かめると足してください。 | New |
| R-06 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/nfr-requirements/tech-stack-decisions.md > NFR9.5 通しのテスト・Assumptions & Open Questions | package.json の `test:e2e` は `e2e/u1-walking-skeleton.spec.ts` だけを指しています。U2 の通しのテストを足すには、スクリプトの変更が必要です。それが仮定の1行にとどまっています。また、U2 で CSP（vercel.json）を変えないことは仮定にだけあり、基準になっていません。 | NFR9.5 の確かめ方に、`test:e2e` の対象に U2 のファイルを加えることを明記してください。CSP を変えない（NFR6.2 の値のまま）ことを、通しのテストか公開後の確認で確かめる条件にしてください。 | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| traceability.json の確認（手作業） | NFR1〜NFR10 の10件がすべて対象 ID に対応し、本文の ID（NFR1.3、2.2、3.5〜3.7、4.4〜4.7、5.5〜5.6、6.5、7.4〜7.7、8.2、9.4〜9.6、10.2）とも一致 | 追跡に抜けはない |
| 既存コードの突き合わせ | CSP（vercel.json）は U1 の NFR6.2 の値のまま。U2 の絵文字・線画は CSP に触れない。依存部品の追加もない。parseGarbageTypes.ts は NFR7.4 より広い検査をすでに持つ | U1 との整合に問題はない。NFR7.4 の記述が実装より狭いのが課題（上記 Minor） |
| 検証ツール（コマンド） | この段階に実行する検証コマンドは指定されていないため、実行していない | 判断に影響しない |

### Summary

U1 の条件（CSP、外部読み込みなし、保存データの読み込み、無料の範囲）と矛盾せず、名前による XSS・二度押し・2つのタブ・版を戻したときの互換・外部素材はおおむね測れる基準になっています。実装に進む前に直したいのは、絵文字が古い OS で □ になりうるのに基準が環境任せになっている点（Major 1件）です。READY としますが、この1件は NFR Design の前に決めてください。ほかは Minor で、保存データの検査の網羅、取り込むアイコンの数の確かめ、Segmenter がない環境、小窓のキーボード操作、通しのテストの対象の追加です。
