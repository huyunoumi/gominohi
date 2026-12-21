# 安全とプライバシーの作り（security-design） — U3 言語と設定の守り（u3-language-and-safety）

参照：
- 条件 `construction/u3-language-and-safety/nfr-requirements/security-requirements.md`（NFR5.10・NFR5.11・NFR6.7・NFR7.11〜NFR7.15）
- U3 の設計 `construction/u3-language-and-safety/functional-design/rules.md`（BR1.2・BR2・BR3・BR4）
- 決定 `inception/domain-design/decisions.md`（ADR-006）
- U1・U2・U4 の作り（U3 でもそのまま使う）

## 1. 壊れた内容を開いただけで消さない（NFR7.11）

守りは「画面が自動で書かない」ことで作ります（BR2.1）。

- **起動の流れ**：`startUp` は `register` だけを呼び、`save`・`saveAll` は呼ばない（U1 から同じ）。
- **U3 で足す処理**：言語の自動の決定、カードの表示、警告のカードを閉じる操作も、書き込みをしない。
- **`protected` の状態**：`SettingsStorage` の状態に足し、`status()` で返す（今は false 固定）。
  - true になるとき：`load()` が unreadable を返したとき、`reportUnreadable` が呼ばれたとき。
  - false になるとき：`write()` が成功したとき。
- **`unreadable`**：開いたときの記録なので、書き込みが成功しても残す。
- **読み込めなかった警告のカード**：表示の元は CalendarScreen の状態（`loadWarning`）。設定を変える操作の書き込みが成功したら、CalendarScreen が `loadWarning` を `hidden` にする（BR2.2）。`status()` の値からは決めない。画面の部品のテストで、壊れた内容で起動 → 種類を保存 → 警告が消える、を確かめる。
- **保存の層の窓口**：書き込みを止める仕組みは足さず、窓口を変えない。代わりに、起動からの書き込みの回数をテストで見張る。

| テスト | 内容 |
|---|---|
| 保存の層の単体テスト | 壊れた JSON・区分の不正で `protected` が true になる。書き込みが成功すると false、失敗すると true のまま |
| CalendarScreen のテスト | 書き込みを数える偽物の保存領域を使う。<br>壊れた内容のまま起動し、警告のカードを閉じる → 書き込み0回、保存内容は元の文字列のまま。<br>続けて種類を保存する → 書き込み1回、新しい内容になる |
| 通しのテスト | 壊れた内容を入れて開き、何もせず開き直す → 保存内容はそのまま。<br>種類を保存する → 上書きされる |

## 2. 新しい版の内容を消さない（NFR7.12）

- U1 の `readOnly` をそのまま使う。`save`・`saveAll` は `NEWER_VERSION_READ_ONLY` を返し、書かない。
- 画面は新しい版の警告を出す。保存に失敗するたびに出し直す（BR3.4）。
- テスト：版 2 の保存内容で起動する。種類の保存・言語の切り替え・最初の状態に戻すのどれをしても、保存内容が変わらないこと。

## 3. 言語の値の確かめ（NFR7.13・NFR5.10）

- `Localization.loadSection` は U1 のまま、`ja`・`en`・`null`・`undefined` 以外を `LANGUAGE_UNKNOWN` で弾く。
- 弾いたら、区分の値を null にし、表示の言語は `detectLanguage` で決める（U3 で足すこと）。
- これは区分の不正なので、U1 の BR4.3 のとおり種類・タイトル・案内も初期値にし、読み込めなかった警告を出す。
- ブラウザの言語の値は `detectLanguage` に渡すだけ。区分にも記録にも画面にも出さない。
- 言語の区分に書くのは、`setLanguage` で選んだ値だけ。
- テスト：
  - 言語の値が `'fr'`・`1`・`[]`・1000文字の文字列のデータで起動する。画面が出て、区分の写しが null で、警告が出ること。
  - ブラウザの言語で表示を決めたあとに言語以外を保存すると、書かれる言語の区分が null であること。
  - 通しのテストで、言語を切り替えて開き直すまでの間、自分のアドレス以外への通信が0件であること（U1 の NFR5.1 のテストを広げる）。

## 4. 記録に設定の中身を出さない（NFR5.11）

- 記録の関数（`logProblem`）に渡すのは、U1 のとおり `event`・`code`・`section`・`errorName` だけ。
- U3 で足す記録（言語の不正、守りの状態）も同じ形にする。
- テスト：記録の関数を見張る。秘密の印の文字（例：`SECRET_NAME`・`SECRET_TITLE`）を、壊れた保存内容・不正な区分に入れておき、書き込みの失敗も起こす。どの場合も、記録のどこにも印が含まれないこと。

## 5. 固定の文言だけを出す（NFR6.7）

- カードと確認の文は `messages.ts` の固定の文言にし、利用者の文字を差し込まない（差し込みの引数を持たない文言にする）。
- 種類の名前とタイトルは、U1・U4 のとおり React の文字の差し込みで出す。

## 6. 戻す操作の取り消し（NFR7.14）

- 確認の小窓は U2 の ConfirmDialog を使う。
- やめる・Escape・外側を押すと、`onCancel` だけを呼ぶ。`resetToDefaults`・`clearTitle`・`saveAll` は呼ばない。
- テスト：書き込みを数える偽物を使い、やめる・Escape のどちらでも書き込み0回で、画面が変わらないこと。

## 7. 保存できない環境（NFR7.15）

- 読み取りの例外は U1 のとおり `unavailable`、書き込みの例外は `WRITE_FAILED` にする。
- どちらも画面は止めず、保存できない警告のカードを出す（BR3.1・BR3.4）。
- 通しのテストでは、`addInitScript` で `Storage.prototype.getItem`・`setItem` を例外にしてから開く。

## Assumptions & Open Questions

- [assumption] 書き込みの例外の名前（`QuotaExceededError` など）は利用者の文字を含まないので、記録に出してよい。
