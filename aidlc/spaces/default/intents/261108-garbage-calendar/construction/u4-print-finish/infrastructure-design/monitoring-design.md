# 見守りの仕組み（monitoring-design） — U4 印刷の仕上げ（u4-print-finish）

参照：
- U1 の見守り `construction/u1-walking-skeleton/infrastructure-design/monitoring-design.md`
  - 利用者のブラウザで起きたことは集めず、公開後の確認だけを行う。U4 でもそのまま使う
- U4 の作り `construction/u4-print-finish/nfr-design/security-design.md`（記録にタイトルを出さない、NFR5.9）
- 決まり `project.md`（計測・アクセス解析を入れない）

U4 で見守りの仕組みは増えません。利用状況の計測は入れない決まり（project.md）なので、印刷の回数やタイトルの使われ方も集めません。確かめは、CI・公開後の確認・実機の印刷の手順で行います。

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| ページの大きさ（圧縮後） | CI の大きさの確かめ（npm run size） | 200KB を超えたら失敗 | U4 で依存部品を足さないことを守る（NFR3.10） |
| 行カバレッジ（決まり・保存・文言の層） | CI の Vitest のカバレッジ | 80% 未満で失敗 | タイトルの整え・確かめ・持ち主の処理をテストで守る（NFR9.7） |
| 通しのテストの成否（Chromium・WebKit） | CI の Playwright | 1つでも失敗で失敗 | 1枚に収まること、幅、外への通信0件、文字として出ること（NFR1.4・NFR2.3・NFR5.8・NFR6.6） |
| 実機の印刷の確かめの結果 | プルリクエストの本文（手の手順） | 「未確認」の環境が残れば、本人が取り込むかを決める | 自動では確かめられない実機の印刷（NFR1.4） |

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| CI の失敗 | プルリクエストの自動チェックのどれかが失敗 | 取り込みを止める | GitHub のプルリクエストの画面（本人） |
| 公開後の確認の失敗 | U1 の公開後の確認（応答・見出し・CSP の値）が失敗 | 本番に問題あり（直前の版に戻す） | 本人に割り当てた GitHub の課題（U1 のまま） |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| 本番の公開後の確認の成功 | 公開ごとに成功する（失敗したら直前の版に戻す） | 公開ごと |

U4 で新しい SLI は足しません。利用者の端末での計測はしません。速さの確かめは、CI の画面の部品のテストで行います。

- 1文字入れた直後に文字数が変わること（NFR3.8）。
- 0.5秒で1回だけ保存すること（NFR3.8）。
- 印刷が押した操作の中で同期に呼ばれること（NFR3.9）。

## Logs & Tracing

- 記録は U1 と同じく、利用者のブラウザの開発者ツールの記録（コンソール）だけに出します。外へは送りません。
- U4 で記録の項目は足しません。タイトルの読み込みの失敗と保存の失敗は、U1 の理由の記号（SHAPE_INVALID・TITLE_TOO_LONG・STORAGE_FULL など）と区分の名前だけを出します。利用者が入れたタイトルの文字は入れません（NFR5.9）。
- 集めた記録を見る画面（ダッシュボード）は作りません。

## Assumptions & Open Questions

- [assumption] 公開後に利用者の端末で起きた印刷の不具合は、利用者からの知らせ（GitHub の課題など）で知る。計測で集めることはしない（project.md の決まり）。
