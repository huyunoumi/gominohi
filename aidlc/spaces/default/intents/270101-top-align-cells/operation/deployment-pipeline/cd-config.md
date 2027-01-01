# 公開の流れの設定（GOM-2：曜日カレンダーのゴミの表示をそろえる）

この変更で、公開の流れの設定は**何も変えません**。いまある仕組みをそのまま使います。

## いまある仕組み
| しくみ | ファイル・設定 | 役わり |
| --- | --- | --- |
| CI のチェック | `.github/workflows/ci.yml`（ジョブ `checks`） | プルリクエストごとに、整形・静的チェック・型チェック・単体テスト・カバレッジ・ビルド・大きさ・通しのテストを動かす。`develop` と `main` の保護（Rulesets）で、通らないと取り込めない |
| プレビューの公開 | Vercel と GitHub の連携 | プルリクエストごとにプレビューの URL を作る（確認用の環境） |
| 本番の公開 | Vercel と GitHub の連携、`vercel.json` | `main` に取り込むと本番（https://gominohi.vercel.app/）へ自動で公開する |
| 公開後の確認 | `.github/workflows/post-deploy.yml`、`scripts/post-deploy-check.mjs` | `main` へのプッシュで動き、本番がこのコミットの版になったか・ページが開けるかを確かめる |

## 今回の範囲（Q5 の答え）
- 本人の答え：「developに入れておくだけでOK」
- `feature/top-align-cells` から `develop` へプルリクエストを作り、CI の `checks` とプレビューが通ったら、通常のマージで `develop` に取り込みます。
- `main` への取り込み・本番への公開・版の番号とタグは、今回は行いません。`release/vX.Y.Z` を切るときに本人が決めます。

## 秘密の値
- 公開の流れに秘密の値は使いません。`PRODUCTION_URL` はリポジトリの変数で、秘密の値ではありません。
