# Team-Level Rules

> This team's affirmed practices and corrections. Loaded after `org.md` as
> strict-additive guidance; contradictions with broader policy are rejected.
> Populated by the practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

- ブランチ運用は git flow です。長く残るブランチは `main`（本番に出した版）と `develop`（次の公開に向けて変更を集める）の2本です。（2027-01-01 に本人の指示で GitHub Flow から変更。もとは Q1）
- 作業（変更）ごとに `develop` から `feature/<名前>` を切り、GitHub のプルリクエストを経て `develop` に取り込みます。取り込みは**通常のマージ**（マージコミットを作り、作業中のコミットを履歴にそのまま残す）で、スカッシュマージは使いません。（Q1）
- 公開するときは、`develop` から `release/vX.Y.Z` を切り、版の番号（`package.json` の `version`）をそろえてから、プルリクエストで `main` に取り込みます。取り込んだら `main` のそのコミットに `vX.Y.Z` のタグを付け、`main` を `develop` に取り込み直します。`main` への取り込みは、本人がよいと言ったときだけ行います。
- 本番の急ぎの直しは、`main` から `hotfix/vX.Y.Z` を切り、`main` に取り込んでタグを付けたあと、`develop` にも取り込みます。
- AI-DLC が Construction で作る作業単位（Bolt）のブランチも同じ扱いです。ベースも取り込み先も `develop`、取り込み方は通常のマージ（`--strategy merge`）です。
- `main` と `develop` にはブランチ保護（Rulesets）をかけ、自動チェック（整形・静的チェック・厳しめの型チェック・テスト・ビルド）がすべて通ったプルリクエストだけを取り込めるようにします。どちらにも直接プッシュはしません。ひとり開発なので他人のレビュー承認は必須にせず、自分で差分とチェック結果を見てから取り込みます。（Q2・Q11）
- リポジトリは GitHub で**公開**します。コミットの作者名は GitHub のハンドル名、メールアドレスは GitHub の公開用アドレス（noreply）にします。（Q7）
- 公開する前に、既存の2つのコミット（「Initial commit」「AI-DLCのセットアップ」）の作者名・メールアドレスを同じ形に書き換えます。これはプッシュ済みの履歴を書き換える操作なので、実行するその時点で本人にあらためて確認し、明示の了承を得てから行います。（Q7）
- 公開リポジトリとして、秘密の値の検出（secret scanning とプッシュ時の保護）と、依存部品の弱点の通知を有効にします。他人のフォークからのプルリクエストで動く自動チェックには、秘密の値を渡しません。（Q7）
- 自分で頼んだコミットは、今いるブランチにそのまま入ります。AI-DLC がブランチを作るのは、頼んだときか、ここに書いた進め方に従うときだけです。

## Walking Skeleton

- このプロジェクトでは、**必ず最初に「端から端まで動く最小版」を作ります**。（Q3）
- 最小版の範囲：初期値のごみの種類と収集ルールを持ち、曜日カレンダー画面に表示し、ブラウザに保存して再表示でき、印刷用の曜日ルール一覧を出せて、Vercel のプレビューで実際に開ける状態。（Q3）
- 最小版を本人が実際の画面で確認・承認してから、残りの機能（種類の追加・削除、名前・アイコン・色の変更、第1〜第5週のルール、PDF 化の仕上げなど）を価値の高い順に足していきます。
- 最小版の動作確認に使うコマンド（例：本番用ビルドを作って起動し、主要画面が表示されることを確かめるコマンドや、ブラウザを動かす通しのテスト）は、Construction の時点で本人に選んでもらいます。

## Testing Posture

- **Methodology**: tdd
- **Methodology evidence**: 聞き取りの Q4 で本人が B（先にテストを書き、それを通すように作る：TDD）を選びました。`org.md` の既定（test-after）より厳しい進め方として確定します。
- **Ordering**: テストできる層（例：収集ルールの判定ロジック、ブラウザ保存の読み書き、画面部品）ごとに、まず失敗するテストを書き、次にそのテストが通るまで実装し、通ったら整理（リファクタリング）してから次に進みます。
- カバレッジの下限：処理（収集ルールの判定、ブラウザ保存の読み書きなど）について行カバレッジ 80% 以上とし、`main` への取り込み前に CI で確かめます。画面の部品はこの下限の対象外です（テストは書くが、数値の条件にはしない）。（Q5）
- ブラウザを自動で動かす通しのテスト（例：Playwright）を初版から入れます。対象は主な流れ1〜2本（設定 → 保存 → 印刷用の一覧）です。（Q6）
- 自動チェック（整形・静的チェック・厳しめの型チェック・テスト・ビルド）はプルリクエストごとに CI で実行し、1つでも失敗したら取り込めません。（Q2・Q11）
- 重点：曜日 × 毎週／第1〜第5週のルール判定と、ブラウザ保存（壊れたデータや古い形式のデータの読み込みを含む）は、正常系に加えて異常系・境界のテストを必ず書きます。
- テストの道具（単体テスト・画面部品のテストの道具）は、技術の選定に合わせて決めます。例：Vitest、React Testing Library。
- テスト量と種類は、このワークフローの Test Strategy（Standard）に従います。上の下限はそれに追加されるもので、置き換えるものではありません。

## Guard Policy

<!-- Affirmed by the team. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless project.md or the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

- 公開先は Vercel の無料プラン（Hobby、vercel.app のアドレス）です。有料機能や独自ドメインは使いません。
- GitHub と Vercel を連携し、プルリクエストごとに Vercel のプレビュー環境へ自動で公開します。これを確認用の環境（ステージング相当）として使います。（Q8）
- `main` に取り込んだら、本番（公開版）へ自動で公開します。ひとり開発のため、プルリクエストを `main` に取り込む操作そのものを本人による本番公開の承認とみなし、別の手動承認の手順は置きません。（Q8）
- 戻し方：問題が出たら、Vercel で直前の公開版を本番に戻します（以前のデプロイを本番に昇格させる操作）。サーバーやデータベースがないため、データの戻しは不要です。ただし、ブラウザ保存の形式を変えた場合は、古い版に戻しても保存データを読めるかを事前に確かめます。（Q9）
- 公開後の確認：本番公開のあとに、公開されたページが開けるかを自動で確かめる簡単な仕組みを入れます。失敗したら上の手順で直前の版に戻します。（Q9）
- 版の番号：初版の公開時に `v1.0.0` のタグを付け、以後は公開ごとに番号を上げます。（Q10）
- 収益化はまだ決めていません。Vercel の Hobby プランは個人の非商用利用が条件なので、広告や有料機能などで収益化する場合は、その時点で Vercel のプランを見直します。（Q12）

## Code Style

- 自動整形、静的チェック（よくある書き間違いの検出）、厳しめの型チェックを入れ、どれかが失敗したら取り込みを止めます。設定ファイルはリポジトリの直下に置き、CI で実行します。（Q11）
- 具体的な道具は技術の選定に合わせて決めます。例：整形に Prettier、静的チェックに ESLint、型チェックに TypeScript の厳格モード（`strict`）。
- 名前の付け方は、使う言語の慣習に従います。プロジェクト独自の改名ルールは設けません。
- コード上の提案は、まずリポジトリの整形・静的チェックの設定を確認し、それで足りない点だけに出します。
## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
