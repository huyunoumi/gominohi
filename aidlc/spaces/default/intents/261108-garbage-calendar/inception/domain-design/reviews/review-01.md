## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-13T12:06:04Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/inception/domain-design/components.md > component SettingsStorage（behaviour / depends_on / entity SavedSettings） | SettingsStorage は depends_on が空なのに、「上限を超える」など種類の中身が不正かどうかを判定する（FR7.4）と書かれている。この判定には GarbageCatalog の規則（20種類まで・1つの曜日に5種類まで・名前1〜20文字・色やアイコンが用意した一覧にあること）が要る。規則を SettingsStorage に写せば二重管理になり、GarbageCatalog を呼べば GarbageCatalog → SettingsStorage → GarbageCatalog の輪ができる。さらに、SavedSettings は1つのまとまりなのに、GarbageCatalog・Localization・PrintSheet・CalendarScreen の4部品がそれぞれ保存を頼む。一部分だけ書くときの受け渡し（一部分の更新か全体の書き直しか）、「一部でも不正なら全体を初期値にするのか、部分ごとか」、FR7.4 の「利用者が設定を変えて保存するまで壊れた内容を上書きしない」（初回に Localization が言語を保存するだけで壊れた内容を消しうる）が、どこにも書かれていない。 | SettingsStorage の窓口（部分ごとの読み書き、または全体の読み書き）を決めて書く。不正かどうかの判定を、SettingsStorage が形の確認だけを行い中身の規則は GarbageCatalog に任せる形（例：読み込んだ種類を GarbageCatalog が確かめ、依存の向きを矢印と dependents に反映する）か、規則の写しを持たない形に直す。壊れた内容を上書きしない規則と、部分ごと・全体ごとの初期値への戻し方を behaviour に書く。 | New |
| R-02 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/inception/domain-design/components.md > component GarbageCatalog（behaviour「最初の状態に戻す」）、component CalendarScreen、component Localization | 要件 FR8.1 は「種類・収集ルール・追加した順・タイトルを初期値に戻す」、FR8.2 は「案内を再表示」「初期値の5種類は、そのときの表示の言語の名前で入れる」、FR1.1 は初回に英語名の5種類を使う。しかし GarbageCatalog が戻すのは種類・収集ルール・追加した順だけで、タイトル（PrintSheet の PrintTitle）と案内（CalendarScreen の NoticeState）を戻す持ち主と手順がない。また初期値の5種類の日本語名・英語名をどの部品が持つかも決まっていない（文言は Localization の持ち物だが、GarbageCatalog は Localization に依存していない。FR9.2 の初回の言語決定と初期値作りの順序も未定）。 | 「最初の状態に戻す」全体を進める持ち主を決める（例：CalendarScreen が GarbageCatalog・PrintSheet・NoticeState の戻しを順に頼む）。初期値の5種類の名前の持ち主を決め（例：Localization が名前を渡す、または GarbageCatalog が言語を引数で受ける）、depends_on / dependents と矢印に反映する。 | New |
| R-03 | Major | aidlc/spaces/default/intents/261108-garbage-calendar/inception/domain-design/components.md > component TypeEditor（behaviour、depends_on） | TypeEditor は FR4.5 のとおり「選んだ内容を曜日カレンダーと同じ書き方（例：`[第2・4週] 金曜日`）」で見せるが、その週の印の文字を作るのは WeeklyArrangement の責務（FR5.2・FR9.5）である。TypeEditor の depends_on は GarbageCatalog と Localization だけで、WeeklyArrangement がない。このままでは編集画面が週の印の作り方を自前で書き直し、画面・印刷と食い違うおそれがある。 | 週の印を作る処理を TypeEditor からも使えるようにし（WeeklyArrangement への依存の追加、または共有する形式化の処理として切り出す）、depends_on・dependents・矢印・まとめの表を揃えて直す。 | New |
| R-04 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/domain-design/traceability.json | 追跡の対応づけがユーザーストーリー23本だけで、機能要件（FR1〜FR10）と非機能要件がない。対象も部品名ではなくエンティティ名（GarbageType・NoticeState・PrintTitle・SavedSettings・LanguageSetting）が混じっている。FR10.1（ブラウザのタブの名前を言語に合わせて出す）、NFR2・NFR4・NFR10 など、どの部品が受け持つか書かれていない要件がある。 | FR・NFR ごとの対応づけを追加し、対象は部品名で書く。受け持ち手のない要件（タブの名前、色の組み合わせ・アイコンの一覧の持ち主）は、持ち主を決めるか、後の段階の持ち物として明記する。 | New |
| R-05 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/domain-design/components.md > entity SavedSettings / NoticeState / PrintTitle / LanguageSetting | SavedSettings の属性（printTitle・language・infoNoticeDismissed）と、参照先エンティティの属性（PrintTitle.title・LanguageSetting.language・NoticeState の noticeId と dismissed）が一致しない。NoticeState は複数の案内を示唆する noticeId を持つが、保存側は1つの真偽値だけ。SavedSettings の識別子 schemaVersion は、版の番号であって個々の保存内容を区別する識別子ではない。 | 保存側の属性を参照先エンティティの形に揃えるか、NoticeState を単一の真偽値に簡単にする。識別子の欄は「1つしかない保存内容」だと分かる書き方にする。 | New |
| R-06 | Minor | aidlc/spaces/default/intents/261108-garbage-calendar/inception/domain-design/decisions.md > ADR-001〜ADR-005 | 各 ADR は Context / Decision / Consequences / Alternatives Rejected を備えているが、退けた案は各1つだけで、フェーズ規則の「少なくとも2つの代案」に届いていない。SavedSettings を1つの入れ物にまとめて SettingsStorage が持つ判断（部品ごとに別の保存キーにする案との比較）は、ADR になっていない。 | 少なくとも主要な ADR に2つ目の代案を加える。保存の単位（1つの入れ物か部品ごとか）と、その中身の持ち主を決めた ADR を追加する。 | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| 手作業の構造確認（名前の重複・depends_on と dependents の対称性・輪の有無・エンティティの持ち主の一意性） | PASS（上の指摘2・3の依存の抜けを除く） | 7部品の名前は一意。宣言された depends_on と dependents は両方向で一致し、「画面 → 決まり → 保存」の向きで輪はない。エンティティの持ち主は各1つ。ただし SettingsStorage の中身の確認（指摘1）と TypeEditor の依存の抜け（指摘3）は、宣言された依存の外にある結びつきとして残る。 |

### Summary

部品の一覧は形としてはよく整い、輪もなく、23本のストーリーの対応づけと5つの ADR もそろっている。ただし、保存の窓口と不正データの判定の持ち主（FR7.4）、「最初の状態に戻す」と初期値の名前の持ち主（FR8・FR1.1）、編集画面の週の印の依存（FR4.5）の3点で、実装する人が推測せざるをえない Major の穴があり、Major が2件を超えるため NOT-READY とした。
