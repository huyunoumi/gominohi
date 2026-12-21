# Bolt の担当（だれが作るか） — ゴミの日カレンダー

参照：`inception/delivery-planning/bolt-plan.md`、作業単位 `inception/units-generation/unit-of-work.md`、進め方 `inception/practices-discovery/team-practices.md`。

Bolt（ボルト）とは、作業の一部を1回で作りきり、動くものができあがるところまでの、作る1回分のまとまりです。mob（モブ）とは、1つの Bolt を受け持つ担当の集まりです。

このワークフロー（mvp）ではチーム編成の段階を行っていないため、すべての Bolt を AI の開発担当（aidlc-developer-agent）が作ります。本人（ひとり開発）は、各 Bolt の計画の承認、プレビューでの確認、プルリクエストの取り込みを行います。

| Bolt | 作業単位 | 作る担当（mob） | 本人が行うこと |
|---|---|---|---|
| B1 最小版 | U1 u1-walking-skeleton | aidlc-developer-agent | 事前に GitHub と Vercel の準備。作る計画の承認、確認に使うコマンドの選択、プレビューでの確認と承認、取り込み |
| B2 種類のカスタマイズ | U2 u2-type-customization | aidlc-developer-agent | 作る計画の承認、プレビューでの確認と承認、取り込み |
| B3 印刷の仕上げ | U4 u4-print-finish | aidlc-developer-agent | 作る計画の承認、印刷結果の確認と承認、取り込み |
| B4 言語と設定の守り | U3 u3-language-and-safety | aidlc-developer-agent | 作る計画の承認、プレビューでの確認と承認、取り込み |

チームは1つだけなので、チーム間の調整表（Program Board：複数のチームの作業の依存を並べた表）は使いません。

## Assumptions & Open Questions

- [assumption] レビューの承認者は本人だけ（team.md：ひとり開発なので他人の承認は必須にしない）。
