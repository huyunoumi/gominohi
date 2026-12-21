# 品質の条件を満たす作り（NFR Design） — U1 最小版（u1-walking-skeleton） — 確認事項

前提（いずれも承認済み）：U1 の品質の条件 `construction/u1-walking-skeleton/nfr-requirements/`（performance-requirements.md・security-requirements.md・tech-stack-decisions.md）、U1 の設計 `construction/u1-walking-skeleton/functional-design/`、約束 `inception/contract-design/contract-summary.md`、部品の設計 `inception/domain-design/components.md`。

前の段階で、条件の数字・技術・CSP の値・テストのブラウザまで決まっています。この段階で新しく聞くことはありません。作りの方針は次のとおりで、まとめの確認だけをお願いします。

- 部品の置き場所：決まりの部品（GarbageCatalog・WeeklyArrangement・SettingsStorage・Localization）は画面の道具（React）に頼らない普通のプログラムとして分け、画面の部品（CalendarScreen・TypeEditor・PrintSheet）から呼ぶ。決まりの部品だけを行カバレッジ80%の対象にする。
- 保存領域へのつなぎ：ブラウザの保存領域を直接触るのは SettingsStorage の中の1か所だけにし、テストでは差し替えられるようにする（保存できない・書き込みの失敗を起こせる）。
- 速さ：外部のものを読み込まない。印刷用の一覧表は画面と同じページの中に持ち、印刷の見た目は印刷用のスタイルで切り替える。ビルドのあとにページの大きさを測る。
- 守り：CSP は Vercel の設定ファイルで本番にだけ付ける。HTML として差し込む書き方は静的チェックで禁止。不具合は画面全体で受け止める部品を1つ置く。記録には理由の記号と補足だけを出す。
- 規模・信頼性・監視の資料は、サーバーのない画面の作業単位なので作らない（必要な点は上の守りと安全の資料に含める）。

## Consolidated Summary Confirmation

まとめ：上の方針で、performance-design.md（速さの作り）、security-design.md（守りの作り）、logical-components.md（部品の分け方と、壊れたときに影響が及ぶ範囲）、traceability.json（NFR1.1〜NFR10.1 と作りの対応）を作る。

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
