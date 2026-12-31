# Dependencies

版の一覧は `technology-stack.md` にあります。ここでは依存の役割と向きをまとめます。

## 外部の依存（本番のページに入るもの）

| 部品 | 使う場所 | 備考 |
| --- | --- | --- |
| `react` | `src/**/*.tsx` | MIT |
| `react-dom` | `src/main.tsx`、`src/ui/CalendarScreen.tsx`（`flushSync`）、`src/ui/ModalFrame.tsx`（`createPortal`） | MIT。`scheduler` も入る |
| `@tabler/icons-react` | `src/domain/model/icons.ts` だけ | MIT。名前で取り込み、使った絵だけが入る（`import *` などは ESLint で禁止、`src/lint/iconImportRules.test.ts` で確かめる） |

使用許諾は `docs/third-party-assets.md` に記録し、ビルドで `dist/third-party-licenses.txt` と各プログラムの先頭の注記を作ります（`vite.config.ts`）。ページの大きさは gzip で 200KB まで（`scripts/check-bundle-size.mjs`）。

## 外部の依存（開発・テストだけ）

Vite、TypeScript、Vitest と coverage-v8、jsdom、Testing Library、Playwright、ESLint 一式、Prettier、型定義。CI では `npm audit --omit=dev --audit-level=high` で本番の部品だけを検査します。

Dependabot（`.github/dependabot.yml`）は月1回、npm と GitHub Actions の更新をそれぞれ1つのプルリクエストにまとめます。ESLint と `@eslint/js` の大きな版上げ（9 → 10）と TypeScript の大きな版上げ（6 → 7）は、関連する部品が対応するまで止めています。

## 外部のサービス

| サービス | 使い方 |
| --- | --- |
| Vercel（Hobby） | 静的なページの配信（プレビュー・本番）。計測の機能は使わない |
| GitHub | ソース・CI・Dependabot・課題（公開後の確認の失敗のとき） |

ページから外部への通信はありません（CSP の `connect-src 'self'`、ESLint の禁止）。

## 内部の依存（モジュールの向き）

```mermaid
flowchart TD
  CS["ui/CalendarScreen"] --> WC["ui/WeekdayCalendar"]
  CS --> TE["ui/TypeEditor"]
  CS --> PP["ui/PrintPanel"]
  CS --> GC["domain/GarbageCatalog"]
  CS --> WA["domain/WeeklyArrangement"]
  CS --> PSM["domain/PrintSheetModel"]
  CS --> SS["storage/SettingsStorage"]
  CS --> LOC["i18n/Localization"]
  WC --> WA
  WC --> MSG["i18n/messages"]
  TE --> ED["domain/editorDraft"]
  GC --> VD["domain/model/validateDraft"]
  GC --> PG["domain/model/parseGarbageTypes"]
  GC --> DF["domain/model/defaults"]
  ED --> TY["domain/model/types"]
  VD --> TY
  WA --> MSG
  LOC --> MSG
  LOC --> WA
  SS --> LOG["diagnostics/log"]
  SS --> BS["storage/browserStore"]
```

テキストでの代わり：`CalendarScreen` が `WeekdayCalendar`・`TypeEditor`・`PrintPanel` と、`GarbageCatalog`・`WeeklyArrangement`・`PrintSheetModel`・`SettingsStorage`・`Localization` を使う。`WeekdayCalendar` は `WeeklyArrangement` と `messages`、`TypeEditor` は `editorDraft` を使う。`GarbageCatalog` は `validateDraft`・`parseGarbageTypes`・`defaults` を使い、型はどれも `types` から取る。`SettingsStorage` は `browserStore` と `log` を使う。ファイルの循環の参照はありません。

## GOM-1 で影響を受ける依存

追加ボタンの1つ化で触る見込みのある所と、その利用者です（部品ごとの詳細は `component-inventory.md`）。

| 変える所 | 使っている所 |
| --- | --- |
| `WeekdayCalendar` の `onAdd`・`addState`・`AddButton`・`AddState` | `CalendarScreen`、`WeekdayCalendar.test.tsx` |
| `CalendarScreen` の `openAdd`・`addState`・`EditTarget`・`FocusTarget`・`findFocusTarget` | `CalendarScreen.test.tsx`、`TypeEditor.test.tsx`（画面を描いて確かめる）、`e2e/u2-type-customization.spec.ts` |
| `TypeEditor` の `mode: 'add'` の `weekday` | `CalendarScreen`、`TypeEditor.test.tsx` |
| `editorDraft.createAddDraft(weekday)` | `TypeEditor`、`editorDraft.test.ts` |
| `GarbageCatalog.canAddTo(weekday)` | `CalendarScreen`、`GarbageCatalog.test.ts` |
| 文言 `calendar.add`・`calendar.addFull`・`calendar.addLimit`・`calendar.empty` | `WeekdayCalendar`、`CalendarScreen`、`messages.test.ts`（鍵の一覧） |
| スタイル `.calendar-column__add`・`.add-button*` | `WeekdayCalendar` |
