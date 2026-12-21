# 作業単位をまたいだ対応表（cross-unit-traceability） — ゴミの日カレンダー

出どころ：`aidlc engine sensor-traceability --stage build-and-test` の出力（2026-12-21）。

## 判定

**不合格（fail）**：138 の要件・受け入れ条件のうち 122 は作られていて、16 が「未完了」と出ました。未完了の内訳は次のとおりで、作り忘れはありません。

1. **build-and-test で確かめると決めていた条件（U1 で N/A にしていたもの）**
   - AC1.1.5（開く速さ）は、この段階で測り、上限の内でした（`test-results.md`）。
   - センサーは作業単位の記録だけを見るので、未完了のままに出ます。
2. **手での確かめが要る条件**
   - AC4.2.3・AC4.2.4（実機・Edge・Firefox）、NFR1.2（U1、印刷の画面）。
3. **リポジトリと公開の設定**：NFR6.3（秘密の値の検出の設定、ci-pipeline が受け持つ）。
4. **作業単位のコードの対応表に載らない、進め方や設定の要件**
   - NFR8（費用）・NFR9（テストの進め方とカバレッジ）・NFR10（公開後の確かめ）。
   - これらは、`build-and-test-summary.md` の Target Verification Matrix で1つずつ判定しています。
5. **上の1〜3の子の条件が未完了なので、つられて未完了と出た親**
   - FR1.1・FR1.2・FR5.1〜FR5.4・FR10.1（どれも AC1.1.5 だけが原因）。
   - NFR1（NFR1.2）・NFR3（NFR3.1・NFR3.2）・NFR6（NFR6.3）。

## 未完了の一覧

| ID | 種類 | 未完了の理由 | 受け持ち | この段階の確かめ |
|---|---|---|---|---|
| AC1.1.5 | 受け入れ条件 | U1 のコードの対応表で「build-and-test で測る」として N/A | U1 → build-and-test | Met（初めて 2018ms、2回目以降 249ms、実ブラウザ Chromium） |
| FR1.1・FR1.2・FR5.1・FR5.2・FR5.3・FR5.4・FR10.1 | 要件 | 子の AC1.1.5 だけが未完了。ほかの子（AC1.1.1〜AC1.1.4、AC1.3.x、AC4.1.x、AC4.3.x）は作られている | U1（U2・U3） | AC1.1.5 が Met なので、実質は満たす |
| AC4.2.3 | 受け入れ条件 | 実機の iPhone の Safari・Android の Chrome は手での確かめ | 本人 | Unverified（WebKit では通る） |
| AC4.2.4 | 受け入れ条件 | Edge・Firefox（パソコン）は手での確かめ | 本人 | Unverified（Chromium・WebKit では通る） |
| NFR1 | 要件（U1 の NFR1.2） | 実機の印刷の画面は手での確かめ | 本人 | Unverified |
| NFR3 | 要件（U1 の NFR3.1・NFR3.2） | build-and-test で測ると決めていた | build-and-test | Met（measure-load.mjs） |
| NFR6 | 要件（U1 の NFR6.3） | GitHub の画面の設定 | ci-pipeline | Unverified |
| NFR8 | 要件 | 進め方・設定の要件。コードの対応表に載らない | build-and-test・ci-pipeline | NFR8.2〜NFR8.4 は Met（依存部品3つのまま）。NFR8.1 は Unverified（ci-pipeline） |
| NFR9 | 要件 | 進め方とカバレッジの要件 | build-and-test | Met（行 99.25%、通しのテスト 43件成功、各作業単位で TDD の Red を記録） |
| NFR10 | 要件 | 公開後の確かめ | 公開の作業 | Unverified（仕組みはある：`scripts/post-deploy-check.mjs`） |

## 作られている要件（122）

- 受け入れ条件（AC）：作業単位ごとの `construction/<unit>/code-generation/traceability.json` で、作ったファイルとテストに結び付いています。
  - US1〜US3 は主に U1 と U2。
  - US1.2・US1.3・US6.2〜US6.5 は U3。
  - US5.1〜US5.4 は U4。
  - U3 の AC6.3.5（保存の形を変える版での互換の確かめ）は、初版では対象外（N/A）です。
- 要件（FR・NFR）：上の未完了の16以外は、子の受け入れ条件と作業単位の NFR がすべて作られています。
- ファイルごとの結び付きは、センサーの出力（`through`）と各作業単位の `traceability.json`・`source-manifest.json` にあります。
