# Project-Level Rules

> Project-specific specialisation and corrections. Loaded after `org.md` and
> `team.md` as strict-additive guidance; contradictions with broader policy
> are rejected. Populated by practices-discovery and the self-learning loop.
>
> Use sparingly: most teams don't need a project layer. Reach for it
> only when this specific project needs stable, durable guidance beyond the
> team practice (for example, package-specific release checks or an additional
> regression suite for a legacy component).

## Way of Working

<!-- Project-specific specialisation. Example: -->
<!-- This monorepo requires package-scoped branch names and a package owner -->
<!-- review in addition to the team's normal merge policy. -->

## Walking Skeleton

<!-- Project-specific specialisation. Example: -->
<!-- The walking skeleton must exercise the legacy service adapter as well -->
<!-- as the new service boundary. -->

## Testing Posture

<!-- Project-specific specialisation. -->

## Guard Policy

<!-- Project-specific. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

<!-- Project-specific specialisation. -->

## Code Style

<!-- Project-specific specialisation. -->

## Tech Stack

<!-- Technology choices locked for this project. -->

## Decided

<!-- Decisions made in earlier stages that should not be re-asked. -->
<!-- Format: DECIDED: [decision] (Stage [slug], [date]) -->

## Scope Overrides

<!-- Custom scope rules for this project. -->

## Forbidden

<!-- Populated by practices-discovery affirmation gate. -->
<!-- Format: NEVER [behavior] (affirmed [date]) -->
<!-- Example: NEVER throw exceptions across service layer boundaries (affirmed 2026-05-17) -->

- NEVER ログイン機能や、利用者のデータを受け取るサーバー・データベースを作らない（出どころ：最初の依頼、制約 C-T1） (affirmed 2026-12-03)

- NEVER 利用者の設定や入力内容を外部へ送信しない（出どころ：最初の依頼「設定はブラウザに保存」、制約 C-T1・C-R2） (affirmed 2026-12-03)

- NEVER 利用状況の計測・アクセス解析の仕組みを入れない（出どころ：feasibility Q6、制約 C-R2） (affirmed 2026-12-03)

- NEVER 住所や名前など、個人を特定できる情報を入力させない（出どころ：feasibility Q6、制約 C-R1） (affirmed 2026-12-03)

- NEVER 認証情報・APIキー・秘密の値をコードに直接書いたり、コミットしたりしない（出どころ：プロジェクト共通の決まり `memory/phases/construction.md` Security、聞き取り Q7） (affirmed 2026-12-03)

- NEVER 本人の実際のメールアドレスでコミットしない（出どころ：聞き取り Q7） (affirmed 2026-12-03)

- NEVER プッシュ済みの履歴を、本人のその時点での明示の了承なしに書き換えない（出どころ：聞き取り Q7） (affirmed 2026-12-03)

- NEVER 他人のフォークからのプルリクエストで動く自動チェックに秘密の値を渡さない（出どころ：聞き取り Q7） (affirmed 2026-12-03)

- NEVER 自動チェック（整形・静的チェック・型チェック・テスト・ビルド）が失敗している変更を `main` に取り込まない（出どころ：聞き取り Q2・Q11） (affirmed 2026-12-03)

- NEVER 有料のサービス・有料プランの機能・独自ドメインを使わない（出どころ：feasibility Q3、制約 C-O4） (affirmed 2026-12-03)

## Mandated

<!-- Populated by practices-discovery affirmation gate. -->
<!-- Format: ALWAYS [behavior] (affirmed [date]) -->
<!-- Example: ALWAYS use Result<T,E> for fallible operations in service layer (affirmed 2026-05-17) -->

- ALWAYS 利用者の設定はその利用者のブラウザ内だけに保存する（出どころ：最初の依頼、制約 C-T1） (affirmed 2026-12-03)

- ALWAYS ソースコードは GitHub で管理し、公開は Vercel で行う（出どころ：最初の依頼、制約 C-T2） (affirmed 2026-12-03)

- ALWAYS 費用は無料の範囲に収める。Vercel は無料プランと vercel.app のアドレスを使い、無料プランの利用条件を守る（出どころ：feasibility Q3、制約 C-O4） (affirmed 2026-12-03)

- ALWAYS アイコンなどの素材は使用許諾に問題のないものだけを使い、素材の出どころを記録する（出どころ：一般公開すること、制約 C-R3） (affirmed 2026-12-03)

- ALWAYS コミットの作者名は GitHub のハンドル名、メールアドレスは GitHub の公開用アドレス（noreply）にする（出どころ：聞き取り Q7） (affirmed 2026-12-03)

## Corrections

<!-- Project-specific corrections from human feedback. -->
<!-- Format: NEVER/ALWAYS [behavior] (learned [date]) -->
