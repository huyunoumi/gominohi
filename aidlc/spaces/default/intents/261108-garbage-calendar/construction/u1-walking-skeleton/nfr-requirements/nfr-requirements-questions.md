# 品質の条件と技術の選定（NFR Requirements） — U1 最小版（u1-walking-skeleton） — 確認事項

前提（いずれも承認済み）：要件 `inception/requirements-analysis/requirements.md`（NFR1〜NFR10）、約束 `inception/contract-design/contract-summary.md`、U1 の設計 `construction/u1-walking-skeleton/functional-design/`（functional-spec.md・rules.md）、進め方（team.md：TDD、行カバレッジ80%、通しのテスト、整形・静的チェック・厳しめの型チェック、Vercel の無料プラン）。

品質の条件（速さ・対応ブラウザ・見やすさ・プライバシーなど）は、要件の NFR1〜NFR10 で数字まで決まっています。ここでは、作るための技術の選び方と、守りの仕組みの2点だけを聞きます。

## Q1. [画面を作る道具] どの道具でページを作るか

サーバーを持たない1枚のページなので、作ったものはそのまま Vercel に置ける静的なファイルになります。どれも無料です。

A. React ＋ Vite ＋ TypeScript（おすすめ）：team.md の例に挙げたテストの道具（Vitest、React Testing Library）がそのまま使える。利用者が多く、資料も多い。ページの大きさも 3秒以内（NFR3）に十分収まる
B. Next.js（静的な書き出し）＋ TypeScript：Vercel が作っている道具。ただ、サーバーの機能はこのサービスでは使わないので、仕組みが大きすぎる
C. Svelte ＋ Vite ＋ TypeScript：ページが小さく速い。React よりテストの道具や資料が少ない
X. Other (please specify)

[Answer]: A

## Q2. [外への通信を止める仕組み] ブラウザに「外のサーバーへつながない」ことを守らせるか

設定を外へ送らない（NFR5、project.md の決まり）は、プログラムで守ります。それに加えて、公開するページに「このページは自分のサーバー以外から部品を読み込まない・送らない」という指示（Content Security Policy。Vercel の設定ファイルに書く）を付けることができます。

A. 付ける（おすすめ）：もし誤って外部の部品やフォントを入れても、ブラウザが止める。費用はかからない。通しのテストで、外への通信がないことも確かめる
B. 付けない：プログラムと通しのテストだけで守る
X. Other (please specify)

[Answer]: A

## Q3. [通しのテストのブラウザ] 自動の通しのテスト（設定 → 保存 → 一覧表）を、どのブラウザで動かすか

CI（プルリクエストごとの自動チェック）で動かします。公開リポジトリなので、GitHub の自動チェックは無料です。

A. Chrome 系と Safari 系（WebKit）の2つ（おすすめ）：パソコンの Chrome・Edge と、iPhone の Safari に近い動きを確かめられる。時間も長くなりすぎない
B. Chrome 系だけ：いちばん速いが、Safari 系の違いに気づけない
C. Chrome 系・Safari 系・Firefox の3つ：対応ブラウザ（NFR1）にいちばん近いが、時間が長くなる
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

まとめ（U1 の品質の条件と技術）：
- 品質の条件は要件の NFR1〜NFR10 のとおり（対応ブラウザ、幅 320〜1920px、初回3秒・2回目1秒、明るさの差 4.5:1、外へ送らない、文字は文字として、壊れたデータで止まらない、無料、行カバレッジ80%と通しのテスト、公開後の確認）。U1 ではそれぞれを U1 の範囲の条件（NFRx.y）に分けて書く。
- 作る道具：React ＋ Vite ＋ TypeScript（厳格モード）。テストは Vitest と React Testing Library、通しのテストは Playwright（Q1：A）。
- 外への通信を止める指示（Content Security Policy）を Vercel の設定で付け、自分のサーバー以外への読み込み・送信をブラウザに止めさせる（Q2：A）。
- 通しのテストは Chrome 系と Safari 系（WebKit）の2つで CI で動かす（Q3：A）。
- 作る資料：performance-requirements.md、security-requirements.md、tech-stack-decisions.md、traceability.json（U1 は画面の作業単位なので、規模・信頼性・監視の資料は作らない）。

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
