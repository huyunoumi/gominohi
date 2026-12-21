## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-21
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | src/ui/PrintPanel.tsx > saveNow / onBlur, src/ui/TitleInput.tsx > onChange (composing) | 日本語の変換中は、欄の文字を30文字に切り詰めずに持つ。変換中に欄を離れると、saveNow が切り詰める前の文字を保存に回す。31文字以上だと setTitle が TITLE_TOO_LONG で失敗し、lastFailed=true・pendingSave=true のまま知らせも出ない。変換が確定すれば compositionend が切って時計をかけるので、実害は小さい。 | 保存に回す前に、PrintPanel 側でも見た目の30文字に切る（TitleInput の clean と同じ）。または、変換中の blur は保存を見送り、確定後に保存する。いずれかの場合に、変換中の blur で31文字以上のときのテストを足す。 | New |
| R-02 | Minor | src/ui/PrintPanel.tsx > useEffect(() => stopTimer, []) | 部品が消えると時計だけを止め、未保存の文字は捨てる。画面の構成では PrintPanel が消える場面はないが、今後 PrintPanel を条件付きで描くと、入力から0.5秒以内の文字が黙って失われる。計画とテスト（「部品が消えると時計を止める」）には沿っている。 | このまま可。PrintPanel を条件付きで描く変更を入れるときは、消える前に保存する処理を足す。 | New |
| R-03 | Minor | src/ui/PrintPanel.tsx > saveNow（失敗時） | 保存に失敗した状態で欄を離れる操作を繰り返すたびに、同じ値の再保存と失敗の知らせが出る。NFR7.9「次のきっかけで保存し直す」には沿っている。知らせが連続して出ることだけが気になる。 | 対応は必須ではない。気になるなら、同じ失敗の知らせを続けて出さない。 | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| npx vitest run（PrintPanel・TitleInput・CalendarScreen・src/domain の各テスト） | PASS: 16 ファイル、213 テストが成功 | U4 の中心部分のテストはすべて成功した。依頼にある検証コマンドの結果（425 単体テスト、行カバレッジ 99.24%、gzip 86.56KB、e2e 29 件成功・1 件は意図したスキップ）は、このレビューでは再実行していない。 |
| src 内を grep（dangerouslySetInnerHTML、innerHTML、eval、fetch、sendBeacon、XMLHttpRequest、console） | 製品コードに該当なし | NFR6.6（文字として差し込む）、NFR5.8（外への通信なし）、NFR5.9（コンソールにタイトルを出さない）に反する書き方は見つからない。 |

### Summary

デバウンス、番号（revision）、印刷の同期は設計どおりに実装されている。

- **自分の保存と外からの変更の区別**: 保存のたびに番号を seenRevision へ取り込むので、自分の保存を外からの変更と取り違えない。外からの変更では、描画中に欄と未保存の印を取り消す。その後は latest ref が更新され、動いていた時計が古い値を書かない（NFR7.10）。
- **印刷の順序**: 印刷は「保存 → flushSync で見出しを描き直す → window.print」の順に、押した操作の中で同期に進む。
- **保存失敗と変換中**: 保存に失敗しても見出しと入力は残り、次のきっかけで保存し直す（NFR7.9）。変換中は時計をかけず、確定後に切って保存する。
- **安全性・プライバシー**: タイトルは文字としてだけ出す。入力欄はタイトルの1つで、autocomplete は off。通信とログにタイトルは出ない。読み込みでは UTF-16 の長さを先に確かめてから整える。
- **テスト**: テストは境界と異常系（失敗、番号、時計、変換、印刷の順序）まで書かれ、常に通るだけのテストは見当たらない。

Critical と Major の指摘はない。上の Minor はブロックしない。
