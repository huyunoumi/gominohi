## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-21T00:00:00Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | src/domain/model/parseGarbageTypes.ts > RAW_NAME_MAX_UTF16 and itemProblem | 保存の入口（validateDraft）は名前を見た目の20文字で許すのに、読み込みの入口は UTF-16 で200を超えると `NAME_RAW_TOO_LONG` で弾く。コメントの「20書記素はつないだ絵文字でもこれより短い」は誤り。家族の絵文字 👨‍👩‍👧‍👦 は1文字で11コードユニットなので、20個並べた名前は書記素20・UTF-16 で220となり、保存はできるのに次の起動で読み込みに失敗する。読み込みに失敗すると全区分が初期値に戻るため、利用者の設定がすべて消える。テストは `あ`×201 と `あ`×200 しか見ておらず、この食い違いを検出できない。 | 上限を実際に起こりうる最大値に合わせる。たとえば 20書記素 × 最長の1書記素分の余裕を持たせた値（例：1000）に上げるか、書記素を数える前の粗い止めを「異常に長い文字列の防止」だけにする。そのうえで、家族の絵文字を20個並べた名前が保存→読み込みの往復で残るテストを足す。誤ったコメントも直す。 | New |
| R-02 | Minor | src/ui/NameInput.tsx > onCompositionEnd / onChange | 変換の確定時（compositionend）に20文字へ切る処理がない。Chrome は最後の input を変換中の扱いで先に出し、そのあと compositionend を出すので、確定後も21文字以上の値が残り、欄を離れる（blur）まで切られない。単体テストは compositionEnd のあとに別の change を人工的に起こしているため、実際のブラウザの順番を再現していない。保存は blur のあとの値で行われるので壊れはしないが、code-summary.md の「変換が終わってから20文字に切ります」と実際の動きが合わない。 | onCompositionEnd で `event.currentTarget.value` を clean にかけて onChange に渡す。テストは compositionEnd の直後に切られることを、追加の change なしで確かめる形に直す。 | New |
| R-03 | Minor | src/ui/ModalFrame.tsx > onKeyDown | Escape を `event.nativeEvent.isComposing` で除外していない。日本語の変換中に Escape で変換を取り消すと、ブラウザによっては編集画面の閉じる処理（保存せず閉じる確認）まで起動する。Chrome は変換中の key を `Process` にするため起きにくいが、Safari などは保証できない。 | `event.nativeEvent.isComposing`（または keyCode 229）のときは Escape を無視する。1件テストを足す。 | New |
| R-04 | Minor | src/ui/ModalFrame.tsx > syncInert と #root（SavedToast の位置） | 小窓が開いている間は #root 全体が inert になる。知らせ（SavedToast）が #root の中にあるため、小窓を開いたまま出る知らせ（たとえば書き込み失敗）は支援技術に届かない。現状は保存・削除と同時に小窓が閉じるので影響は小さいが、前提が書かれていない。 | 知らせを小窓の外（body 直下）へ出すか、小窓が開いている間は知らせを出さない前提を設計の注意として書き残す。 | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| npm run lint | PASS（エラーなし） | 手元で再実行して確認した。 |
| npm run typecheck | PASS | 手元で再実行して確認した。 |
| npx vitest run src | PASS（367 件すべて成功） | 報告どおり。ただし NameInput の変換確定と、つないだ絵文字の保存と読み込みの往復は、実際の挙動を再現するテストがない。 |
| grep（dangerouslySetInnerHTML・innerHTML・fetch・XMLHttpRequest・sendBeacon・WebSocket・URL） | 該当なし（`vite-env.d.ts` の型のコメントのみ） | 外部への送信と生の HTML 挿入はない。project.md の Forbidden（サーバーなし・外部送信なし・計測なし）に反する点は見つからなかった。 |
| 計画から外れた点の確認 | 受け入れ可能 | testid を U1 のまま使う、「確認：」への文言変更、ガラスの絵に `IconGlassFull` を使う、開発者エージェントを使わず会話内で作る、のいずれも理由が妥当で、検証コマンドが通っている。エージェントを使わなかった点は本人の選択として記録されている。 |

### Summary

ModalFrame の重なりと inert、フォーカスの閉じ込め、ConfirmDialog、TypeEditor の保存・破棄・削除、editorDraft は、読んだ範囲で筋が通っており、lint・型・367 件のテストも手元で通った。重要な問題は1点で、読み込み時の名前の粗い上限（UTF-16 で200）が、保存で許される20書記素（つないだ絵文字なら220）より小さく、保存した設定が次の起動で全消去されうる。Major は1件のみ（2件以下）で Critical はないため READY とするが、この上限は修正を強く勧める。
