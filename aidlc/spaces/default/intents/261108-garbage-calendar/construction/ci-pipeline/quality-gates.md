# 品質の関門（quality-gates） — ゴミの日カレンダー

参照：
- `ci-config.md`
- `construction/build-and-test/build-and-test-summary.md`（Target Verification Matrix）
- team.md（Testing Posture・Code Style）
- project.md の決まり

## 取り込みの前の関門（CI の `checks`、ブランチ保護で必須）

ひとつでも失敗したら、`main` に取り込めない。下限は下げない（org.md の Testing Posture）。

| 関門 | 基準 | 手順 | 出どころ | Build and Test の結果 |
|---|---|---|---|---|
| 整形 | Prettier の形 | `npm run format:check` | team.md Code Style | 成功 |
| 静的チェック | ESLint の違反0件 | `npm run lint` | team.md Code Style、NFR6.1・NFR3.5 | 成功 |
| 型チェック | TypeScript strict で誤り0件 | `npm run typecheck` | team.md Code Style | 成功 |
| 単体・画面の部品のテスト | 失敗0件 | `npm run test:unit` | team.md Testing Posture | 514件成功 |
| 行カバレッジ | `src/domain`・`src/storage`・`src/i18n` で 80% 以上（`vitest.config.ts` の `thresholds.lines: 80`） | `npm run test:coverage` | team.md（Q5）、NFR9.1・9.4・9.7・9.10 | 99.25% |
| ビルド | 成功 | `npm run build` | team.md | 成功 |
| ページの大きさ | 圧縮後 200KB 以下 | `npm run size` | NFR3.3・3.5・3.10・3.12 | 88.57 KB |
| 弱点の検査 | 本番の部品に深刻度「高」以上が0件 | `npm audit --omit=dev --audit-level=high` | NFR6.4 | 0件 |
| 通しのテスト | Chromium と WebKit で失敗0件 | `npm run test:e2e` | team.md（Q6）、NFR9.2・9.5・9.8・9.11 | 43件成功・1件スキップ |
| Vercel のプレビューのビルド | 成功 | Vercel の連携 | team.md Deployment（Q8） | 公開の設定のあと |

## 取り込みのときに本人が見ること（プルリクエストの確認の欄）

- 差分と、自動チェックの結果を、自分で見る（ひとり開発なので、レビューの承認は必須にしない）。
- 印刷の見た目を変えたときは、実機での印刷の確かめの結果を書く。確かめていない環境も書く（`docs/deployment.md`「公開前の印刷の確かめ」）。
- 保存の形や値の範囲を変えたときは、古い版に戻しても読めるかを確かめる（`docs/deployment.md`「公開前の互換の確かめ」）。

## 公開のあとの関門

| 関門 | 基準 | 手順 | 失敗したとき |
|---|---|---|---|
| 公開後の確かめ | 本番のページが開ける。公開した版である。CSP が vercel.json の値と同じ | `post-deploy.yml`（`scripts/post-deploy-check.mjs`） | 本人に課題を作る。`docs/deployment.md` の「戻し方」で直前の版に戻す |

## 画面で行う設定（本人が行う、まだ未確認）

次のものは、コードではなく GitHub と Vercel の画面での設定です。Build and Test の段階で Unverified として記録しています（NFR6.3・NFR6.4 の通知の部分・NFR8.1）。この段階でも、手元からは設定できず、確かめられません。手順は `docs/deployment.md` の「画面で行う設定」にあります。

- GitHub：
  - `main` のブランチ保護
  - secret scanning とプッシュ時の保護
  - Dependabot alerts と security updates
  - 外部の協力者の実行の承認
  - 変数 `PRODUCTION_URL`
- Vercel：
  - Hobby プランのまま、有料の機能を使わない
  - 計測の機能（Analytics・Speed Insights）を有効にしない
  - GitHub と連携する
