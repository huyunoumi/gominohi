# 動きの仕様（functional-spec） — U1 最小版（u1-walking-skeleton）

参照：作業単位 `inception/units-generation/unit-of-work.md`、ストーリー `inception/user-stories/stories.md`（この作業単位が作るのは US1.1・US3.1・US4.1・US4.2・US4.3・US5.1・US6.1・US6.6）、要件 `inception/requirements-analysis/requirements.md`、部品の設計 `inception/domain-design/components.md`、約束 `inception/contract-design/contract-summary.md`、データの形 `entities.md`、決まり `rules.md`、回答 `functional-design-questions.md`。

このファイルは、操作の流れと状態の移り変わりの正本です。データの形は `entities.md`、決まりは `rules.md` が正本で、下の図と表はそこから写したものです。

## 流れ1：開く（起動）

1. SettingsStorage.load が保存領域を読み、結果を5つに分ける（BR4.2）。
2. 結果が ok のとき、各区分を持ち主の部品に渡す。
   - garbageTypes は GarbageCatalog.loadSection へ（BR1.1〜BR1.6）
   - language は Localization.loadSection へ（値の形だけ確かめ、そのまま写しに残す。U1 の表示はいつも日本語。ブラウザの言語による決定と切り替えは U3）
   - printTitle は PrintSheet.loadSection へ
   - notices は CalendarScreen.loadSection へ
3. どれかの区分の確かめが失敗したら、その部品が reportUnreadable で知らせる。全区分を初期値で始める（BR4.3・BR2.1）。U1 の reportUnreadable は、状態を unreadable にして記録に出すだけで、保護中にはしない（status().protected はいつも false）。保護中は U3 で足す（Q2：A）。
4. 結果が missing・unreadable・unavailable のときは、すべての区分を初期値で始める（BR2.1）。newer のときも初期値で始め、読み取り専用にする（BR4.4）。
5. 各部品は自分の区分の今の値を register で渡す。ここでは書かない（BR2.2）。
6. WeeklyArrangement.arrange で並びを作り、曜日カレンダーを出す（BR3.1〜BR3.4）。見出しとタブにサービス名を出す（BR5.5）。
7. ok 以外のときは、理由の記号を記録（コンソール）に出す。画面は止めない（NFR7）。知らせのカードは U3 で作る。

## 流れ2：曜日を選び直して保存する（US3.1）

1. 曜日カレンダーのゴミを押すと、TypeEditor が edit の状態で開く（幅 768px 未満は画面全体、以上は小窓：BR6.1）。
2. 編集画面には、名前とアイコン（変えられない）と、曜日の選択（月〜日、複数）を出す。第N週の種類なら週の印も出すが、変えられない（BR1.8）。
3. 曜日を選ぶたびに、選んだ内容の表示文を更新する（例：「毎週 火・金曜日」。BR3.3）。曜日カレンダーはまだ変えない。
4. 保存を押すと、GarbageCatalog.validate（編集中の id 付き）で確かめる（BR1.1・BR1.2・BR1.7）。
   - 失敗：保存しない。曜日の欄の下に理由の文を出す（例：「曜日を選んでください」「金曜日はすでに5種類あります」）。編集画面は開いたまま。
   - 成功：GarbageCatalog.update で種類を変え、SettingsStorage.save で保存を頼む（BR4.1）。
5. 編集画面を閉じ、曜日カレンダーと一覧表を新しい並びで出す。フォーカスは押したゴミに戻す。
6. 保存の結果で知らせを出し分ける。
   - 保存できた：「保存しました」を2秒出す。
   - 保存できなかった：「保存できませんでした。このブラウザでは設定が残りません」を出す（BR4.5）。画面の中は変えた内容のまま。
7. 閉じる（スマートフォンの「‹ 戻る」、パソコンの × と「キャンセル」）を押したら、確かめずに閉じ、何も変えない（AC3.1.3）。小窓の外側を押しても閉じない。

## 流れ3：開き直す（US6.1）

流れ1と同じです。保存した設定が ok で読めれば、保存した曜日で曜日カレンダーを出します（AC6.1.1）。

## 流れ4：印刷する（US5.1）

1. 「一覧表を印刷・PDF にする」を押す。
2. PrintSheet が、曜日カレンダーと同じ並び（WeeklyArrangement の結果）で一覧表を作る。見出しはタイトルが空なので「ゴミの日カレンダー」。下の行にサービス名と本番のアドレスを出す（BR5.3）。
3. ブラウザの印刷機能を開く。用紙は A4 横をページが指定し、紙には一覧表だけを出す（BR5.1・BR5.2）。
4. 印刷・PDF として保存・やめるは、ブラウザの画面で利用者が選ぶ。ページの状態は変えない。

## 状態の移り変わり

### 保存領域（SettingsStorage）

```mermaid
stateDiagram-v2
  [*] --> Loading
  Loading --> Ready: ok または missing
  Loading --> ReadyDefaults: unreadable（内容の確かめの失敗を含む）
  Loading --> ReadOnly: newer
  Loading --> Unavailable: unavailable
  Ready --> Ready: 保存できた
  Ready --> SaveFailed: 書き込みに失敗
  ReadyDefaults --> Ready: 利用者が保存し、書けた
  ReadyDefaults --> SaveFailed: 利用者が保存し、書き込みに失敗
  SaveFailed --> Ready: 次の保存で書けた
  ReadOnly --> ReadOnly: 保存を頼まれても書かない
  Unavailable --> Unavailable: 保存を頼まれても書けない
```

文字での説明：
- 読み込みの結果が ok か missing なら Ready です。unreadable なら ReadyDefaults（U1 では、利用者が保存すると上書きされる。保護中は U3）、newer なら ReadOnly（抜けない）、unavailable なら Unavailable です。
- ReadOnly・Unavailable・SaveFailed のとき、保存は「保存できませんでした」の知らせになります（BR4.5）。

### 編集画面（TypeEditor、U1 の範囲）

```mermaid
stateDiagram-v2
  [*] --> Closed
  Closed --> Editing: ゴミを押す
  Editing --> Editing: 曜日を選ぶ（表示文を更新）
  Editing --> Invalid: 保存を押して確かめが失敗
  Invalid --> Editing: 曜日を選び直す
  Invalid --> Invalid: そのまま保存を押し、確かめがまた失敗
  Editing --> Closed: 保存を押して確かめが成功（保存を頼む）
  Editing --> Closed: 閉じる（何も変えない）
  Invalid --> Closed: 閉じる（何も変えない）
```

文字での説明：Closed → ゴミを押すと Editing。保存して確かめが通れば保存を頼んで Closed、通らなければ Invalid（理由を表示）。閉じるはいつでも何も変えずに Closed。

## データの関係（entities.md から写したもの）

```mermaid
erDiagram
  SavedSettings ||--o{ GarbageType : "garbageTypes（0〜20）"
  GarbageType ||--|| CollectionRule : rule
  SavedSettings ||--o{ NoticeState : notices
```

文字での説明：SavedSettings は種類を0〜20個、案内の状態を0個以上持ちます。種類は収集ルールを1つ持ちます。言語とタイトルは SavedSettings の項目です。

## 決まりのまとめ（rules.md から写したもの）

- 確かめ：曜日は1つ以上、1つの曜日に5種類まで（自分は数えない）、毎週と第N週を混ぜない、名前・アイコン・色・数の上限（BR1.1〜BR1.7）。U1 の編集は曜日だけ（BR1.8）。
- 初期値：5種類と例の収集日。初期値だけでは保存しない（BR2.1・BR2.2）。
- 表示：月〜日、追加した順、「なし」、週の印、表示文、アイコンと名前を必ず並べる（BR3.1〜BR3.4）。
- 保存：確定したら全体を自動で保存。読み込みの結果は5つ。区分は持ち主が確かめる。新しい版は読み取り専用。保存できなかったら「保存できませんでした」（BR4.1〜BR4.5）。外部へ送らない、文字は文字として（BR4.6・BR4.7）。
- 印刷：A4 横、紙に操作の部品を出さない、空のタイトルと下の行、10pt 以上で1枚（BR5.1〜BR5.4）。サービス名と文言の2言語（BR5.5・BR5.6）。
- 見え方：幅による並び、明るさの差、見出しと領域、表示の速さ（BR6.1〜BR6.4）。

## この作業単位で確かめないもの

- AC4.1.2（第1週だけの種類）：週の選び直しは U2 で作るため、U2 で確かめる。
- AC4.1.3（英語の週の印）：言語の切り替えは U3 で作るため、U3 で確かめる。週の印の英語の言い回しは U1 の決まり（BR3.2）で作り、テストする。
- AC6.1.2（名前・アイコン・色・タイトル・言語の再表示）：U2〜U4 がそろった初版の完成時に確かめる。

## Assumptions & Open Questions

- [assumption] 起動時の読み込みは、ページを開いたときに1回だけ行う。別のタブで変えた内容は、開き直すまで反映しない（ひとりで使うサービスのため）。
- [assumption] 「保存しました」は画面の下に2秒出し、読み上げでは status として読む。「保存できませんでした」は重要な知らせなので、自動では消さず、× で閉じるまで出す（読み上げでは alert）。次の保存で書けたら消す。
