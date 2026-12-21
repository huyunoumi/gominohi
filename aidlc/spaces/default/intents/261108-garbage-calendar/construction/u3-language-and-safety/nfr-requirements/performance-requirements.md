# 速さと使い心地の条件（performance-requirements） — U3 言語と設定の守り（u3-language-and-safety）

参照：
- 要件 `inception/requirements-analysis/requirements.md`（NFR1〜NFR4）
- U3 の設計 `construction/u3-language-and-safety/functional-design/functional-spec.md`・`rules.md`・`frontend-components.md`・`entities.md`
- U1・U2・U4 の条件 `construction/u1-walking-skeleton/nfr-requirements/`、`construction/u2-type-customization/nfr-requirements/`、`construction/u4-print-finish/nfr-requirements/`（U3 でもそのまま守る）

U3 では、言語の切り替え、お知らせのカード、最初の状態に戻すを足します。通信は増えません。ID は U4 の続きの番号です。

この作業単位では、聞き取りの質問はありません。速さ・ブラウザ・大きさの上限・確かめの道具は U1 で、言語の決め方・守りの範囲・部品・文言は U3 の Functional Design（Q1〜Q5）で決めてあるためです。

| ID | 条件 | 合格の基準 | 確かめ方 |
|---|---|---|---|
| NFR1.5 | 言語の判定の対応環境 | Chrome・Safari・Edge・Firefox の最新版（パソコン）、iPhone の Safari、Android の Chrome で、ブラウザの好みの言語（`navigator.languages`、なければ `navigator.language`）から表示の言語が決まる。どちらもないときは英語（BR1.1） | 単体テストで `detectLanguage` に空の並び・`ja`・`ja-JP`・`JA`・`en-US`・`fr` 先頭で `ja` が2番目・未定義を渡す。通しのテストで、Chromium と WebKit をそれぞれ `ja-JP` と `en-US` の言語で開く（`playwright.config.ts` の既定を `ja-JP` にし、英語の流れだけ `test.use({ locale: 'en-US' })` で上書きする） |
| NFR2.4 | 見出しとカードの幅 | 幅 320px で、見出し（サービス名と言語の切り替え）、4枚までのカード、最初の状態に戻すボタンが横にはみ出さない。言語の切り替えと閉じるボタンは 44px 以上 | 通しのテストで 320px の幅にし、カードを4枚とも出した状態で、ページの幅が画面の幅を超えないことと、部品の高さを測る |
| NFR3.11 | 言語の切り替えの速さ | 言語を選んでから、画面と一覧表の文言が変わるまで、同じ操作の中で（待ちなしに）変わる。100ms は目安で、合格の基準は「同じ操作の中で変わる」ことと、通しのテストでの1秒以内 | 画面の部品のテストで、選んだ直後に文言が変わっていることを確かめる。通しのテストで、選んでから見出しが変わるまでの時間を測る（1秒以内を合格とする。CI の揺れを見込む） |
| NFR3.12 | ページの大きさ | U3 で足す部品と文言を入れても、NFR3.3 の上限（圧縮後 200KB 以下）を守る。新しい依存部品は足さない | NFR3.3 と同じ、CI の大きさの確かめ |
| NFR4.10 | カードの読み上げと見やすさ | 案内は `role="status"`、警告は `role="alert"`。出てもフォーカスを動かさない。閉じるボタンに「お知らせを閉じる」／「Close notice」。カードの文字と背景の明るさの差は 4.5:1 以上（design-system-mapping のお知らせの色は 10:1 以上） | 画面の部品のテストで役割と名前を確かめる。色の組み合わせは U1 の色のテスト（明るさの差の計算）に足す |
| NFR4.11 | 言語の切り替えの読み上げ | 選択の部品はラベル「表示の言語」／「Language」と結び付き、今の言語を読み上げる。`html` の `lang` を表示の言語にし、読み上げの発音が合う | 画面の部品のテストで、ラベルの結び付きと、切り替えたあとの `document.documentElement.lang` を確かめる |

## まとめ

- U3 で通信は増えません。速さで気をつけるのは、言語の切り替えを待ちなしで行うことだけです。
- 読み上げでは、警告のカードと失敗の知らせを重ねて読ませないことを守ります（U3 の BR3.4）。

## Assumptions & Open Questions

- [assumption] CI のブラウザは、Playwright の `locale` の指定で `navigator.languages` の先頭が変わる。
