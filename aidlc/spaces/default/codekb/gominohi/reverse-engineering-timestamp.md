# Reverse Engineering Timestamp

## Run Record

- Date: 2027-01-01
- Commit: 2ec7dbd66b0ef227663ec91625874afa2905749f

この実行は、作業 `header-cleanup`（GOM-4「曜日カレンダーというヘッダーは不要。印刷というヘッダーは「タイトル（任意・３０文字まで）」にし、今表示している「タイトル（任意・３０文字まで）」のヘッダーは不要にする」）のための、リポジトリ `gominohi` の絞ったスキャン（Focused scan）です。ブランチ `feature/top-align-cells` の上で読みました。深さは Minimal です。

前のストア（作業 `top-align-cells`、コミット `53d352b`、`kind: partial`）は、GOM-2 でコードが変わったため STALE でした。決まりに従い、この実行で深く読んだ所だけを `analyzed` に記録し、前のストアの `analyzed.paths` は `shallow.paths` に下げています。前の文書のうち今回の範囲の外の記述は残し、3つの見出しの周りと、GOM-2 で変わった所（曜日カレンダーの subgrid、バッジの中の週の印の位置、印刷の表の行）を直しています。

スキャンの範囲は、記録の `inception/reverse-engineering/developer-scan.md` の「Scan Coverage」にあります。`node_modules/`・`dist/`・`coverage/`・`test-results/`・`playwright-report/` と AI-DLC 自体の導入物は開いていません。テストやビルドは動かしていません。

## Scope of Analysis

```yaml
scope_version: 1
kind: partial
intent: header-cleanup
fingerprint: 2198ac21d9fd3437af079e0bbd8ba5f53df10091
analyzed:
  paths:
    - src/ui/CalendarScreen.tsx
    - src/ui/CalendarScreen.test.tsx
    - src/ui/PrintPanel.tsx
    - src/ui/PrintPanel.test.tsx
    - src/ui/TitleInput.tsx
    - src/ui/TitleInput.test.tsx
    - src/ui/WeekdayCalendar.tsx
    - src/ui/WeekdayCalendar.test.tsx
    - src/i18n/messages.ts
    - src/i18n/messages.test.ts
    - src/styles/app.css
    - e2e/u4-print-finish.spec.ts
  components:
    - CalendarScreen
    - WeekdayCalendar
    - PrintPanel
    - TitleInput
    - messages
    - app.css
shallow:
  paths:
    - src/ui/TypeBadge.tsx
    - src/ui/TypeBadge.test.tsx
    - src/ui/TypeDot.tsx
    - src/ui/AddTypeButton.tsx
    - src/ui/AddTypeButton.test.tsx
    - src/ui/PrintSheet.tsx
    - src/ui/PrintSheet.test.tsx
    - src/ui/LanguageSwitch.tsx
    - src/ui/__fixtures__/screen.tsx
    - src/domain/WeeklyArrangement.ts
    - src/domain/model/defaults.ts
    - ./
    - src/ui/TypeEditor.tsx
    - src/ui/
    - src/domain/GarbageCatalog.ts
    - src/domain/editorDraft.ts
    - src/domain/model/types.ts
    - e2e/u1-walking-skeleton.spec.ts
    - e2e/u2-type-customization.spec.ts
    - e2e/u3-language-and-safety.spec.ts
    - e2e/u5-alignment.spec.ts
    - playwright.config.ts
    - index.html
```
