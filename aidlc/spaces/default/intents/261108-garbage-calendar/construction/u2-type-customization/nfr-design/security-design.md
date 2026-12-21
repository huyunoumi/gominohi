# 守りの作り（security-design） — U2 種類のカスタマイズ（u2-type-customization）

参照：
- 条件 `construction/u2-type-customization/nfr-requirements/security-requirements.md`（NFR5.5〜NFR7.7）、`tech-stack-decisions.md`
- U2 の設計 `construction/u2-type-customization/functional-design/rules.md`（BR1.1・BR2.5・BR3.5・BR6.1・BR6.4・BR6.5）、`entities.md`
- U1 の作り `construction/u1-walking-skeleton/nfr-design/security-design.md`（CSP、通信の書き方の禁止、HTML として差し込む書き方の禁止、不具合の受け皿。U2 でもそのまま使う）
- 約束 `inception/contract-design/contract-summary.md`（C1 の理由の記号、C2）

U2 で認証・権限・通信の作りは増えません。U1 の3つの守り（外へ出さない・入れた文字を実行しない・壊れても止まらない）を、U2 で増える入力と保存の値に広げます。CSP（vercel.json）は変えません。

## 1. 外へ出さない（NFR5.5・NFR5.6）

- **入力欄**：U2 で足す入力欄は名前の1つだけ（type="text"、autocomplete="off"）。例の文字は「例：燃えるゴミ」。
- **絵文字**：端末の文字として、ふつうの文字の差し込みで出す。画像や外部のフォントは使わない。
- **線画**：プログラムの中の絵のデータとして描く。U1 の CSP（`font-src 'self'`・`img-src 'self' data:`）のままで動く。
- **出どころの記録**：`docs/third-party-assets.md` に、U2 で足す線画8個の名前（IconTrash・IconGlass・IconBox・IconBattery・IconBulb・IconShirt・IconLeaf・IconAlertTriangle）を足す。
- **通信の確かめ**：U1 の通しのテストの通信の記録を、U2 の通しのテスト（追加 → アイコン・絵文字を選ぶ → 保存 → 削除）にも付け、外への通信が0件であることを確かめる。

## 2. 入れた文字を実行しない（NFR6.5）

- 名前は React の文字の差し込みだけで出す。HTML として差し込む書き方の禁止（U1 の ESLint の決まり）はそのまま。
- **文言への名前の差し込み**：Localization の差し込み（例：「「{name}」を削除しますか？」）は、文字列をつなぐだけで、HTML として解釈しない。差し込んだ結果は文字として出す。文言の表にも HTML の印を書かない。
- **確かめ**：単体テストで、Localization の差し込みに `<img src=x onerror=alert(1)>` を渡すと、同じ文字がそのまま入った文字列が返ることを確かめる。画面の部品のテストで、その名前を持つ種類を曜日カレンダー・編集画面の見出し・削除の確認の文・一覧表に出し、要素（img）が作られないことを確かめる。

## 3. 書き換えた保存データで止まらない（NFR7.4）

- **確かめの場所**：保存データの確かめは、U1 の parseGarbageTypes の1か所にまとめる。U2 で変えるのは次の3つだけ。
  - アイコンの記号の一覧を、線画13個と絵文字30個の43個にする。照合は配列の includes（または `ReadonlySet<string>` の has）で行う。オブジェクトの鍵や `in` では照合しないので、`__proto__`・`constructor`・`toString` は通らない（U1 の isIconCode はすでに配列の includes で照合している）。
  - 名前は、書記素を数える前に、型が文字列で UTF-16 の長さが200以下であることを確かめる。超えたら CONTENT_INVALID にする。この粗い上限は、parseGarbageTypes の itemProblem の中で、draftCodes（名前・記号・色・週の確かめ）を呼ぶより前に置く。数 MB の名前でも、書記素を数える処理まで進まない。
  - **数え方を1か所にする**：今の `src/domain/model/validateDraft.ts` の countCharacters を、新しい `model/graphemes.ts` の countGraphemes に置き換える（countCharacters は消すか、countGraphemes を呼ぶだけにする）。validateDraft（入力・保存の確かめ）と parseGarbageTypes の itemProblem（読み込みの確かめ）の両方が countGraphemes を使う。
  - **Segmenter がない環境で落ちない**：今の countCharacters はモジュールの先頭で `new Intl.Segmenter(...)` を作るため、Segmenter がない環境では読み込んだ時点で例外になる。countGraphemes は、最初に呼ばれたときに `typeof Intl.Segmenter === 'function'` を確かめてから作り、作ったものを使い回す。ない環境では UTF-16 の長さを返す。
  - **Segmenter がない環境の名前の長さ**：UTF-16 の長さで数えると、組み合わせの絵文字を含む名前が20を超えて数えられる。そのため、ない環境では入力中は UTF-16 の長さ20を上限にし、読み込みでは UTF-16 の長さ200の粗い上限だけで判定する。これは NFR7.4 の「20文字を超える名前は弾く」の例外として認める（ない環境で保存済みの名前を初期値に戻さないため。21〜200の長さの名前は、折り返して表示される）。
  - **確かめ**：単体テストで、Intl.Segmenter を消した状態でモジュールを読み込んでも落ちず、countGraphemes が UTF-16 の長さを返すことを確かめる。
- **そのまま守るもの**：集合としての不正（21種類以上・id の重複・addedOrder の重複・1つの曜日に6種類以上）、知らない曜日、週の範囲、型の違い（SHAPE_INVALID）は、U1 の確かめのまま守る。
- **確かめ**：単体テストで、NFR7.4 の一覧のそれぞれを入れた保存データを読み込み、区分が初期値で開くことと、理由の記号を確かめる。

## 4. 二度押し・2つのタブ・版を戻したとき（NFR7.5〜NFR7.7）

- **二度押し**：TypeEditor に `useRef<boolean>` の印を持つ。保存・削除の処理の最初で印を見て、立っていれば何もしない。立っていなければ立ててから進める。編集画面が開いたままになる場合（確かめが失敗した、TYPE_NOT_FOUND 以外で処理が止まった、など）は、どれも finally で印を下ろす。保存領域に書けなかった（WRITE_FAILED）ときは、U1 の決まりどおり画面の中の変更を残して編集画面を閉じるので、印は閉じるときに一緒に消える。
- **2つのタブ**：U1 の保存の作り（全体を1回の setItem で書く）のまま。ほかのタブの変更を知らせる storage の合図は使わない（BR6.1）。
- **版を戻したとき**：保存の形（schemaVersion 1）は変えない。docs/deployment.md の「戻し方」に、次の公開前の確かめを足す（BR6.5）。
  - 保存の形や値の範囲を変える版を公開する前に、戻し先の版（今の本番）のプレビューで、新しい版が保存したデータを読み込み、初期値に戻らないかを確かめる。
  - 戻らない形にできないときは、schemaVersion を上げる。
- **確かめ**：
  - 二度押し：画面の部品のテストで、保存のボタンを同じ処理の中で2回押す（fireEvent を続けて2回）。種類が1つだけ増えることを確かめる。確かめが失敗したあとに直してもう一度保存すると保存できること（印が下りていること）も確かめる。
  - 2つのタブ：通しのテストで、1つの browser context の2つのページで別々に保存し、開き直して、あとの保存の内容が出ることを確かめる。

## 記録（コンソール）

- TYPE_LIMIT・TYPE_NOT_FOUND は、U1 の記録の関数で、理由の記号と種類の数だけを出す。名前は出さない。
- Intl.Segmenter がない環境では、起動時に1回だけ、その旨の記録を出す。

## Assumptions & Open Questions

- [assumption] U1 の parseGarbageTypes は、すでに名前の型・改行・書記素の長さを確かめている。U2 では、UTF-16 の粗い上限を数える前に置く変更と、記号の一覧の差し替えだけを行う（code-generation で今のコードを確かめて決める）。
