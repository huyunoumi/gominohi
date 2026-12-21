# 自動チェックの流れ（CI Pipeline） — 確認事項

前提（いずれも承認済み）：
- 進め方 `team.md`（Way of Working・Testing Posture・Deployment・Code Style）と `project.md` の決まり
- U1〜U4 の公開の仕組みの設計 `construction/*/infrastructure-design/cicd-pipeline.md`
- ビルドとテストの結果 `construction/build-and-test/`
- すでにあるファイル：`.github/workflows/ci.yml`・`.github/workflows/post-deploy.yml`・`.github/dependabot.yml`・`.github/pull_request_template.md`・`docs/deployment.md`

この段階の聞き取りの項目は、どれもこれまでに決まっています。

| 項目 | 決まっている内容 | 出どころ |
| --- | --- | --- |
| CI の道具 | GitHub Actions（公開リポジトリなので無料の範囲） | team.md Way of Working、project.md（GitHub で管理） |
| ブランチの進め方 | GitHub Flow。`main` の1本だけ。作業ごとに短いブランチ → プルリクエスト → 通常のマージ。`main` への直接プッシュは禁止 | team.md Way of Working（Q1・Q2） |
| 取り込みの前の条件（品質の関門） | 整形・静的チェック・型チェック・テスト（行カバレッジ 80% 以上を含む）・ビルド・大きさ・弱点の検査・通しのテストがすべて通ること。ひとつでも失敗したら取り込めない。レビューの承認は必須にしない | team.md（Q2・Q11）、project.md の決まり |
| 作ったものの置き場 | 置き場は使わない。Vercel が GitHub から直接ビルドして公開する（プレビューと本番） | team.md Deployment（Q8） |
| 秘密の値 | 使わない。他人のフォークからのプルリクエストにも渡さない（`pull_request_target` は使わない） | team.md（Q7）、project.md の決まり |
| 依存部品の更新 | Dependabot。弱点の通知と、弱点を直す版は見つかりしだい。ふつうの版の更新は月に1回、まとめて1つ | U1 の infrastructure-specification（Q2：A） |

新しく聞くことはありません。この段階では、今の仕組みが上の決まりと Build and Test の結果に合っているかを確かめて、記録します。
