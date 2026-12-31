# 要件ごとの対応（最終の確かめ）

- 判定：**合格**（対応のない要件は 0 件）
- 出どころ：`aidlc engine sensor-traceability --stage build-and-test`
- この作業は Unit に分けていないため、担当はすべて Code Generation（段階単位）です。

| ID | 対応あり | 担当 | 対応するファイル |
| --- | --- | --- | --- |
| FR1.1 | はい | code-generation | `src/ui/WeekdayCalendar.tsx` |
| FR1.2 | はい | code-generation | `src/ui/CalendarScreen.tsx` |
| FR1.3 | はい | code-generation | `src/ui/AddTypeButton.tsx` |
| FR2.1 | はい | code-generation | `src/domain/editorDraft.ts` |
| FR2.2 | はい | code-generation | `src/ui/TypeEditor.test.tsx` |
| FR3.1 | はい | code-generation | `src/domain/GarbageCatalog.ts` |
| FR3.2 | はい | code-generation | `src/domain/GarbageCatalog.test.ts` |
| FR4.1 | はい | code-generation | `src/ui/CalendarScreen.tsx` |
| FR4.2 | はい | code-generation | `src/i18n/messages.ts` |
| NFR1 | はい | code-generation | `e2e/u2-type-customization.spec.ts`（実ブラウザ：Chromium・WebKit） |
| NFR2 | はい | code-generation | `src/ui/AddTypeButton.test.tsx`（jsdom） |
| NFR3 | はい | code-generation | `src/storage/SettingsStorage.test.ts` |
| NFR4 | はい | code-generation | `src/ui/CalendarScreen.test.tsx` |

## 対応のない要件
なし
