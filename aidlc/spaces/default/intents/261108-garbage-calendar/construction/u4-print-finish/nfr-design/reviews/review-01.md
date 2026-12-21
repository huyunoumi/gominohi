## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-21
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/nfr-design/security-design.md > 3. 書き換えた保存データで止まらない（「失敗したら…ほかの区分はそのまま読み込みます」）／logical-components.md > 壊れたときに影響が及ぶ範囲（「保存データのタイトルの書き換え」の行） | 「タイトルの区分だけを空にして、種類・言語・案内は残る」という説明が、今のコードと合いません。`src/ui/CalendarScreen.tsx` の `startUp` は、区分が1つでも失敗すると（`anyFailed`）`catalog.resetToDefaults`・`localization.loadSection(null)`・`printSheet.loadSection(undefined)` で全区分を初期値に戻します。さらに `src/storage/SettingsStorage.ts` の `sectionShapeOk` は、`printTitle` が文字列でない保存データを読み込みの前に丸ごと `unreadable` にします。そのため、数値・null・配列のタイトルは `loadSection` まで届きません。31文字のタイトルは `startUp` の全区分リセットに入ります。この設計のとおりに通しのテストか `CalendarScreen` のテストを書くと、種類と言語が残るはずが残らず、失敗します。 | 次のどちらかに決めて文書に書く。(a) 今の U1 の挙動（1区分でも不正なら全区分を初期値にする）を認め、security-design 3・logical-components・NFR7.8 の確かめを「タイトルの検査が失敗すると全区分が初期値に戻り、知らせが出る」に直す。(b) 区分ごとに空へ戻すなら、`startUp` と `sectionShapeOk` を変える作業を U4 の変更対象に足す（logical-components の「保存：変更なし」も直す）。確かめは `loadSection` 単体と `startUp` 経由の両方で書く。 | New |
| R-02 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/nfr-design/performance-design.md > 2 と 3（`onSaveTitle`・`flushSync`）／security-design.md > 5 | `PrintPanel` が「自分の保存で上がった番号」を覚える方法が書かれていません。`onSaveTitle` は `Result` を返すだけなので、保存後の `revision` を PrintPanel が知れません。印刷の流れの手順3で `flushSync` が新しい revision を prop として渡すと、PrintPanel は自分の保存を外からの変更と取り違えて欄を上書きします。また手順3は「React の状態に写す」としていますが、BR1.6 は「タイトルの状態を別に持たない」としていて、言い方が揃っていません。 | `onSaveTitle` が保存後の revision も返す（または PrintPanel が保存の呼び出し直後に `printSheet.revision()` を読んで `seenRevision` を更新する）形を決める。`flushSync` で写すのは、モデルから読み直した値と番号であると書く。自分の保存のあとで欄が上書きされないことのテストを足す。 | New |
| R-03 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/nfr-design/security-design.md > 1. 入力欄 | 入力欄の設定が `type="text"`・`autocomplete="off"` だけです。ブラウザによっては、スペルチェックや入力補助の機能が入力文字を外部のサービスへ送ることがあります（Chrome の拡張スペルチェックなど）。「利用者の入力を外へ送らない」という決まりと、NFR5.8 の「通信0件」に対して穴になります。 | `spellcheck="false"`・`autocapitalize="off"`・`autocorrect="off"` を足すか、足さない理由を書く。画面の部品のテストの確かめ項目に含める。 | New |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/nfr-design/traceability.json > coverage（NFR8.3・NFR9.7・NFR9.8・NFR9.9・NFR10.3） | 上流の tech-stack-decisions.md にある NFR8.3・NFR9.7・NFR9.8・NFR9.9・NFR10.3 が、`coverage` の ID に載っていません。設計の本文では NFR9.7（performance-design 1）、NFR8.3（performance-design 4）、通しのテスト（logical-components）が扱われていますが、TDD の進め方（NFR9.9）と公開後の確認・CSP 不変（NFR10.3）の行き先はありません。 | 5つの ID を `upstream_ids` と `coverage` に足し、それぞれの行き先（該当する節）を書く。 | New |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/nfr-design/security-design.md > 3（確かめ：1MB の文字列を `performance.now()` で 50ms 以内） | 実時間の閾値を CI の jsdom 環境の単体テストに置くと、動作の遅い共有環境で不安定になる恐れがあります。長さの確認は `.length` だけなので、設計としては十分速いと言えます。 | 時間の測定を「10回の最小値」にする、または余裕のある上限にする。あわせて「`.length` の確認だけで、整える処理に入らない」ことを呼び出しの確認で示す。 | New |
| R-06 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u4-print-finish/nfr-design/security-design.md > 3 の手順1（「値がなければ空にして ok」） | 「値がなければ」が `undefined` だけを指すのか、`null` も含むのかが読み取れません。同じ節の確かめでは `null` が不正値として挙がっています。 | 手順1を「`undefined` のとき」と書き、`null` は手順2で SHAPE_INVALID になることを明記する。 | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| カバレッジ設定の確認（`vitest.config.ts`） | `include: ['src/domain/**', 'src/storage/**', 'src/i18n/**']`、`thresholds.lines: 80`。`package.json` の `test:coverage` は `src/domain src/storage src/i18n` を対象に実行する | 「カバレッジの設定は変えない」という主張は成り立つ。`src/domain/printTitle.ts` と `src/domain/PrintSheetModel.ts` は対象に入り、テストも同じ場所に置けば `test:coverage` の対象に入る。`src/ui/**` は対象外のままで、NFR9.7 と一致する。 |
| 既存コードとの突き合わせ（`CalendarScreen.tsx`・`SettingsStorage.ts`・`log.ts`・`PrintSheet.tsx`・`app.css`） | 上記 Major の食い違いが1件。それ以外の `createPrintSheet` の移設、`.toast` は `.screen-only` の中、`.modal-backdrop` は印刷で非表示、`logProblem` は記号の形の値だけを通す、という前提は確認できた | 記録にタイトルが漏れない作り（NFR5.9）と、印刷で隠す作り（BR2.3）は現状のコードで成り立つ。 |
| 依存部品・CSP | `vercel.json` の CSP は `connect-src 'self'` など。`package.json` に新しい依存部品は不要（`flushSync` は react-dom にある） | NFR8.3・NFR10.3 とも設計と矛盾しない。 |
| 通しのテストの実行環境 | `playwright.config.ts` に `chromium` と `webkit` のプロジェクトがある | Chromium は `page.pdf`、WebKit は高さ測定という分け方は妥当。 |
| 設計文書の突き合わせ | BR1.1〜BR1.6、BR2.3、BR2.5、C1・C4 との矛盾は上記以外になし | 上記の Major と Minor を除いて、設計は一貫している。 |

### Summary

U4 の NFR 設計は、NFR の条件を具体的な作りと確かめに結び付けており、React 19・Vitest・Playwright で作れる範囲に収まっています。カバレッジ設定が変更不要という主張も正しいです。主な懸念は1つで、保存データのタイトルが不正なときの「タイトルの区分だけ空にする」という説明が、今の `startUp`（全区分リセット）と `sectionShapeOk`（保存層での丸ごと拒否）に合っていません。Major は1件なので READY ですが、作る前に挙動を決めて書き直してください。
