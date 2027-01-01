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
  CS --> AT["ui/AddTypeButton"]
  CS --> TE["ui/TypeEditor"]
  CS --> PP["ui/PrintPanel"]
  CS --> PS["ui/PrintSheet"]
  CS --> GC["domain/GarbageCatalog"]
  CS --> WA["domain/WeeklyArrangement"]
  CS --> PSM["domain/PrintSheetModel"]
  CS --> SS["storage/SettingsStorage"]
  CS --> LOC["i18n/Localization"]
  WC --> TB["ui/TypeBadge"]
  PS --> TB
  TB --> DOT["ui/TypeDot"]
  WC --> WA
  TB --> WA
  PS --> WA
  WC --> MSG["i18n/messages"]
  AT --> MSG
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

テキストでの代わり：`CalendarScreen` が `WeekdayCalendar`・`AddTypeButton`・`TypeEditor`・`PrintPanel`・`PrintSheet` と、`GarbageCatalog`・`WeeklyArrangement`・`PrintSheetModel`・`SettingsStorage`・`Localization` を使う。`WeekdayCalendar` と `PrintSheet` はどちらも `TypeBadge`（中で `TypeDot`）を使い、`WeeklyArrangement` の曜日の名前を使う。`TypeBadge` は `WeeklyArrangement` の `spokenWeeks`・`weekdayLong` を使う。`AddTypeButton` は `messages` だけを使う。`TypeEditor` は `editorDraft` を使う。`GarbageCatalog` は `validateDraft`・`parseGarbageTypes`・`defaults` を使い、型はどれも `types` から取る。`SettingsStorage` は `browserStore` と `log` を使う。ファイルの循環の参照はありません。スタイルは `App` が `app.css` を1回取り込むだけで、部品ごとの CSS の取り込みはありません。

## GOM-4 で影響を受ける依存

3つの見出しを変える・消すときに触る見込みのある所と、その利用者です（くわしくは `architecture.md` の「見出しと読み上げ名（GOM-4 の場所）」）。

| 変える見込みの所 | 使っている所・影響 |
| --- | --- |
| `WeekdayCalendar.tsx` の `h2#calendar-heading` と `aria-labelledby` | 領域の名前「曜日カレンダー」：`src/ui/__fixtures__/screen.tsx`（`calendarRegion`・`column`・`badgeIn`）を使う部品のテスト、`WeekdayCalendar.test.tsx`、`CalendarScreen.test.tsx`（`EN_REGION` を含む）、`e2e/u1`・`u2`・`u3` の `column()`。見出しの階層のテスト（h1 → h3 になる） |
| `PrintPanel.tsx` の `h2#print-heading` の文言 | 領域の名前「印刷」：`CalendarScreen.test.tsx` 77・131行、`PrintSheet.test.tsx` 115行 |
| `TitleInput.tsx` の `label` | 欄の読み上げ名：`TitleInput.test.tsx`、`e2e/u4-print-finish.spec.ts` 76行。`data-testid="title-input"` で取るテストは影響なし |
| `messages.ts` の `calendar.heading`・`print.heading`・`print.titleLabel` | `messages.test.ts`（163・173行と全鍵の確かめ）。`calendar.heading` を消すと鍵が使われなくなる |
| `app.css` の `.card h2`・`.title-input__label` | カードの中の余白と欄の上の見た目だけ。印刷は `.print-panel` ごと隠れるので変わらない |

## GOM-2 で影響を受けた依存（記録）

曜日カレンダーの並びを直したときに見込んだ所と、その利用者です。

| 変える見込みの所 | 使っている所・影響 |
| --- | --- |
| `app.css` の `.calendar-grid`・`.calendar-column`（768px 未満と以上の両方） | `WeekdayCalendar` だけ。768px 未満の縦7行の見た目と、e2e の「流れ2」（`e2e/u1-walking-skeleton.spec.ts`：列の x・y の比較、横にはみ出さない、名前が切れない）を保つ |
| `app.css` の `.type-badge`・`.week-mark`・`.type-badge__body` | `WeekdayCalendar` と `PrintSheet`（印刷）の両方。印刷用は `.print-sheet .type-badge` などで上書きしている。印刷の1ページに収まる確かめ（`e2e/u1-walking-skeleton.spec.ts`・`e2e/u4-print-finish.spec.ts`）と、バッジの 44px 以上（`e2e/u3-language-and-safety.spec.ts`）を保つ |
| `TypeBadge` の `BadgeContent` のマークアップ（週の印の置き方を変える場合） | `WeekdayCalendar`、`PrintSheet`、`TypeBadge.test.tsx`（印・名前・読み上げ名）。読み上げ名（`badge.label`）は変えない前提 |
| `WeekdayCalendar` のマークアップ（列をまたいで行をそろえる作りに変える場合） | `CalendarScreen`（`findFocusTarget` が `calendar-column-<曜日>` の中のバッジを探す）、`WeekdayCalendar.test.tsx`、e2e の `calendar-column-<曜日>` を使う所（u1〜u3） |
| `WeeklyArrangement.arrange` の出力（行の情報を足す場合） | `CalendarScreen`、`PrintSheet`、`WeeklyArrangement.test.ts` |

## GOM-1 で変わった依存（記録）

- `WeekdayCalendar` の `onAdd`・`addState`・`AddButton`・`AddState` はなくなり、`CalendarScreen` から `AddTypeButton` を直接使う。
- `GarbageCatalog.canAddTo(weekday)` → `canAdd()`、`editorDraft.createAddDraft(weekday)` → `createAddDraft()`、`TypeEditor` の add の `weekday` はなくなった。
- 文言 `calendar.addFull` はなくなり、`calendar.add`・`calendar.empty` の文が変わった。
- スタイル `.calendar-column__add`・`.add-button*` は `.add-type*` に替わった。
