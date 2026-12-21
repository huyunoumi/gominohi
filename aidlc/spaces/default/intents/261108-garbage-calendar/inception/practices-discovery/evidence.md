# 調べたことと根拠 — ゴミの日カレンダー

> リード（aidlc-pipeline-deploy-agent）がまとめました。今回は協力役（quality / developer / devsecops）なしでリードひとりで作業しています。

## 調べたもの

| 対象 | 分かったこと |
|------|--------------|
| git の履歴（`main`、コミット `a9dbb76`） | コミットは「Initial commit」と「AI-DLCのセットアップ」の2つだけ。ブランチは `main` のみ |
| リポジトリの中身 | AI-DLC の設定（`.claude/`、`aidlc/`）だけで、アプリのコード・パッケージ設定・CI 設定（`.github/workflows/` など）・整形や静的チェックの設定・Vercel の設定はない |
| `aidlc/spaces/default/memory/org.md` の5つの節 | 既定値として読んだ（トランクベース・`main` へスカッシュマージ／最小版を先に作るかは対象範囲で決まる／test-after・`mvp` は行カバレッジ 80% と取り込み前の CI／取り込みでステージングへ公開・本番は手動承認／リポジトリの整形・静的チェック設定に従う） |
| `aidlc/spaces/default/memory/team.md` | 5つの節すべて空。前回の確定内容はない（初回） |
| `aidlc/spaces/default/memory/project.md` | 空。プロジェクト固有の決まりはまだない |
| `aidlc/spaces/default/memory/phases/construction.md` | 秘密の値をコードに書かない、入力の検証、テストは正常系と2つ以上の異常系・境界 |
| `ideation/feasibility/constraint-register.md` | 技術・進め方・プライバシー・範囲の制約（C-T1〜C-T6、C-O1〜C-O4、C-R1〜C-R3、C-S1〜C-S3） |
| `aidlc-state.md` | 対象範囲 `mvp`、新規プロジェクト、Test Strategy は Standard、Construction は作業単位ごと・順番に実行、協力役なし |
| `.claude/knowledge/aidlc-pipeline-deploy-agent/branching-strategies.md` | Q1 の答え（プルリクエスト経由・通常のマージ）は GitHub Flow に当たり、Bolt の取り込みは `--base main --target main --strategy merge` になる |

## 前から分かっていたこと（本人の決定）

- ソース管理は GitHub、公開は Vercel（無料プラン・vercel.app のアドレス）
- 開発・判断は本人ひとり、ほかの作業と並行、初版はおよそ1か月、価値の高い順に作る
- 設定はブラウザにだけ保存し、ログイン・サーバーなし、計測なし、個人情報なし
- 使う技術（言語・枠組み・ライブラリ）はまだ決まっていない。成果物に出てくる道具の名前は例として扱う

## 聞き取りで決まったこと

| 問 | 答え | 反映先 |
|----|------|--------|
| Q1 | B：作業ごとに短いブランチ → プルリクエスト → `main` へ通常のマージ（スカッシュはしない）。`org.md` の既定（スカッシュ）から変更 | Way of Working |
| Q2 | A：自動チェックが通らない変更は取り込めないようにする（ブランチ保護） | Way of Working、Testing Posture、`discovered-rules.md` |
| Q3 | A：最初に端から端まで動く最小版を作る（初期値の種類とルール、曜日カレンダー、ブラウザ保存、印刷用一覧、Vercel のプレビューで開ける） | Walking Skeleton |
| Q4 | B：TDD（先に失敗するテストを書き、通るまで実装し、整理する）。`org.md` の既定（test-after）から変更 | Testing Posture |
| Q5 | B：処理（ルール判定・保存など）で行カバレッジ 80% 以上。画面の部品は下限の対象外 | Testing Posture |
| Q6 | A：ブラウザを自動で動かす通しのテストを初版から入れる（主な流れ1〜2本：設定 → 保存 → 印刷用一覧） | Testing Posture |
| Q7 | X → 追加の確認で確定：リポジトリは公開。コミットの作者名はハンドル名、メールは GitHub の公開用アドレス（noreply）。公開前に既存2コミットの作者名・アドレスを書き換える（実行時に本人の明示の了承を得る）。秘密の値の検出・プッシュ時の保護と、依存部品の弱点の通知を有効にする。フォークからのプルリクエストの自動チェックに秘密の値を渡さない | Way of Working、`discovered-rules.md` |
| Q8 | A：プルリクエストごとにプレビューへ自動公開、`main` への取り込みで本番へ自動公開。取り込みを本番公開の承認とみなす。`org.md` の既定（本番は別途の手動承認）を、ひとり開発向けに読み替え | Deployment |
| Q9 | B：Vercel で直前の公開版を本番に戻す。公開後にページが開けるかを自動で確かめる簡単な仕組みを入れる | Deployment |
| Q10 | A：初版で `v1.0.0` のタグ、以後は公開ごとに上げる | Deployment |
| Q11 | A：自動整形・静的チェック・厳しめの型チェックを入れ、失敗したら取り込みを止める | Code Style、`discovered-rules.md` |
| Q12 | C：収益化は未定 | Deployment（下の「まだ分からないこと」） |

まとめ（Consolidated Summary）は本人が「Looks correct」で確認済みです。

## 推測にもとづく補足（本人の答えの範囲内での具体化）

- 道具の名前（Vitest、React Testing Library、Playwright、Prettier、ESLint、TypeScript の `strict` など）は例として書いただけで、決定ではありません。技術の選定に合わせて決めます。
- 公開後の自動確認（Q9）は、失敗したら直前の版に戻す手順の合図として使う形で書きました。

## まだ分からないこと

- **収益化（Q12）**：未定。Vercel の Hobby プランは個人の非商用利用が条件のため、広告や有料機能を入れる場合は、その時点でプランを見直す必要があります。`discovered-rules.md` の「無料の範囲に収める」「有料プランの機能を使わない」とも関わるため、収益化を決めたときにはこれらの決まりも見直します。
- **既存コミットの書き換え（Q7）**：方針は決まっていますが、実行の時期と最終的な了承は、公開する時点で本人に確認します。
- **技術の選定**：言語・枠組み・テストや整形の道具は未定で、後の設計段階で決めます。
