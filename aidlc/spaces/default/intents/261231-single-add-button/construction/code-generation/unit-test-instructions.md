# 単体テストの手順：追加ボタンを1つにする（GOM-1）

## 道具と設定

- Vitest（jsdom）と React Testing Library。設定は既存の `vitest.config.ts` と `src/test-setup.ts` のまま使う（変えない）。
- 新しい部品は足さない。

## この作業のテストを動かすコマンド

テストを先に書く前（Step 2）から動かせるコマンドです。この作業で触れるテストのファイルだけを指定します。

```bash
npx vitest run src/domain/editorDraft.test.ts src/domain/GarbageCatalog.test.ts src/i18n/messages.test.ts src/ui/AddTypeButton.test.tsx src/ui/WeekdayCalendar.test.tsx src/ui/TypeEditor.test.tsx src/ui/CalendarScreen.test.tsx src/ui/ScheduleInput.test.tsx
```

- `src/ui/AddTypeButton.test.tsx` は Step 8 で作ります。それより前は、このファイルを除いて動かします。

```bash
npx vitest run src/domain/editorDraft.test.ts src/domain/GarbageCatalog.test.ts src/i18n/messages.test.ts src/ui/WeekdayCalendar.test.tsx src/ui/TypeEditor.test.tsx src/ui/CalendarScreen.test.tsx src/ui/ScheduleInput.test.tsx
```

通しのテスト（Step 11）は、この作業で触れる流れのファイルだけを動かします（先に `npm run build` が要ります）。

```bash
npx playwright test e2e/u2-type-customization.spec.ts
```

## 期待するカバレッジ

- プロジェクト全体の行カバレッジ 80% 以上（`vitest.config.ts` の設定。team.md）。これは全体のテストで測るもので、Build and Test が `npm run test:coverage` で確かめます。上のファイル指定のコマンドでは判定しません。
- 下限の設定は変えません。

## 新しく書くテスト（要件ごと、Minimal）

| 要件 | テスト |
| --- | --- |
| FR1.1 | `WeekdayCalendar.test.tsx`：列の中に追加ボタンがない |
| FR1.2 | `CalendarScreen.test.tsx`：追加ボタンが1つで、曜日カレンダーと印刷の間にある |
| FR1.3 | `AddTypeButton.test.tsx`：記号と文字、読み上げの名前（日本語・英語）／`messages.test.ts`：文言 |
| FR2.1 | `editorDraft.test.ts`：曜日なしの下書き／`TypeEditor.test.tsx`・`CalendarScreen.test.tsx`：曜日が選ばれていない状態で開く |
| FR2.2 | `editorDraft.test.ts`：`WEEKDAY_NONE`／`TypeEditor.test.tsx`：案内が出て保存されない |
| FR3.1 | `GarbageCatalog.test.ts`：`canAdd()` の 19・20 の境目／`AddTypeButton.test.tsx`・`CalendarScreen.test.tsx`：押せないときと理由 |
| FR3.2 | `GarbageCatalog.test.ts`：`WEEKDAY_FULL` で断られる／`CalendarScreen.test.tsx`：保存で案内が出る |
| FR4.1 | `CalendarScreen.test.tsx`：やめたときと全部削除したあとのフォーカス |
| FR4.2 | `messages.test.ts`・`CalendarScreen.test.tsx`：直した案内 |
| NFR2 | `AddTypeButton.test.tsx`：読み上げの名前と理由の結び付き |

各部品に正常の流れのテストが1件以上あり、境目（19・20種類、曜日0個、5種類の曜日）と失敗の流れ（押せない、保存できない）も入れます。

## 置き換え・差し替え

- 保存の部品（`SettingsStorage`）はテスト用の保存領域を使う既存の作り（`src/ui/__fixtures__/screen.tsx`）のまま使い、新しい差し替えは作りません。
- 20種類・5種類の状態は、既存のテスト用の初期データの作り方で用意します。

## テストのデータ

- 種類の名前は、既存のテストと同じく、個人を特定できない一般的な名前（「燃えるゴミ」など）を使います。
