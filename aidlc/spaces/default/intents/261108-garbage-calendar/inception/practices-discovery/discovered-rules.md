# 守るべき決まり — ゴミの日カレンダー

> 本人がはっきり述べた、動かせない制約だけを載せています。出どころは ideation の記録（`ideation/feasibility/constraint-register.md` など）、プロジェクト共通の決まり（`memory/phases/construction.md` の Security）、そして今回の聞き取り（`practices-discovery-questions.md`）です。
> それ以外の進め方（ブランチ・テスト・公開の方法など）は `team-practices.md` に置いています。

## Mandated

- ALWAYS 利用者の設定はその利用者のブラウザ内だけに保存する（出どころ：最初の依頼、制約 C-T1）
- ALWAYS ソースコードは GitHub で管理し、公開は Vercel で行う（出どころ：最初の依頼、制約 C-T2）
- ALWAYS 費用は無料の範囲に収める。Vercel は無料プランと vercel.app のアドレスを使い、無料プランの利用条件を守る（出どころ：feasibility Q3、制約 C-O4）
- ALWAYS アイコンなどの素材は使用許諾に問題のないものだけを使い、素材の出どころを記録する（出どころ：一般公開すること、制約 C-R3）
- ALWAYS コミットの作者名は GitHub のハンドル名、メールアドレスは GitHub の公開用アドレス（noreply）にする（出どころ：聞き取り Q7）

## Forbidden

- NEVER ログイン機能や、利用者のデータを受け取るサーバー・データベースを作らない（出どころ：最初の依頼、制約 C-T1）
- NEVER 利用者の設定や入力内容を外部へ送信しない（出どころ：最初の依頼「設定はブラウザに保存」、制約 C-T1・C-R2）
- NEVER 利用状況の計測・アクセス解析の仕組みを入れない（出どころ：feasibility Q6、制約 C-R2）
- NEVER 住所や名前など、個人を特定できる情報を入力させない（出どころ：feasibility Q6、制約 C-R1）
- NEVER 認証情報・APIキー・秘密の値をコードに直接書いたり、コミットしたりしない（出どころ：プロジェクト共通の決まり `memory/phases/construction.md` Security、聞き取り Q7）
- NEVER 本人の実際のメールアドレスでコミットしない（出どころ：聞き取り Q7）
- NEVER プッシュ済みの履歴を、本人のその時点での明示の了承なしに書き換えない（出どころ：聞き取り Q7）
- NEVER 他人のフォークからのプルリクエストで動く自動チェックに秘密の値を渡さない（出どころ：聞き取り Q7）
- NEVER 自動チェック（整形・静的チェック・型チェック・テスト・ビルド）が失敗している変更を `main` に取り込まない（出どころ：聞き取り Q2・Q11）
- NEVER 有料のサービス・有料プランの機能・独自ドメインを使わない（出どころ：feasibility Q3、制約 C-O4）
