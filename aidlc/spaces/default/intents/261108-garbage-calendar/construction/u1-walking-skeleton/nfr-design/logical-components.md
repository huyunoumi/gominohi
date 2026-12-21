# 部品の分け方と影響の範囲（logical-components） — U1 最小版（u1-walking-skeleton）

参照：部品の設計 `inception/domain-design/components.md`、約束 `inception/contract-design/contract-summary.md`（C1〜C3）、条件 `construction/u1-walking-skeleton/nfr-requirements/`、作り `performance-design.md`・`security-design.md`、回答 `nfr-design-questions.md`。

## 部品の層

| 層 | 部品 | 中身 | テスト |
|---|---|---|---|
| 決まり（画面の道具に頼らない） | GarbageCatalog、WeeklyArrangement、Localization（文言の表と取り出し） | 確かめ・初期値・並び・表示文・文言 | 単体テスト。行カバレッジ80%の対象 |
| 保存 | SettingsStorage と、保存領域へのつなぎ（1か所） | 読み込みの5つの結果、版、知らない項目、写し、書き込み | 単体テスト（つなぎを差し替えて、使えない・書けない・壊れたデータを起こす）。行カバレッジ80%の対象 |
| 画面 | CalendarScreen、WeekdayCalendar、TypeBadge、TypeEditor、ScheduleInput、PrintPanel・PrintSheet、SavedToast、不具合の受け皿 | 表示と操作 | 画面の部品のテスト（数値の条件なし） |
| 通し | ページ全体 | 開く → 保存 → 開き直す → 一覧表、通信0件、幅、印刷の見た目 | 通しのテスト（Chromium・WebKit） |
| 公開の設定 | Vercel の設定ファイル（CSP・残す時間）、CI の設定 | 本番の指示、自動チェック | CI と公開後の確認 |

決まりの層と保存の層は画面の層を知らず、画面の層が C1 の窓口で呼びます。依存は「画面 → 決まり・保存」の一方向です。

## 壊れたときに影響が及ぶ範囲

| 壊れるもの | 影響 | 止め方 |
|---|---|---|
| 保存データ（壊れた・古い・新しい版） | 設定が初期値になる | SettingsStorage が結果で返し、初期値で開く。画面は止まらない（NFR7.1） |
| 保存領域（使えない・書けない） | 設定が残らない | 画面の中の内容は保ち、「保存できませんでした」を出す（NFR7.3） |
| 画面の部品の不具合 | その画面が出ない | 不具合の受け皿が受け止め、開き直しを案内する（NFR7.2） |
| 外部への通信の試み | （起きてはいけない） | CSP がブラウザで止める（NFR5.1・NFR6.2） |

## 自動チェックと公開の作り（NFR8.1・NFR9.1〜NFR9.3・NFR10.1）

| 条件 | 作り |
|---|---|
| NFR8.1 費用 | GitHub の公開リポジトリの無料の自動チェック（GitHub Actions）と、Vercel の無料プランだけを使う。Vercel の計測・有料の機能は有効にしない。独自ドメインは使わない |
| NFR9.1 カバレッジ | Vitest のカバレッジの計測の対象を、決まりの層と保存の層のフォルダだけにする。行カバレッジ 80% を下限に設定し、下回ったら CI が失敗する |
| NFR9.2 通しのテスト | CI でビルドしたページを、`vercel.json` と同じ headers を付けて手元で配り、Playwright で Chromium と WebKit の2つで動かす。流れは「開く → 曜日を選び直して保存 → 開き直す → 一覧表」。通信の記録・幅・印刷の見た目もここで確かめる |
| NFR9.3 TDD | Code Generation の手順を、層ごとに「失敗するテスト → 作る → 整理」の順にする（決まり → 保存 → 画面 → 通し） |
| NFR10.1 公開後の確認 | 本番への公開が終わったことを知らせる GitHub の合図（デプロイの状態の通知）で動く自動チェックを1つ置く。この合図はプレビューでも届くため、**環境が本番で、状態が成功のときだけ**動くように絞る（条件の細かい書き方は deployment-pipeline で決める）。本番のアドレスを開き、応答が成功であること、見出しに「ゴミの日カレンダー」があること、CSP の指示が固定の値で付いていることを確かめる。失敗したら知らせ、本人が Vercel で直前の版に戻す（team.md の戻し方）。細かい作りは deployment-pipeline で決める |

CI の順番：整形 → 静的チェック → 型チェック → 単体・画面の部品のテスト（カバレッジ）→ ビルド → ページの大きさ → 弱点の検査 → 通しのテスト。1つでも失敗したら `main` に取り込めません（team.md）。

## 共有するもの

- 保存領域の場所は `gominohi-calendar:settings` の1つだけ（C2）。触るのは保存の層のつなぎだけです。
- 文言の表（C3）は Localization が持ち、画面の層は Localization を通してだけ読みます。

## Assumptions & Open Questions

- [assumption] フォルダの分け方は層ごとにし、具体的な名前は作る段階で決める。
