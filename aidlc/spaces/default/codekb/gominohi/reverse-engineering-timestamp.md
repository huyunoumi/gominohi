# Reverse Engineering Timestamp

## Run Record

- Date: 2027-01-01
- Commit: 53d352b7311f85b0653a0f823a457504d495b511

この実行は、作業 `top-align-cells`（GOM-2「曜日カレンダー内のゴミ表示エリアは、縦軸にTOPにアラインを揃える。第◯週があると日にちごとで横軸でもずれてしまうので、揃えたい。」）のための、リポジトリ `gominohi` の絞ったスキャン（Focused scan）です。スナップショットの範囲は `src/ui`・`src/styles`・`src/domain`・`e2e` で、その中の曜日カレンダーの表示（マークアップとスタイル）と GOM-1 の変更を中心に読みました。深さは Minimal です。

前のストア（作業 `single-add-button` の全体スキャン、コミット `8a5bd2e`、`kind: full`）は GOM-1 でコードが変わったため STALE でした。決まりに従い、この実行で深く読んだ所だけを `analyzed` に記録し、前のストアの `analyzed.paths`（`./`）は `shallow.paths` に下げています。前の文書のうち今回の範囲の外の記述は残し、GOM-1 の差分で変わった所だけを直しています。

スキャンの範囲（深く読んだ所・目を通しただけの所・開かなかった所）は、記録の `inception/reverse-engineering/developer-scan.md` の「Scan Coverage」にあります。ビルドの出力・依存部品・テストの出力（`node_modules/`・`dist/`・`coverage/`・`test-results/`）と AI-DLC 自体の導入物は開いていません。テストやビルドは動かしていません。

## Scope of Analysis

```yaml
scope_version: 1
kind: partial
intent: top-align-cells
fingerprint: cd32371125b575af18632a1ff6d17a135adc28eb
analyzed:
  paths:
    - src/ui/WeekdayCalendar.tsx
    - src/ui/WeekdayCalendar.test.tsx
    - src/ui/TypeBadge.tsx
    - src/ui/TypeBadge.test.tsx
    - src/ui/TypeDot.tsx
    - src/ui/AddTypeButton.tsx
    - src/ui/AddTypeButton.test.tsx
    - src/ui/PrintSheet.tsx
    - src/styles/app.css
    - src/domain/WeeklyArrangement.ts
    - src/domain/model/defaults.ts
  components:
    - WeekdayCalendar
    - TypeBadge
    - TypeDot
    - AddTypeButton
    - PrintSheet
    - WeeklyArrangement
    - app.css
shallow:
  paths:
    - ./
    - src/ui/CalendarScreen.tsx
    - src/ui/TypeEditor.tsx
    - src/ui/
    - src/domain/GarbageCatalog.ts
    - src/domain/editorDraft.ts
    - src/domain/model/types.ts
    - src/i18n/messages.ts
    - e2e/u1-walking-skeleton.spec.ts
    - e2e/u2-type-customization.spec.ts
    - e2e/u3-language-and-safety.spec.ts
    - e2e/u4-print-finish.spec.ts
    - playwright.config.ts
```
