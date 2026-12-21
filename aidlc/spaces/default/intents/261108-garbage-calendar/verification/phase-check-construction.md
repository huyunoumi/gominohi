# Construction → Operation の境目の確かめ（phase-check-construction）

確かめた日：2026-12-21。確かめた段階：CI Pipeline（Step 5）。

## 判定

**条件付きで通過**：作り忘れとテストの失敗はありません。ただし、本人が受け入れた未確認の項目（Unverified）が 14 件残っています。

- この計画の Operation の段階（deployment-pipeline・environment-provisioning・deployment-execution・observability-setup・incident-response・performance-validation・feedback-optimization）は、すべて SKIP です。
- したがって、この境目を越えた先に、ワークフローの段階はありません。
- 残りの確かめは、公開の作業とあわせて本人が行います（下の「残っていること」）。

## 確かめたこと

| 確かめ | 結果 | 根拠 |
|---|---|---|
| 全作業単位をビルドしてテストしたか | はい。U1〜U4 の4つとも、コードを作り、作業単位の確かめ（検証のコマンド）を通して承認した | 各作業単位の `code-generation/`、`build-and-test/test-results.md` |
| 作業単位のコードの対応表に、未解決の指摘がないか | ない。4つの `traceability.json` は、どれもセンサーが合格（gaps・orphans・invalid が0件） | `construction/*/code-generation/traceability.json`（2026-12-21 に再実行） |
| 作業単位をまたいだ要件・受け入れ条件の関門 | センサーの判定は不合格（138 のうち 122 が作られ、16 が未完了）。作り忘れはない | `construction/build-and-test/cross-unit-traceability.md` |
| CI の関門が、Build and Test のコマンドを強制しているか | はい。Build and Test で動かしたコマンドは、すべて `ci.yml` の手順2〜9に入っている。`test:unit` の対象のフォルダの外にテストのファイルはない | `construction/ci-pipeline/ci-config.md`「Build and Test との対応」、`quality-gates.md` |

未完了の 16 は、次の3つに分かれます。どれも、作ったコードを直して解決するものではありません。

1. **build-and-test で測って Met になったもの**：AC1.1.5、NFR3。センサーは作業単位の記録だけを見るので、未完了に出る。
2. **本人の手での確かめ、または公開・画面の設定が要るもの**：AC4.2.3、AC4.2.4、NFR1（NFR1.2）、NFR6（NFR6.3）、NFR10。
3. **進め方の要件と、子が未完了なのでつられて出た親**：NFR8・NFR9、FR1.1・FR1.2・FR5.1〜FR5.4・FR10.1。

## 本人の判断

Build and Test で、未確認の 14 件について本人が **Accept failure** を選び（2026-12-21）、Build and Test を承認しました。

## 残っていること（公開のときに本人が行う）

1. GitHub と Vercel の画面の設定（`docs/deployment.md`「画面で行う設定」）。NFR6.3・NFR6.4 の通知の部分・NFR8.1 にあたります。
2. 公開する前に、既存の2つのコミットの作者名とメールアドレスを書き換えます。履歴を書き換えるので、実行するときに本人の明示の了承を得てから行います（team.md）。
3. 実機の iPhone・Android、Edge・Firefox、Windows 10 での確かめと、実際の印刷の確かめ（NFR1.1〜NFR1.4、AC4.2.3・AC4.2.4）。
4. 本番の公開後の確かめが通ること（`post-deploy.yml`、NFR6.2・NFR10.1〜NFR10.4）。
5. 初版の公開のときに `v1.0.0` のタグを付けます（team.md Deployment）。
