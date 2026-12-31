# Reverse Engineering Timestamp

## Run Record

- Date: 2027-01-01
- Commit: 8a5bd2e988776160376d0e82cb8070ca22457ed3

この実行は、作業 `single-add-button`（GOM-1「ごみ追加ボタンは各日にちではなく、追加ボタンを曜日カレンダーと印刷の間に１つだけ用意する」）のための、リポジトリ `gominohi` の初回の全体スキャンです（ストアは NO_STORE）。深さは Minimal です。スキャンの範囲（深く読んだ所・目を通しただけの所・開かなかった所）は、記録の `inception/reverse-engineering/developer-scan.md` の「Scan Coverage」にあります。ビルドの出力・依存部品・テストの出力（`node_modules/`・`dist/`・`coverage/`・`test-results/`）と AI-DLC 自体の導入物は開いていません。テストやビルドは動かしていません。

## Scope of Analysis

```yaml
scope_version: 1
kind: full
intent: single-add-button
fingerprint: e97ae5691500dda5edd3568c024dd479a3fba02a
analyzed:
  paths:
    - ./
  components:
    - main
    - App
    - CalendarScreen
    - WeekdayCalendar
    - TypeBadge
    - TypeDot
    - TypeEditor
    - NameInput
    - IconPicker
    - ColorPicker
    - ScheduleInput
    - ModalFrame
    - ConfirmDialog
    - PrintPanel
    - TitleInput
    - MobilePrintHint
    - PrintSheet
    - NoticeList
    - NoticeCard
    - SavedToast
    - LanguageSwitch
    - ResetButton
    - ErrorBoundary
    - useRovingRadio
    - browserLanguages
    - globalErrors
    - GarbageCatalog
    - WeeklyArrangement
    - PrintSheetModel
    - editorDraft
    - printTitle
    - model
    - SettingsStorage
    - browserStore
    - Localization
    - messages
    - detectLanguage
    - log
    - app.css
    - serve-dist
    - check-bundle-size
    - post-deploy-check
    - CI
shallow:
  paths:
    - src/domain/model/__fixtures__/
    - src/storage/__fixtures__/
    - src/lint/
    - e2e/u1-walking-skeleton.spec.ts
    - e2e/u3-language-and-safety.spec.ts
    - e2e/u4-print-finish.spec.ts
    - LICENSE
```
