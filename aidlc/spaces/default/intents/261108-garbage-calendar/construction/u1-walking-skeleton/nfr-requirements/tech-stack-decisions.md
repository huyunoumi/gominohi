# 技術の選定（tech-stack-decisions） — U1 最小版（u1-walking-skeleton）

参照：要件 `inception/requirements-analysis/requirements.md`（NFR1〜NFR10）、進め方 `team.md`（Testing Posture・Code Style・Deployment）、決まり `project.md`、約束 `inception/contract-design/contract-summary.md`（C1〜C3 の型の書き方は技術の選定で決める）、回答 `construction/u1-walking-skeleton/nfr-requirements/nfr-requirements-questions.md`（Q1〜Q3 すべて A）。

U1 で選んだ技術は、U2〜U4 もそのまま使います。どれも無料です（NFR8、project.md の決まり）。具体的な版の番号は、作る段階でその時点の安定版を選び、固定します。

## 選んだもの

| 分野 | 選んだもの | 理由 | 比べたもの |
|---|---|---|---|
| 言語 | TypeScript（厳格モード `strict`） | team.md の厳しめの型チェック。C1・C2 の約束を型で表せる | JavaScript のみ（型で約束を守れない） |
| 画面を作る道具 | React | team.md の例のテストの道具がそのまま使える。資料が多い（Q1：A） | Next.js（サーバーの機能が要らず大きすぎる）、Svelte（テストの道具・資料が少ない） |
| ページを作る道具 | Vite | 静的なファイルを書き出すだけの軽い仕組み。Vercel にそのまま置ける | Next.js の静的な書き出し |
| 単体テスト・決まりのテスト | Vitest（行カバレッジの計測つき） | Vite と同じ設定で動く。行カバレッジ80%を CI で確かめる（NFR9.1） | Jest（Vite との組み合わせに追加の設定が要る） |
| 画面の部品のテスト | React Testing Library | 利用者の見え方（見出し・ボタン・文字）で確かめられる | 画面の写しを比べるテスト（変更に弱い） |
| 通しのテスト | Playwright。Chrome 系（Chromium）と Safari 系（WebKit）で動かす（Q3：A） | 通信の記録、画面の幅の切り替え、印刷用の見た目の描画ができる（NFR2.1・NFR4.3・NFR5.1） | Cypress（Safari 系で動かせない） |
| 整形 | Prettier | team.md の例 | — |
| 静的チェック | ESLint（TypeScript・React 用の決まりつき。HTML として差し込む書き方を禁止） | team.md の例。NFR6.1 を機械で守る | — |
| 保存 | ブラウザの保存領域（localStorage） | C2 の決まり。ブラウザの中だけに保存する（project.md の決まり） | IndexedDB（このデータの量には大きすぎる） |
| アイコン | Tabler Icons（MIT ライセンス）の線画を自分のページに取り込む | 許諾に問題がない。外部から読み込まない（NFR5.4） | 外部の配信からアイコンの文字を読み込む（外部への通信になる） |
| 文字（フォント） | 端末に入っている文字を使う | 外部のフォントを読み込まない（NFR5.4）。速い | 外部のフォント配信（外部への通信になる） |
| 文言の置き場所 | 自前の文言の表（日本語・英語の2つ） | 2言語だけで、差し込みも少ない。部品を足さずに済む（C3） | 翻訳の部品（このサービスには大きすぎる） |
| 実行環境（作る側） | Node.js の長期サポート版と npm | 作る機械と CI で同じ版を使う | — |
| 自動チェック（CI） | GitHub Actions | 公開リポジトリは無料。整形・静的チェック・型チェック・テスト・ビルド・大きさの上限・弱点の検査・通しのテストを動かす | — |
| 公開 | Vercel（無料プラン、vercel.app のアドレス）。静的なファイルとして置き、Vercel の設定ファイルで CSP などの指示を付ける | team.md・project.md の決まり（Q2：A） | — |

## 条件との対応

| ID | 条件 | 合格の基準 | 確かめ方 |
|---|---|---|---|
| NFR8.1 | 費用 | GitHub と Vercel の無料プランの範囲で動き、有料の機能・独自ドメインを使わない。Vercel の計測などの機能も使わない | ci-pipeline・deployment-pipeline で設定を確かめる |
| NFR9.1 | カバレッジ | 決まりの部品（GarbageCatalog・WeeklyArrangement・SettingsStorage・Localization の処理）の行カバレッジ 80% 以上。下回ったら CI が失敗する。画面の部品は数値の条件にしない | Vitest のカバレッジの計測を CI で動かす |
| NFR9.2 | 通しのテスト | 「開く → 曜日を選び直して保存 → 開き直す → 一覧表」の通しのテストが、Chrome 系と Safari 系で CI で通る | Playwright を CI で動かす |
| NFR9.3 | テストの進め方 | 先に失敗するテストを書いてから作る（TDD、team.md） | code-generation の手順で守る |
| NFR10.1 | 公開後の確認 | 本番に公開したあと、ページが開けることと CSP の指示が付いていることを自動で確かめる | deployment-pipeline で作る |

## Assumptions & Open Questions

- [assumption] 版の番号は作る段階でその時点の安定版に固定し、依存部品の弱点の通知で更新を知る。
- [assumption] 本番のアドレスは、Vercel の準備で決まった `https://<プロジェクト名>.vercel.app` を、秘密ではない公開の設定として1か所に置く。
