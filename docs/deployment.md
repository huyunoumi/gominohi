# 公開の準備と戻し方

ゴミの日カレンダーは、静的なページを Vercel の無料プラン（Hobby、`*.vercel.app` のアドレス）で配ります。サーバー・データベース・ログイン・利用状況の計測はありません。利用者の設定は、その利用者のブラウザの保存領域（localStorage）だけに残ります。

Vercel の応答の指示（CSP など）と残す時間は、リポジトリの `vercel.json` に書いてあり、コードと一緒に管理します。下の「画面で行う設定」は `vercel.json` に書けないため、ここに記録します（README は変えずにこのファイルに書きます）。

## 画面で行う設定（本人が行う）

### 最初の公開の順番

必須のチェックは、そのチェックが一度リポジトリで動いたあとでないと、選ぶ一覧に出ません。そのため、次の順番で進めます。

1. コミットの作者を整える（下の「コミットの作者」）。
2. `main` を GitHub にプッシュする。CI（`checks`）が一度動く。
3. Vercel でこのリポジトリを取り込み、最初の公開をする（下の「Vercel（Hobby）」）。
4. GitHub の残りの設定（下の 1〜6）をする。ブランチのルールは、ここで作る。
5. 試しに小さな変更をブランチからプルリクエストにし、CI と Vercel のプレビューが動くこと、`main` に直接プッシュできないことを確かめる。

### GitHub（公開リポジトリ）

画面の名前は 2026年12月の GitHub に合わせています。

#### 1. 取り込み方（Settings → General → Pull Requests）

- 「Allow merge commits」だけに印を付ける。
- 「Allow squash merging」と「Allow rebase merging」は外す。取り込みは通常のマージにする決まりのため。
- 「Automatically delete head branches」に印を付ける。取り込んだあとの作業ブランチを自動で消す。

#### 2. `main` のブランチのルール（Settings → Rulesets → New ruleset → New branch ruleset）

| 項目                                      | 設定                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ruleset Name                              | `main`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Enforcement status                        | Active                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Bypass list                               | 空のまま。自分（管理者）も含めて、`main` への直接のプッシュを止めるため                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Target branches                           | 「Add target」→「Include default branch」（`main`）                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Restrict creations・Restrict updates      | 外す                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Restrict deletions                        | 印を付ける（`main` を消させない）                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Require linear history                    | **外す**。通常のマージはマージコミットを作るため、これを付けると取り込めなくなる                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Block force pushes                        | 印を付ける（履歴の書き換えを止める）                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Require a pull request before merging     | 印を付ける。開いた中の設定は次のとおり。<br>・Required approvals：`0`（ひとり開発なので、承認は必須にしない）<br>・そのほかの印（Dismiss stale…、Require review from Code Owners、Require approval of the most recent…、Require conversation resolution…）は外す<br>・Allowed merge methods：「Merge」だけにする                                                                                                                                                                                                                                                                                                                                                                                                            |
| Automatically request Copilot code review | 外す                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Require deployments to succeed            | 外す（Vercel のプレビューは、下の必須のチェックで止める）                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Require status checks to pass             | 印を付ける。「Add checks」で次の2つを足す。<br>・`checks`（`.github/workflows/ci.yml` のジョブ名）。右の source は「GitHub Actions」にする。CI が一度も動いていないと source の一覧に GitHub Actions が出ないので、そのあいだは「Any source」にしておき、CI が動いたあとで「GitHub Actions」に変える。**「Vercel」は選ばない**（Vercel は `checks` という名前のチェックを出さないので、取り込みがずっと止まる）<br>・Vercel のプレビューのビルド。source は「Vercel」。名前は、最初のプルリクエストで Vercel が出したチェックの名前を、プルリクエストの画面のチェックの一覧で見て、そのとおりに入れる<br>「Require branches to be up to date before merging」は外してよい（ひとり開発で、並べて取り込むことがほぼないため） |
| Require code scanning results             | 外す                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Require code quality results              | 外す                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Require minimum code coverage             | 外す（行カバレッジ 80% は CI の `checks` の中で確かめている）                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Require signed commits                    | 外す                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

最後に「Create」を押す。

#### 3. 秘密の値の検出（Settings → Advanced Security）

- 「Secret Protection」（secret scanning）を有効にする。公開リポジトリでは、はじめから有効のことがある。
- 「Push protection」を有効にする。秘密の値を含むプッシュを止める。

#### 4. 弱点の通知（Settings → Advanced Security）

- 「Dependabot alerts」を有効にする。
- 「Dependabot security updates」を有効にする。
- 版の更新は `.github/dependabot.yml` のとおり、月に1回まとめて1つのプルリクエストで届く。

#### 5. 外部の協力者の実行の承認（Settings → Actions → General）

- 「Fork pull request workflows from outside collaborators」で、「Require approval for all external contributors」を選ぶ。初めての人だけでなく全員の実行に、本人の承認を要るようにする。
- 「Workflow permissions」は「Read repository contents and packages permissions」のままにする。CI は読むだけで動く。

#### 6. リポジトリの変数（Settings → Secrets and variables → Actions → Variables）

- 「New repository variable」で、名前 `PRODUCTION_URL`、値に本番のアドレス（例：`https://<名前>.vercel.app`）を入れる。
- 秘密の値ではないので、Secrets ではなく Variables に入れる。
- 本番のアドレスは、上の「最初の公開の順番」の 3 で Vercel が付ける。

#### コミットの作者（各自の git の設定）

- 作者名は GitHub のハンドル名、メールアドレスは GitHub の公開用アドレス（noreply）にする。公開用アドレスは GitHub の Settings → Emails の「Keep my email addresses private」の下に出る `…@users.noreply.github.com`。
- 同じ画面の「Block command line pushes that expose my email」に印を付けると、本当のアドレスのコミットをプッシュしようとしたときに止まる。
- プッシュ済みの履歴の作者を書き換えるときは、そのときに本人の明示の了承を得てから行う（team.md）。

### Vercel（Hobby）

| 設定                     | 中身                                                                                                                                         |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| GitHub との連携          | このリポジトリを Vercel のプロジェクトとして取り込む。本番のブランチは `main`                                                                |
| ビルド                   | `vercel.json` のとおり（`npm ci` → `npm run build`、置く場所は `dist`）。Node は 22（`.nvmrc`・`package.json` の `engines`）                 |
| 環境の値                 | `VITE_PUBLIC_SITE_URL` に本番のアドレス（`https://<名前>.vercel.app`）を入れる。印刷の一覧表の下の行に出す。秘密の値ではない。空なら出さない |
| ツールバー               | プレビューの Vercel Toolbar を切る（プレビューにも本番と同じ CSP を付けるため）                                                              |
| 計測                     | Vercel Analytics・Speed Insights・Web Analytics は有効にしない（計測なしの決まり）                                                           |
| フォークの保護           | Git の Fork Protection を有効のままにする（他人のフォークのプルリクエストは本人が許可するまでプレビューを作らない）                          |
| 有料の機能・独自ドメイン | 使わない                                                                                                                                     |

## 公開の流れ

1. 作業のブランチからプルリクエストを出すと、CI（`.github/workflows/ci.yml`）と Vercel のプレビューが動く。
2. すべて成功したら、本人が差分と結果を見て `main` に取り込む（通常のマージ）。取り込む操作そのものを本番の公開の承認とみなす。
3. Vercel が本番に公開する。同時に、`main` への取り込みをきっかけに公開後の確認（`.github/workflows/post-deploy.yml`）が動く。ページの版の印（`<meta name="app-version">`）が取り込んだコミットになるまで30秒ごとに最大20回（10分）待ち、応答・タイトル・CSP を確かめる。Vercel の公開が失敗して版の印が変わらないときも、確認は失敗になる。続けて取り込んだときは、古い版の確認は止まる。失敗したら本人に割り当てた課題（Issue）ができる。

## 戻し方

1. Vercel のデプロイの一覧で、直前に本番だった版を選ぶ。
2. 「Promote to Production」または「Instant Rollback」で、本番のアドレスをその版に向ける。
3. GitHub の Actions で「Post-deploy check」を手で動かす（Run workflow）。`expected_sha` に戻した版のコミットを入れ、成功することを見る。
4. `main` で原因を直すプルリクエストを出す。

データの戻しは要りません（サービス側にデータがないため）。ブラウザの保存の形式（`gominohi-calendar:settings` の `schemaVersion`）を変えるときは、古い版に戻しても保存データを読める（または読み取り専用になる）ことと、保存しても新しい版の項目が消えないことを、変えるプルリクエストの中で確かめます。

### 公開前の互換の確かめ（保存の形か値の範囲を変えるとき）

保存の形か、保存の値の範囲（アイコンの記号など）を変える版を `main` に取り込む前に、次の手順で、戻し先の版でも読めることを確かめます。これは人の手順で、ブランチ保護では強制できません。忘れないよう、プルリクエストのひな形（`.github/pull_request_template.md`）に確認欄があります。

1. 新しい版のプレビューで、新しい値（例：絵文字のアイコン）を含む設定を保存する。開発者ツールの保存領域で、鍵 `gominohi-calendar:settings` の値を写し取る。
2. Vercel のデプロイの一覧から、今の本番の版の固有のアドレス（デプロイごとの URL）を開く。プレビューや本番とはアドレスが違い、保存領域は別々なので、開発者ツールで同じ鍵に手順 1 の値をそのまま貼り付けてから開き直す。
3. 戻し先の版で、初期値に戻らずに読めることを確かめる。
4. その版で何か1つ保存し直し、保存の値に新しい版の項目（戻し先の版が知らない項目）が消えずに残っていることを確かめる。
5. 初期値に戻る、または項目が消えるなら、`schemaVersion` を上げるか、戻し先でも読める形に直してから取り込む。

U2（種類のカスタマイズ）は、アイコンの記号を43個に増やしました。U1 だけの版は公開しないため、初版の公開ではこの確かめは要りません。公開したあとに値の範囲を広げるときは、上の手順で確かめます。

### 公開前の印刷の確かめ（印刷の見た目を変えるとき）

自動のテストでは、実機の印刷画面と紙は確かめられません。印刷の見た目を変えた版を `main` に取り込む前に、次の手順で確かめます（U4 の cicd-pipeline.md）。

0. 開き方：Vercel のプレビューにログインが要る場合は、その端末のブラウザで Vercel にログインしてから開く。ログインできない端末では、手元のパソコンで `npm run build && npm run preview -- --host` を動かし、同じネットワークの端末から開いてもよい。持っていない端末・開けなかった端末は「未確認」と書いてよい。
1. パソコンの Chrome・Safari・Edge・Firefox でプレビューを開く。上限に近い設定と30文字のタイトルを入れて印刷を押し、プレビューが A4 横1枚・7列で出ることを確かめる。用紙が A4 横にならないブラウザがあれば、印刷画面で用紙を選び直す案内を足すかを決める。
2. 印刷画面で「カラー」を白黒（グレースケール）にし、種類をアイコンと名前で見分けられること、色の丸の枠線が見えることを目で確かめる。
3. iPhone の Safari で開き、印刷ボタンを押して印刷画面が開くことを確かめる。開かない場合は、共有メニューの「プリント」から PDF に保存できることを確かめる。
4. Android の Chrome で開き、印刷ボタンから「PDF として保存」ができることを確かめる。
5. 確かめた環境・版・結果を、プルリクエストの「印刷の見た目」の欄に書く。

## 手元での確かめ

```bash
npm ci
npx playwright install chromium webkit
npm run build
npm run test:e2e
```

公開後の確認の手順は、手元の配信（`node scripts/serve-dist.mjs`）に向けても動かせます。

```bash
PRODUCTION_URL=http://127.0.0.1:4173/ EXPECTED_SHA=local ATTEMPTS=1 node scripts/post-deploy-check.mjs
```
