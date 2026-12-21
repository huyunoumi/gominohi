# 見守りの仕組み（monitoring-design） — U3 言語と設定の守り（u3-language-and-safety）

参照：
- U1 の見守り `construction/u1-walking-skeleton/infrastructure-design/monitoring-design.md`
  - 利用者のブラウザで起きたことは集めず、公開後の確認だけを行う。U3 でもそのまま使う
- U3 の作り `construction/u3-language-and-safety/nfr-design/security-design.md`（記録に設定の中身を出さない、NFR5.11）
- 決まり `project.md`（計測・アクセス解析を入れない）

U3 で見守りの仕組みは増えません。利用状況の計測は入れない決まり（project.md）なので、次のことも集めません。
- 言語の選ばれ方
- 読み込めなかった回数
- 最初の状態に戻した回数

壊れた保存内容に出会った利用者には、画面の警告のカードで知らせます。開発者が気づく手段は、CI のテストと、本人の画面での確かめです。

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| ページの大きさ（圧縮後） | CI の大きさの確かめ（npm run size） | 200KB を超えたら失敗 | U3 で依存部品を足さないことを守る（NFR3.12） |
| 行カバレッジ（決まり・保存・文言の層） | CI の Vitest のカバレッジ | 80% 未満で失敗 | 言語の判定・切り替え、守りの状態をテストで守る（NFR9.10） |
| 通しのテストの成否（Chromium・WebKit） | CI の Playwright | 1つでも失敗で失敗 | 言語、壊れた内容の守り、新しい版、保存できない環境、最初の状態に戻す（NFR9.11） |
| 起動からの書き込みの回数（テストの中だけ） | CI の画面の部品のテスト | 1回でもあれば失敗 | 壊れた内容を開いただけで消さない（NFR7.11） |

## Alerts

| Alert | Condition | Severity | Response |
|---|---|---|---|
| CI の失敗 | 上の Metrics のどれかが失敗 | 取り込み不可 | ブランチ保護で `main` に入らない。直してから取り込む |
| 公開後の確認の失敗 | U1 のまま（応答・タイトル・CSP） | 本番の問題 | U1 の戻し方で直前の版に戻す |

## 記録（コンソール）

- U1 と同じく、うまくいかなかったときだけ、理由の記号と補足（区分の名前・エラーの名前）を利用者のブラウザのコンソールに出します。外へは送りません。
- 種類の名前・タイトル・保存内容の文字は出しません（NFR5.11）。

## Assumptions & Open Questions

- [assumption] 壊れた保存内容は、利用者が手で書き換えたときや、ブラウザの不具合のときにしか起きない、まれなこととみなす。そのため、集計の仕組みは置かない。
