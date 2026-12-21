# 外の準備と依存（本人が行う準備） — ゴミの日カレンダー

参照：`inception/delivery-planning/bolt-plan.md`、進め方 `inception/practices-discovery/team-practices.md`、約束 `inception/contract-design/contract-summary.md`、回答 `inception/delivery-planning/delivery-planning-questions.md`（Q4：A）。

Bolt（ボルト）とは、作業の一部を1回で作りきり、動くものができあがるところまでの、作る1回分のまとまりです。

このサービスは外部の API やデータを使わず、作る作業は AI の中で完結します。外の依存は、本人のアカウントで行う準備だけです。

| 準備 | 行う人 | かかる時間の目安 | 止まる Bolt | 遅れたとき |
|---|---|---|---|---|
| GitHub に公開リポジトリを作り、secret scanning・プッシュ時の保護・依存部品の弱点の通知を有効にする | 本人 | 30分ほど | B1（CI とプレビュー） | 手元で作り、テストを手元で動かして進める。完了の条件の「プレビューで開ける」は準備のあとに確かめる |
| `main` のブランチ保護（自動チェックがすべて通ったものだけ取り込む） | 本人 | 10分ほど（CI の設定ができたあと） | B1 の取り込み | 取り込みを待つ |
| 既存の2つのコミットの作者名・メールアドレスの書き換え | 本人の了承のうえで実行 | 10分ほど | 公開リポジトリへの最初のプッシュ | 了承をいただくまでプッシュしない |
| Vercel（無料プラン）と GitHub の連携 | 本人 | 15分ほど | B1（プレビュー） | GitHub の準備と同じ |

- 秘密の値（認証情報・API キー）はコードに書かず、コミットしない。他人のフォークからのプルリクエストで動く自動チェックには渡さない（project.md）。
- 費用は無料の範囲（GitHub・Vercel の無料プラン、vercel.app のアドレス）。

## Assumptions & Open Questions

- [assumption] かかる時間は目安で、アカウントがすでにある前提。
