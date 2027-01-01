# 要件の対応の確かめ（GOM-4）

`aidlc engine sensor-traceability --stage build-and-test` の結果から作りました。express の進め方なので Unit はありません。どの ID も Code Generation（ステージ単位）で作っています。

**判定：合格（pass）**。対応が取れていない ID はありません。

| ID | 対応 | 持ち主 | 対象のファイル |
| --- | --- | --- | --- |
| FR1.1 | あり | code-generation | `src/ui/WeekdayCalendar.tsx` |
| FR1.2 | あり | code-generation | `src/ui/CalendarScreen.test.tsx` |
| FR2.1 | あり | code-generation | `src/i18n/messages.ts` |
| FR2.2 | あり | code-generation | `src/ui/PrintSheet.test.tsx` |
| FR3.1 | あり | code-generation | `src/ui/TitleInput.tsx` |
| FR3.2 | あり | code-generation | `src/ui/PrintPanel.tsx` |
| FR3.3 | あり | code-generation | `src/ui/TitleInput.test.tsx` |
| NFR1 | あり | code-generation | `src/ui/WeekdayCalendar.test.tsx` |
| NFR2 | あり | code-generation | `src/styles/app.css` |
| NFR3 | あり | code-generation | `e2e/u6-header-cleanup.spec.ts` |
| NFR4 | あり | code-generation | `e2e/u6-header-cleanup.spec.ts` |

- 見出しの有無、読み上げ名、見出しの段は、Node＋jsdom の部品のテストで確かめています。
- 画面に出る文字、欄の名前、保存して再読み込みしたあとの値、画面の撮影は、実ブラウザ（Chromium・WebKit、Playwright）で確かめています。
- 対応が取れていない ID：なし
