# 要件の対応の確かめ（GOM-2）

`aidlc engine sensor-traceability --stage build-and-test` の結果から作りました。express の進め方なので Unit はなく、どれも Code Generation（ステージ単位）で作っています。

**判定：合格（pass）**。対応が取れていない ID はありません。

| ID | 対応 | 持ち主 | 対象のファイル |
| --- | --- | --- | --- |
| FR1.1 | あり | code-generation | `src/styles/app.css` |
| FR2.1 | あり | code-generation | `src/ui/TypeBadge.tsx` |
| FR2.2 | あり | code-generation | `src/ui/TypeBadge.tsx` |
| FR2.3（変更：曜日をまたいで行をそろえる） | あり | code-generation | `e2e/u5-alignment.spec.ts` |
| FR3.1 | あり | code-generation | `e2e/u5-alignment.spec.ts` |
| FR3.2 | あり | code-generation | `e2e/u4-print-finish.spec.ts` |
| NFR1 | あり | code-generation | `e2e/u1-walking-skeleton.spec.ts` |
| NFR2 | あり | code-generation | `src/ui/TypeBadge.test.tsx` |
| NFR3 | あり | code-generation | `src/storage/SettingsStorage.test.ts` |
| NFR4 | あり | code-generation | `src/ui/TypeBadge.test.tsx` |
| NFR5 | あり | code-generation | `src/styles/app.css` |

- 見た目の位置と高さ（FR1.1、FR2.1〜FR2.3、FR3.1、FR3.2、NFR1）は、実ブラウザ（Chromium・WebKit、Playwright）で確かめています。
- 読み上げ（NFR2）と印刷の表の行の組み方は、Node＋jsdom の画面部品のテストで確かめています。
- 対応が取れていない ID：なし
