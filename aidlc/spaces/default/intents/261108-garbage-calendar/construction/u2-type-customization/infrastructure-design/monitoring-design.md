# 見守りの仕組み（monitoring-design） — U2 種類のカスタマイズ（u2-type-customization）

参照：
- U1 の見守り `construction/u1-walking-skeleton/infrastructure-design/monitoring-design.md`（利用者のブラウザで起きたことは集めない、公開後の確認だけ。U2 でもそのまま）
- U2 の作り `construction/u2-type-customization/nfr-design/security-design.md`（記録の決まり）
- 決まり `project.md`（計測・アクセス解析を入れない）

U2 で見守りの仕組みは増えません。利用状況の計測は入れない決まり（project.md）なので、利用者の端末で起きたことは集めません。確かめは、CI と公開後の確認で行います。

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| ページの大きさ（圧縮後） | CI の大きさの確かめ（npm run size） | 200KB を超えたら失敗 | 線画を全部取り込む誤りを止める（NFR3.5） |
| 行カバレッジ（決まり・保存・文言の層） | CI の Vitest のカバレッジ | 80% 未満で失敗 | U2 の確かめの処理（記号の一覧・数え方・週の印）をテストで守る |
| 通しのテストの成否（Chromium・WebKit） | CI の Playwright | 1つでも失敗で失敗 | 追加・編集・削除の流れ、幅、2つのタブ、外への通信0件（NFR2.2・NFR3.7・NFR5.6・NFR7.6） |

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| CI の失敗 | プルリクエストの自動チェックのどれかが失敗 | 取り込みを止める | GitHub のプルリクエストの画面（本人） |
| 公開後の確認の失敗 | U1 の公開後の確認（応答・見出し・CSP の値）が失敗 | 本番に問題あり（直前の版に戻す） | 本人に割り当てた GitHub の課題（U1 のまま） |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| 本番の公開後の確認の成功 | 公開ごとに成功する（失敗したら直前の版に戻す） | 公開ごと |

U2 で新しい SLI は足しません。利用者の端末での計測はしません。速さの確かめは2つに分けます。

- CI の合否：通しのテストで、保存から曜日カレンダーが変わるまで1秒以内（NFR3.4・NFR3.6）。画面の部品のテストで、選んだあとすぐ表示が変わること。
- 目安の確認：0.1秒の目安と、初めて開く速さ（NFR3.1・NFR3.2）は、build-and-test の手での計測で確かめる。

## Logs & Tracing

- 記録は U1 と同じく、利用者のブラウザの開発者ツールの記録（コンソール）だけに出し、外へは送りません（NFR7.2）。
- U2 で足す記録は、TYPE_LIMIT・TYPE_NOT_FOUND の理由の記号と種類の数、Intl.Segmenter がない環境であることの1回の記録だけです。利用者が入れた名前は入れません。
- 集めた記録を見る画面（ダッシュボード）は作りません。

## Assumptions & Open Questions

- [assumption] 公開後に利用者の端末で起きた不具合は、利用者からの知らせ（GitHub の課題など）で知る。計測で集めることはしない（project.md の決まり）。
