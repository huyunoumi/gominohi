# 公開の流れについての質問（GOM-2：曜日カレンダーのゴミの表示をそろえる）

Q1〜Q4 は、チームの決まり（`team.md` の Deployment・Way of Working）ですでに決まっているので、その答えを書き写しました。あらためて決める必要があるのは Q5 だけです。

## Q1. 公開のやり方（一度に切り替えるか、少しずつか）
A. Vercel が新しい版を作り終えた時点で、一度に切り替える（Vercel の標準）
B. 一部の利用者から少しずつ切り替える（カナリア）
X. Other (please specify)

[Answer]: A（`team.md` Deployment：Vercel の無料プランを使い、`main` に取り込んだら本番へ自動で公開する。少しずつ切り替える仕組みは有料のため使わない）

## Q2. 確認用の環境から本番へ進める条件
A. `feature/top-align-cells` から `develop` へプルリクエストを作り、Vercel のプレビューと CI の `checks` で確かめて、通常のマージで `develop` に取り込む。本番へは、`release/vX.Y.Z` を経て `main` に取り込んだときに公開する
B. 確認用の環境を別に用意する
X. Other (please specify)

[Answer]: A（`team.md` Way of Working の git flow、Deployment Q8）

## Q3. 本番公開の承認
A. 本人がプルリクエストを `main` に取り込む操作を、本番公開の承認とみなす
B. 取り込みのあとに、別の手動の承認を置く
X. Other (please specify)

[Answer]: A（`team.md` Deployment Q8。`main` への取り込みは、本人がよいと言ったときだけ行う）

## Q4. 戻し方と機能の切り替えスイッチ
A. Vercel で直前の公開版を本番に戻す。機能の切り替えスイッチは使わない
B. 機能の切り替えスイッチを入れて、画面の変更を切り替えられるようにする
X. Other (please specify)

[Answer]: A（`team.md` Deployment Q9。保存の形は変えていないので、前の版に戻しても保存データはそのまま読めます）

## Q5. 版の番号（どの公開に入れるか）
GOM-1（追加ボタンを1つにする）は `v1.1.0` として公開する予定で、本人の指示で `main` への取り込みを待っています（「まだ修正したい他のタスクがあるため、今回はv1.1.0でいいがmainへのプッシュは待って欲しい。」）。GOM-2 もまだ `main` に出ていない変更です。

A. GOM-2 も `v1.1.0` に入れる。GOM-1 と一緒に `release/v1.1.0` で `main` に出す。`main` への取り込みは、引き続き本人がよいと言うまで待つ
B. GOM-1 を `v1.1.0`、GOM-2 を `v1.2.0` として、別々に公開する
X. Other (please specify)

[Answer]: X — 本人の答え：「developに入れておくだけでOK」
→ 今回は `develop` に取り込むところまでとします。どの版（`v1.1.0` か `v1.2.0` か）に入れるかは決めず、`release/vX.Y.Z` を切って `main` に出すときに、本人が決めます。タグも付けません。
