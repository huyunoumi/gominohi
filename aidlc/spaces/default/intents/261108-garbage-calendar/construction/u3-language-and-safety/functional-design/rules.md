# 決まり（rules） — U3 言語と設定の守り（u3-language-and-safety）

参照：
- 要件 `inception/requirements-analysis/requirements.md`（FR1.1・FR1.3・FR7.3・FR7.4・FR8・FR9）
- ストーリー `inception/user-stories/stories.md`（US1.2・US1.3・US6.2〜US6.5）
- 決定 `inception/domain-design/decisions.md`（ADR-006・ADR-007）
- 約束 `inception/contract-design/contract-summary.md`（C1・C3・C4、reset_flow）
- 画面の詳しいデザイン `inception/refined-mockups/interaction-spec.md`・`mockups.md`
- データの形 `construction/u3-language-and-safety/functional-design/entities.md`
- 回答 `construction/u3-language-and-safety/functional-design/functional-design-questions.md`（Q1〜Q5 すべて A）

下の YAML が正本です。理由の記号（code）は C1 の一覧のものを使い、新しい記号は足しません。U1・U2・U4 の決まりは U3 でもすべて有効です。この文書の ID は U3 の中だけの番号です。

```yaml
rules:
  # BR1 表示の言語（Localization）
  - id: BR1.1
    statement: 表示の言語は、保存された言語、なければブラウザの好みの言語の先頭で決める
    category: calculation
    applies_to: Localization の表示の言語、detectLanguage
    trigger: 開いたとき
    logic: "IF 言語の区分が ja か en THEN それ。ELSE（null・値なし・missing・初期値で開くとき）IF ブラウザの好みの言語の並び（navigator.languages、なければ navigator.language）の先頭が ja か ja- で始まる（大文字小文字を区別しない） THEN ja ELSE en。並びが空でも en。ブラウザの言語で決めた値は書かない（区分は null のまま。ADR-006）"
    violation: なし
    source: [FR9.2]
  - id: BR1.2
    statement: 言語の区分は、ほかの区分より先に読む
    category: policy
    applies_to: 起動の流れ（CalendarScreen の startUp）
    trigger: 開いたとき、load が ok のとき
    logic: "どの load の結果でも、GarbageCatalog を作る前に表示の言語を決め、その言語で作る（作った時点で入る初期値の名前が表示の言語になる）。ok なら言語の区分を読んでから、種類・タイトル・案内の区分を読む。ok 以外（missing・unavailable・unreadable・newer）は言語の区分なしとして BR1.1 で決める。種類・タイトル・案内のどれかが不正なら U1 の BR4.3 のとおりそれらを初期値にするが、有効な言語の区分（ja・en）は残す（BR4.3 の例外。言語は表示の好み）。このとき初期値の名前は残した言語の名前。言語の区分が不正（LANGUAGE_UNKNOWN）なら、それも区分の不正なので U1 の BR4.3 のとおり種類・タイトル・案内も初期値にし、言語の区分を null にして BR1.1 のブラウザの言語で決める。保護中の最初の書き込みでは、言語の区分は残した値（ja・en）か null を書く"
    violation: "LANGUAGE_UNKNOWN を記録に出し、BR3.1 の読み込めなかった警告を出す"
    source: [FR1.1, FR9.2, FR7.4]
  - id: BR1.3
    statement: 画面で言語を切り替えたら、すぐ表示を変えて、選んだ言語を保存する
    category: policy
    applies_to: LanguageSwitch、Localization.setLanguage
    trigger: 選択の部品で言語を選んだとき
    logic: "setLanguage で表示の言語と区分の値を変える（ja・en 以外は LANGUAGE_UNKNOWN で何も変えない）。画面の文言・週の印・一覧表の空の見出し・タブの名前（document.title）・html の lang を新しい言語にする。言語の区分を保存し、書けたら「保存しました」を出す。今と同じ言語を選び、かつ区分の値も同じ（すでに保存してある）ときは何もしない。ブラウザの言語で決まっていて区分が null のときは、同じ言語を選んでも保存する"
    violation: "書けなければ BR3.4 のカード。表示は新しい言語のまま"
    source: [FR9.1, FR9.3, FR9.5]
  - id: BR1.4
    statement: 種類の名前とタイトルは翻訳しない。初期の5種類の名前は、入れるそのときの言語で入れる
    category: policy
    applies_to: GarbageCatalog の初期化・resetToDefaults、言語の切り替え
    trigger: 初期値を入れるとき、言語を切り替えたとき
    logic: "初期値の名前は Localization.defaultTypeNames(今の言語) から取る（ADR-007）。一度入れた名前は利用者の名前として扱い、言語を切り替えても変えない。タイトルも変えない"
    violation: なし
    source: [FR1.1, FR9.4, FR9.4a]

  # BR2 壊れた内容の守り（SettingsStorage）
  - id: BR2.1
    statement: 読み込めなかったら保護中にし、設定を変える操作まで何も書かない
    category: policy
    applies_to: SettingsStorage
    trigger: load が unreadable のとき、reportUnreadable が呼ばれたとき
    logic: "protected を true にする。保護中は、自動の書き込み（ブラウザの言語での決定、起動時の写しの登録など）をしない。register は写しを変えるだけで書かない（U1 から同じ）。save・saveAll は、設定を変える操作（BR2.2）からだけ呼ばれる。保存の層は protected を見て書き込みを止めることはせず、守りは「画面が自動で書かない」ことで成り立つ。そのため、起動から最初の操作までに書き込みが一度も起きないことをテストで確かめる。status().protected は、unreadable の読み込みと reportUnreadable で true になる"
    violation: なし
    source: [FR7.4]
  - id: BR2.2
    statement: 守りを解くのは、設定を変える操作による書き込みだけ
    category: policy
    applies_to: SettingsStorage.save / saveAll、各操作
    trigger: 保護中に書き込みが成功したとき
    logic: "守りを解く操作：種類の保存（追加・変更）・削除、タイトルの保存、言語の切り替え、「収集日は例です」の案内を閉じる、最初の状態に戻す（Q1：A）。その操作の書き込みでは、今の画面の中の全区分（初期値を含む）を今の版で書き、壊れた内容を上書きする。書けたら protected を false にし（unreadable は開いたときの記録なので true のまま）、読み込めなかった警告のカードを消す。警告のカードを閉じる操作は書かない（BR3.3）。書けなければ protected のまま（次の操作でまた書こうとする）"
    violation: "書けなければ BR3.4"
    source: [FR7.4]
  - id: BR2.3
    statement: 新しい版の設定があるときは、どの操作でも書かない
    category: policy
    applies_to: SettingsStorage（U1 の BR4.4 の画面の扱い）
    trigger: load が newer のとき
    logic: "U1 の BR4.4 のとおり readOnly で、save・saveAll は NEWER_VERSION_READ_ONLY を返す。画面は BR3.1 の新しい版の警告を出す。操作のたびの扱いは BR3.4"
    violation: なし
    source: [FR7.4]

  # BR3 お知らせのカード（CalendarScreen・NoticeCard）
  - id: BR3.1
    statement: 開いたときの結果に合わせてカードを出す
    category: policy
    applies_to: CalendarScreen、NoticeCard
    trigger: 開いたとき
    logic: "unavailable → 保存できない警告。unreadable（読み込み・区分の確かめ） → 読み込めなかった警告。newer → 新しい版の警告。案内の区分が閉じていなければ（missing・初期値で開いた場合を含む） → 案内。見出しの下に、警告（保存できない → 読み込めなかった → 新しい版）→ 案内の順に縦に並べる。案内は role=status、警告は role=alert。文言は日本語・英語の両方を持つ（Q5：A）。カードは印刷には出さない。例の収集日のままでも、印刷の前に知らせは出さない（AC1.2.4、U4 の印刷の流れのまま）"
    violation: なし
    source: [FR1.3, FR7.3, FR7.4]
  - id: BR3.2
    statement: 案内は、× を押すか種類を保存したら消し、閉じたことを保存する
    category: policy
    applies_to: 「収集日は例です」の案内、notices の区分
    trigger: 案内の × を押したとき、種類を保存（追加・変更）したとき
    logic: "dismissed を true にして案内を消す。× のときは案内の区分を保存する（「保存しました」は出さない）。種類の保存のときは、種類と案内の区分を1回で書く（「保存しました」は U1 のとおり出す）。削除では消さない。最初の状態に戻したら dismissed を false にする（BR4.2）"
    violation: "書けなくても画面の中では消す。BR3.4 のとおりカードを出し直す（短い失敗の知らせは出さない）"
    source: [FR1.3, FR8.2]
  - id: BR3.3
    statement: 警告のカードは閉じても何も書かない
    category: policy
    applies_to: 警告のカード（保存できない・読み込めなかった・新しい版）
    trigger: 警告のカードの × を押したとき
    logic: "そのカードを画面の中で消すだけ。保存しない。次に開いたとき同じ状態なら、また出す"
    violation: なし
    source: [FR7.3, FR7.4]
  - id: BR3.4
    statement: 使っている途中で書けなかったら、警告のカードを出し直す
    category: policy
    applies_to: CalendarScreen の各保存（種類・タイトル・言語・案内・最初の状態に戻す）
    trigger: save・saveAll が失敗したとき
    logic: "STORAGE_UNAVAILABLE・WRITE_FAILED → 保存できない警告を出す（閉じていても出し直す）。NEWER_VERSION_READ_ONLY → 新しい版の警告を出す（閉じていても出し直す）。U3 からは、U1 の BR4.5 の短い失敗の知らせ（save-failed）は出さず、このカードで知らせる（BR4.5 の「専用の知らせは U3」。alert の読み上げを重ねないため）。カードがすでに出ていれば、出し直しても読み上げは1回（同じカードを作り直さない）。画面の中の内容は変えたとおりに保つ。後の保存で書けたら、保存できない警告を消す"
    violation: なし
    source: [FR7.3, NFR7]

  # BR4 最初の状態に戻す（CalendarScreen）
  - id: BR4.1
    statement: 最初の状態に戻す前に確認する
    category: policy
    applies_to: 「最初の状態に戻す」ボタン、ConfirmDialog
    trigger: ボタンを押したとき
    logic: "確認の小窓を出す。文は「最初の状態に戻しますか？ 種類・収集日・タイトルが初期値に戻ります。」（en: Reset to defaults? Garbage types, collection days, and the title will be reset.）。ボタンは「やめる」と「戻す」（en: Cancel / Reset）。やめる・Escape・外側を押す → 何も変えず、フォーカスをボタンに戻す"
    violation: なし
    source: [FR8.1]
  - id: BR4.2
    statement: 戻すときは、種類・順・タイトル・案内を初期値にし、言語は戻さず、1回で書く
    category: policy
    applies_to: CalendarScreen の reset の流れ（reset_flow・ADR-007）
    trigger: 確認で「戻す」を押したとき
    logic: "(1) GarbageCatalog.resetToDefaults(今の言語)。(2) PrintSheet.clearTitle()。(3) 案内の dismissed を false。(4) 各区分を register し、saveAll で1回だけ書く。言語の区分は今の値のまま。書けたら「保存しました」を出し、保護中なら守りを解く（BR2.2）。画面の中は書けたかどうかにかかわらず初期値にし、案内を出す。タイトル欄は外からの変更として置き換わる（U4 の BR1.6）"
    violation: "書けなければ BR3.4"
    source: [FR8.1, FR8.2]
```

## まとめ

| ID | 内容 | 種類 | 出どころ |
| --- | --- | --- | --- |
| BR1.1 | 表示の言語の決め方 | calculation | FR9.2 |
| BR1.2 | 言語の区分を先に読む | policy | FR1.1・FR9.2・FR7.4 |
| BR1.3 | 言語の切り替えと保存 | policy | FR9.1・FR9.3・FR9.5 |
| BR1.4 | 名前とタイトルは翻訳しない | policy | FR1.1・FR9.4・FR9.4a |
| BR2.1 | 読み込めなかったら保護中 | policy | FR7.4 |
| BR2.2 | 守りを解く操作 | policy | FR7.4 |
| BR2.3 | 新しい版では書かない | policy | FR7.4 |
| BR3.1 | 開いたときのカード | policy | FR1.3・FR7.3・FR7.4 |
| BR3.2 | 案内を消す | policy | FR1.3・FR8.2 |
| BR3.3 | 警告を閉じても書かない | policy | FR7.3・FR7.4 |
| BR3.4 | 途中で書けなかったとき | policy | FR7.3・NFR7 |
| BR4.1 | 戻す前の確認 | policy | FR8.1 |
| BR4.2 | 戻す流れ | policy | FR8.1・FR8.2 |

## Assumptions & Open Questions

- [assumption] 言語を切り替えたときの「保存しました」は、ほかの保存と同じ2秒の知らせにする（interaction-spec）。
- [assumption] AC6.3.5（古い形式の読み替え）は初版では対象外。U1 の読み替えの仕組みはそのまま残す。
