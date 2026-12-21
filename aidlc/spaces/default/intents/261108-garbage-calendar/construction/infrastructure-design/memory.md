<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs. Add observations at the review step, not by editing here directly.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->

- 2026-12-20T12:00:00Z — U1 の Infrastructure Design：Q1 A（本番の定期確認は入れない）、Q2 A（Dependabot の版の更新は月1回まとめて）。まとめ Looks correct。公開後の確認は版ごとのアドレスではなく本番の決まったアドレス（リポジトリの変数 PRODUCTION_URL）を開くことにした。版ごとのアドレスは Vercel の保護の設定でログインが要ることがあるため。稼働率の数字は置かない（無料プランに約束がなく、定期確認もないため）

- 2026-12-20T12:20:00Z — レビュー READY（Major 2、Minor 3）。直した：公開後の確認はページに埋め込んだ版のコミットが公開した版と合うまで待つ（最大5分）、比べる CSP はその版の vercel.json、手で動かすときは expected_sha を入れる、失敗は本人に割り当てた課題で知らせる、NFR5.2 を対応表に追加、フォークの実行は本人の承認が要る設定、弱点の検査で他のプルリクエストが止まるのは意図した動き

- 2026-12-20T10:53:00Z — U2 の Infrastructure Design：公開の仕組みは U1 のままで質問なし。CI の各段階が確かめる中身（ESLint の取り込みの禁止、型の表、U2 の通しのテストを test:e2e に足す）と、保存の値を変える版の公開前の互換の確かめの手順だけを足した。vercel.json は変えない

- 2026-12-20T11:05:00Z — U2 の Infrastructure Design レビュー READY（Minor 5）を受けて直した：traceability に NFR7.6・NFR3.4、戻し方の手順をデプロイごとの URL・保存の値の手での写し・保存し直して項目が残るかの確かめにした、戻し先での確かめは人の手順でブランチ保護では強制できないと明記しプルリクエストのひな形に確認欄、速さの確かめを CI の合否と手での目安に分けた、ESLint は既存の no-restricted-syntax の配列に追記（別ブロックだと U1 の禁止が消える）
- [u4-print-finish] 公開の仕組みは U1 のまま（vercel.json・保存の形は変えない）。CI は段階5と9の中身を足すだけ。実機の印刷は手順書とプルリクエストのひな形の確認欄で扱う。
- [u3-language-and-safety] test:e2e を playwright test（e2e/ の全体）にし、playwright.config.ts の既定 locale を ja-JP、test-setup.ts で navigator.languages を ja-JP に固定する方針にした（U3 でブラウザの言語を読むため、既存のテストが英語にならないように）。
