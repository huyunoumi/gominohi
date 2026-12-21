## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 指示に Date for this review: の行がなかったため記載なし
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u3-language-and-safety/nfr-design/performance-design.md > 1. 表示の言語を決める、および logical-components.md > 文言の行（Localization.ts） | 今の `createLocalization()` は引数なしで、表示の言語を `'ja'` の定数にしている。`setLanguage` は区分の値 `saved` も書き換える。設計は「表示の言語を状態にし、`setLanguage` で変える」と書くだけで、起動時にブラウザの言語で決めた値を、区分を null のままにして入れる手段を決めていない。`setLanguage` を使うと区分が非 null になり、NFR5.10 と ADR-006 に反する。さらに、今の `startUp` は種類・タイトルのどれかが不正なら `localization.loadSection(null)` で言語の区分も消す。BR1.2 の例外（有効な言語 ja・en は残す）に合わせた書き換えが設計に出てこない。`loadSection` の失敗結果を `reportSectionFailures` に渡す順序の変更も書かれていない。実装者がここを推測することになる | Localization の窓口に、区分を変えずに表示の言語だけを決めるもの（例：`createLocalization({ initialLanguage })` や、区分と別の表示用の値を持つ作り）を明記する。`startUp` の新しい手順を書く：load、言語の区分の確認（失敗結果を保持）、`detectLanguage`、catalog 作成、他の区分の読み込み、全体を初期値に戻すときも有効な言語は残す、`reportSectionFailures` に言語の失敗も含める。あわせて、この手順のテスト（言語は有効で種類だけ不正のとき、言語が残ること）を security-design または performance-design に足す | New |
| R-02 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u3-language-and-safety/nfr-design/security-design.md > 3. 言語の値の確かめ（traceability.json の NFR5.1・NFR5.10 の対応先） | traceability は NFR5.1 を「security-design 3 で外への通信なし（U1 の通しのテストを広げる）」としているが、3 のテスト欄には単体テストと CalendarScreen のテストしかなく、言語を切り替える流れで外への通信が0件であることを確かめる通しのテストが書かれていない。NFR5.10 の確かめ方にはそれが含まれる | 3 のテスト欄に、通しのテストで言語の切り替えと開き直しの間に外への通信が0件であることを足す | New |
| R-03 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u3-language-and-safety/nfr-design/performance-design.md > 3. 幅 320px でのはみ出し、6. 確かめ方の作り（NFR2.4） | NFR2.4 の合格の基準と確かめ方は「カードを4枚とも出した状態」で幅を測るとしている。設計は「同時に出せるのは最大で警告2枚＋案内」という前提に置き換え、4枚そろった状態を通しで測らない。4種類のカードそれぞれの確認は部品のテストになるが、jsdom では幅を測れない | 4枚を同時に出すテスト用の入口（部品のテストではなく通しのテストで、`NoticeList` に4枚を直接出させるなど）を作るか、条件側を「実際に出せる最大の組み合わせ」に改める。どちらにしても条件と確かめ方をそろえる | New |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u3-language-and-safety/nfr-design/performance-design.md > 4. 読み上げ（NFR4.10） | NFR4.10 の「カードが出てもフォーカスを動かさない」「閉じるボタンの名前（お知らせを閉じる／Close notice）」の作りとテストが書かれていない。また「同じ要素の表示を切り替える」方式では、非表示（`display: none`）から表示に切り替えた `role="alert"` が読み上げられるかは、読み上げソフトによって差がある | 閉じるボタンの名前とフォーカスを動かさないことを、作りとテスト（部品のテスト）に足す。出し直しの読み上げは、非表示から切り替えた要素で確かめた範囲（Chromium・WebKit の通しのテストで DOM の状態を確認する程度）と、確かめない範囲を書き添える | New |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u3-language-and-safety/nfr-design/security-design.md > 1. 壊れた内容を開いただけで消さない（`protected` の状態） | BR2.2 は、書けたら `protected` を false にし、読み込めなかった警告のカードを消すとしている。一方で `unreadable` は書き込み後も true のままにする設計なので、カードの表示は `status()` のどちらの値でも決められない。カードを消す元になる値が決まっていない | カードの表示の元（例：CalendarScreen の状態で、書き込みの成功時に読み込めなかった警告を消す）を明記し、「書き込み成功後に警告が消える」画面の部品のテストを足す | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| nfr-design/traceability.json（センサー） | 依頼文のとおり通過 | NFR の ID は16件すべて対応先あり。ただし NFR5.1 の対応先に通しのテストの記述がない（上の Minor） |
| 既存コードとの照合（`SettingsStorage.ts`・`Localization.ts`・`CalendarScreen.tsx`・`ConfirmDialog.tsx`・`GarbageCatalog.ts`） | 確認済み。テスト・ビルドは実行していない（設計の審査のため） | `protected` は今は false 固定で、設計どおり足せる。`ConfirmDialog` の props（message・okLabel・cancelLabel・danger・onConfirm・onCancel）と、やめる・Escape・外側が onCancel になる点は設計の前提と一致する。`createGarbageCatalog` は作成時に `options.language()` で初期値を入れるため、言語を先に決める順序の入れ替えは必要で、実現できる。`logProblem` は項目を絞って記号以外を捨てるので NFR5.11 の守りは既存のとおり効く。新しい依存部品はない |

### Summary

NFR1.5〜NFR7.15 のすべてに実装できる作りとテストの方針があり、BR1〜BR4・ADR-006 とも矛盾せず、新しい依存部品もない。主な懸念は、起動時にブラウザの言語を区分なしで Localization に入れる窓口と、BR1.2 の例外（有効な言語は残す）に合わせた `startUp` の書き換えが設計に書かれていないこと（Major 1件）。残りは Minor で、Major は2件以下のため READY とする。
