# 戻し方の手順（GOM-1：追加ボタンを1つにする）

## 戻すきっかけ
- 公開後の確認（GitHub Actions の「Post-deploy check」）が失敗したとき
- 本番で、追加ボタンが出ない・押せない・追加の画面が開かないなど、ゴミの種類を追加できないとき
- 本番の画面が表示されないとき

## 戻し方（Vercel で直前の版に戻す）
1. Vercel のダッシュボードでプロジェクト `gominohi` を開き、「Deployments」を開く。
2. 今回の公開より前の、本番だった版（Production）を選ぶ。
3. 「…」メニューの「Promote to Production」（または「Instant Rollback」）を押す。
4. https://gominohi.vercel.app/ を開き直し、前の画面（曜日ごとの［＋］）に戻ったことを確かめる。
5. 必要なら、GitHub Actions の「Post-deploy check」を手で動かして（workflow_dispatch）確かめる。

## 保存データ
- 保存の形（`gominohi-calendar:settings`、`schemaVersion` 1）は変えていません。そのため、前の版に戻しても、利用者の保存データはそのまま読めます。
- サーバーやデータベースはないので、データを戻す作業は要りません。

## 戻したあと
- 原因を調べて直すプルリクエストを作り、CI とプレビューで確かめてから、あらためて取り込みます。
- タグ `v1.1.0` をすでに付けていた場合は、消さずに残します。直した版には `v1.1.1` を付けます。
