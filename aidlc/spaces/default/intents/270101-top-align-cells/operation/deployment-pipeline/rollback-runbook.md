# 戻し方の手順（GOM-2：曜日カレンダーのゴミの表示をそろえる）

## 戻すきっかけ
- `develop` に取り込んだあとで、画面の崩れ（ゴミの名前が切れる、列や印刷の表がはみ出す、印刷が2ページになる）が見つかったとき
- 本番に出したあと、公開後の確認（GitHub Actions の「Post-deploy check」）が失敗したとき、または本番の画面が表示されないとき

## 戻し方 1：`develop` に取り込んだだけのとき（今回の範囲）
1. GitHub で、GOM-2 を取り込んだマージコミットの「Revert」を押し、戻すためのプルリクエストを作る（または `git revert -m 1 <マージコミット>` を別のブランチで行う）。
2. CI の `checks` が通ることを確かめ、`develop` に取り込む。
3. 本番には出ていないので、利用者への影響はありません。

## 戻し方 2：本番に出したあと（Vercel で直前の版に戻す）
1. Vercel のダッシュボードでプロジェクト `gominohi` を開き、「Deployments」を開く。
2. 今回の公開より前の、本番だった版（Production）を選ぶ。
3. 「…」メニューの「Promote to Production」（または「Instant Rollback」）を押す。
4. https://gominohi.vercel.app/ を開き直し、前の見た目に戻ったことを確かめる。
5. 必要なら、GitHub Actions の「Post-deploy check」を手で動かして（workflow_dispatch）確かめる。

## 保存データ
- 保存の形（`gominohi-calendar:settings`、`schemaVersion` 1）は変えていません。そのため、前の版に戻しても、利用者の保存データはそのまま読めます。
- サーバーやデータベースはないので、データを戻す作業は要りません。

## 戻したあと
- 原因を調べて直すプルリクエストを作り、CI とプレビューで確かめてから、あらためて取り込みます。
