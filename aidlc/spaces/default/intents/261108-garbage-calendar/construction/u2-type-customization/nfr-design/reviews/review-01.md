## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-20T10:47:31Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/nfr-design/security-design.md > 3. 書き換えた保存データで止まらない（countGraphemes と Intl.Segmenter がない環境） | 既存コードでは、書記素の数え方は `src/domain/model/validateDraft.ts` の `countCharacters` にあり、モジュールの先頭で `new Intl.Segmenter('ja', ...)` を実行している。Segmenter がない環境では、この import の時点で例外になり、parseGarbageTypes も画面も読み込めない。設計は新しい `model/graphemes` の `countGraphemes` を足して「Segmenter がない環境では UTF-16 の長さで20を上限にする」と書くが、既存の `countCharacters` をどうするかを書いていない。そのままだと数え方が2か所に残り、フォールバックが効かない。 | `countCharacters` を `countGraphemes` に置き換えるか、`countGraphemes` に寄せると明記する。Segmenter の生成は、モジュール先頭ではなく、使うときに存在を確かめてから行う書き方にする。`validateDraft.ts` と `parseGarbageTypes.ts` の `itemProblem` が `countGraphemes` を使うことと、粗い上限（200）を `draftCodes` より前に置くことも書く。 | New |
| R-02 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/nfr-design/logical-components.md > 共有するもの、performance-design.md > 1. 素材の取り込み | 「線画の表の鍵は ICON_CODES と一致させる」とある。しかし実コードの `src/domain/model/icons.ts` は `Record<IconCode, Icon>` で、`IconCode` は `ICON_CODES` から作る型である。`ICON_CODES` を43個にすると、この Record は絵文字30個分の線画も要求し、型エラーになる。performance-design の「線画の表の鍵が ICON_CODES の線画13個と同じ」という確かめも、このままでは書けない。 | `ICON_CODES` を `LINE_ICON_CODES`（13）と `EMOJI_ICON_CODES`（30）に分け、`IconCode` をその和にする。線画の表は `Record<LineIconCode, Icon>`、絵文字の表は `Record<EmojiIconCode, string>` にする、と設計に書く。「足りない・余る記号がない」の確かめも、この2つの対応で書き直す。 | New |
| R-03 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/nfr-design/performance-design.md > 4. 見やすさと読み上げ（小窓） | 「後ろの画面の根（`#root` の中の小窓以外）に inert を付ける」とあるが、小窓を `#root` の中に描くと、小窓の祖先に inert を付けることになり、小窓も操作できなくなる。入れ子（確認の小窓）で inert を重ねたときの外し方（数えるのか、外す相手を覚えるのか）も書かれていない。 | 小窓を `createPortal` で `document.body` 直下に出し、`#root` 全体に inert を付ける、と決める。入れ子では、開く前の inert の状態を覚えて元に戻す（またはスタックで管理する）と書く。React のバージョンでの `inert` の属性の書き方も、code-generation で確かめる項目に足す。 | New |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/nfr-design/security-design.md > 4. 二度押し | 二度押しの印は「確かめが失敗したら下ろす」だけで、確かめを通ったあとの保存の書き込みが WRITE_FAILED で失敗し、編集画面が開いたままになる場合が書かれていない。印が立ったままだと、再度の保存や削除が永久に無視される。 | 書き込みが失敗して編集画面が開いたままになる場合も、印を下ろすと書く。画面の部品のテストに、この場合を足す。 | New |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/construction/u2-type-customization/nfr-design/security-design.md > 3（Segmenter がない環境の読み込み） | Segmenter がない環境では、読み込みの名前は粗い上限（200）だけで判定する。このとき21〜200文字の名前が読み込まれ、NFR7.4（20文字を超える名前は弾く）と食い違う。 | これを許容する例外として NFR7.4 の合格の基準に注記するか、UTF-16 の長さで代用して弾く（例：絵文字で最大でも `length` が20×最大の組み合わせの長さを超えたら弾く）と決める。 | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| 実コードとの突き合わせ（`parseGarbageTypes.ts`、`validateDraft.ts`、`icons.ts`、`types.ts`、`eslint.config.js`、`vercel.json`） | 上の2つの Major と3つの Minor | 保存データの確かめを parseGarbageTypes の1か所に置く前提（`draftCodes` が名前・記号を確かめる）は合っている。`isIconCode` は配列の `includes` で照合するため `__proto__` 等は通らず、Set に替えても安全。U1 の ESLint・CSP は変更不要で、`no-restricted-syntax` に `import * as` の禁止を足すだけで足りる。NFR の各項目の設計と traceability.json は対応している。 |

### Summary

U1 の CSP・ESLint・保存の確かめの上に載せる設計は筋が通っており、各 NFR に測れる確かめがあります。XSS（Localization の差し込み）と書き換えデータへの備えも十分で、Critical はありません。ただし、`countCharacters` のモジュール先頭の Segmenter と `Record<IconCode, Icon>` の型の2点は、現状のコードと設計がぶつかるので、Code Generation の前（または冒頭）に設計へ反映してください。
