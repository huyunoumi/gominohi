# 公開の記録（GOM-2）

日付：2027-01-01

## 行ったこと
| 順 | 内容 | 結果 |
| --- | --- | --- |
| 1 | `feature/top-align-cells`（`origin/develop` の `bb82b6c` から）にコミット | `2ec7dbd`「曜日カレンダーのゴミの表示を上と横でそろえる（GOM-2）」、38ファイル。作者 `huyunoumi <29330077+huyunoumi@users.noreply.github.com>` |
| 2 | `origin` へプッシュ | `feature/top-align-cells` を新しく作成 |
| 3 | `develop` へのプルリクエストを作成 | #11 https://github.com/huyunoumi/gominohi/pull/11 |
| 4 | CI の `checks` | 成功（2分21秒） |
| 5 | Vercel のプレビュー | 成功。https://gominohi-git-feature-top-align-cells-huyunoumis-projects.vercel.app |

## 行っていないこと
- `develop` への取り込み：本人の指示は「PRを作成してください」までのため、本人が決めます。取り込み方は通常のマージ（マージコミットを作る）です。
- `main` への取り込み・本番への公開・版の番号とタグ：Deployment Pipeline の Q5 のとおり、今回は行いません。

## コミットに入れたもの
- コードとテスト：`src/ui/TypeBadge.tsx`・`src/ui/PrintSheet.tsx`・`src/styles/app.css`・`src/ui/TypeBadge.test.tsx`・`src/ui/PrintSheet.test.tsx`・`src/ui/WeekdayCalendar.test.tsx`・`e2e/u5-alignment.spec.ts`
- AI-DLC の記録：`aidlc/spaces/default/intents/270101-top-align-cells/`、CodeKB（`aidlc/spaces/default/codekb/gominohi/`）の更新、`intents.json`、GOM-1 の監査の記録
- 本人の実際のメールアドレスや秘密の値が含まれていないことを確かめました。
