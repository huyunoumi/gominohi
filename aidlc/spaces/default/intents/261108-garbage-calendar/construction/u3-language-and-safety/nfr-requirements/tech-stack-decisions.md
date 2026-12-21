# 技術の選定（tech-stack-decisions） — U3 言語と設定の守り（u3-language-and-safety）

参照：
- U1・U2・U4 の選定（各作業単位の `nfr-requirements/tech-stack-decisions.md`）
- 作ったもの `package.json`（React 19、Vite、Vitest、React Testing Library、Playwright、ESLint、Prettier、@tabler/icons-react）
- 進め方 `team.md`、決まり `project.md`
- U3 の設計 `construction/u3-language-and-safety/functional-design/`

U3 では、U1・U2・U4 で選んで作った道具をそのまま使います。新しい依存部品は足しません。どれも無料です（NFR8）。

## U3 で使い方を決めるもの

| 分野 | 選んだもの | 理由 | 比べたもの |
|---|---|---|---|
| 文言の切り替え | U1 の `messages.ts`（日本語・英語の対の表）と `messageText` | すでにある仕組みで、どの文言も両方の言語を必須にできる（C3） | 翻訳の部品（i18next など。ページが大きくなり、2言語には大きすぎる） |
| 言語の判定 | `navigator.languages`（なければ `navigator.language`）の先頭を、決まりの層の純粋な関数 `detectLanguage` で判定する | テストしやすく、カバレッジの対象にできる（BR1.1） | `Intl` のロケールの照合（2言語には過剰） |
| 言語の切り替えの部品 | 標準の `select`（Q4：A） | 読み上げ・キーボード・スマートフォンでの操作をブラウザの標準のまま使える | 自分で作るメニュー |
| `lang` とタブの名前 | React の効果（`useEffect`）で `document.documentElement.lang` と `document.title` を変える | 部品を足さずに済む | 頭の部分を扱う部品（react-helmet など） |
| 保護中 | U1 の `SettingsStorage` の状態に `protected` を足す。書き込みを止める仕組みは足さず、画面が自動で書かないことで守る（BR2.1） | 保存の層の窓口を変えずに済む | 保存の層に「利用者の操作か」の引数を足す |
| 確認の小窓 | U2 の `ConfirmDialog` | 部品を足さずに済み、削除の確認と同じ操作になる | — |
| テスト | U1 と同じ（Vitest・React Testing Library・Playwright の Chromium と WebKit）。ブラウザの言語は Playwright の `locale` で変える | team.md の TDD と行カバレッジ80%（NFR9） | — |

## 条件との対応

| ID | 条件 | 合格の基準 | 確かめ方 |
|---|---|---|---|
| NFR8.4 | 費用 | U3 で有料の部品・サービスを足さない。新しい依存部品も足さない | package.json の依存部品が U4 から増えていないことを、code-generation のまとめで確かめる |
| NFR9.10 | カバレッジ | U3 で足す処理（言語の判定、言語の区分の読み込みと切り替え、保護中の状態）を `src/domain/`・`src/i18n/`・`src/storage/` に置き、決まりの部品の行カバレッジ 80% 以上にする | U1 と同じ、CI のカバレッジの確かめ |
| NFR9.11 | 通しのテスト | 「英語のブラウザで開く → 英語の初期名と案内 → 日本語に切り替える → 開き直しても日本語」と「壊れた内容で開く → 警告 → 何もせず開き直すと内容が残る → 種類を保存すると上書き」と「最初の状態に戻す」の通しのテストが、Chrome 系と Safari 系で CI で通る | U3 用の通しのテストのファイルを作り、package.json の `test:e2e` の対象に加える |
| NFR9.12 | テストの進め方 | 先に失敗するテストを書いてから作る（TDD、team.md） | code-generation の手順で守る |
| NFR10.4 | 公開後の確認 | U1 の公開後の確認をそのまま使う。U3 で CSP（vercel.json）を変えない | U1 の通しのテストと公開後の確認が通ること |

## Assumptions & Open Questions

- [assumption] `navigator.languages` は対象のどのブラウザにもある。ない場合に備え、`navigator.language`、それもなければ空の並びとして扱う。
