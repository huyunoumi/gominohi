# 要件の整理 — 確認事項

前提（これまでに決まったこと）：ゴミの種類の名前・アイコン・色を変えられ、追加・削除ができる。収集ルールは「曜日 × 毎週／第1〜第5週」。画面は日付を出さない曜日カレンダーと設定、印刷（A4 横、曜日ごとの一覧表、タイトルは任意）。設定はブラウザに保存し、ログイン・サーバー・計測なし。スマートフォンとパソコンの両方に対応する（`ideation/` の各資料、`rough-mockups/wireframes.md`）。

ここでは、まだ決まっていない「使い勝手の細かいところ」と「動かす環境」を確認します。

## Q1. [プロダクト] サービス名

画面の見出しやブラウザのタブに出す名前です。

A. 「すてどき」で確定する
B. 別の名前にする（内容を書いてください）
C. 初版は仮で「すてどき」とし、公開までに決める
D. Not yet defined
X. Other (please specify)

[Answer]:B。ゴミの日カレンダーにします。

## Q2. [プロダクト] 色の選び方

A. 用意した色（10色程度）の中から選ぶ。どの色でも文字が読みやすいことを確かめておける
B. 好きな色を自由に選べる（読みにくい組み合わせも起こりうる）
C. A と B の両方（用意した色に加えて、自由にも選べる）
D. Not yet defined（おまかせ）
X. Other (please specify)

[Answer]: A

## Q3. [プロダクト] ゴミの種類の並べ替え

種類の一覧の順番は、曜日カレンダーと印刷する一覧表で、同じ曜日に複数の種類があるときの並び順にもなります。

A. 並べ替えられるようにする
B. 並べ替えはできない（追加した順に並ぶ）
C. Not yet defined（おまかせ）
X. Other (please specify)

[Answer]: A

## Q4. [プロダクト] 初期値に戻す

A. 「最初の状態に戻す」ボタンを用意する（確認してから、すべての設定を初期値に戻す）
B. 用意しない
C. Not yet defined（おまかせ）
X. Other (please specify)

[Answer]: A

## Q5. [プロダクト] 例の収集日のまま印刷しようとしたとき

初めて開いたときは、例の収集日が入っています（画面のラフの段階で決定）。

A. 「収集日が例のままです」とひと言知らせる（そのまま印刷することもできる）
B. 知らせない
C. Not yet defined（おまかせ）
X. Other (please specify)

[Answer]: B

## Q6. [技術] 対応するブラウザ

A. 主なブラウザの最新版（Chrome、Safari、Edge、Firefox。スマートフォンは iPhone の Safari と Android の Chrome）
B. A に加えて、少し古い版（2年前程度まで）も対応する
C. Not yet defined（おまかせ）
X. Other (please specify)

[Answer]: A

## Q7. [技術] インターネットにつながらないときに使えるか

A. 一度開いたら、つながらなくても見る・設定する・印刷するができるようにする
B. つながっているときだけ使えればよい
C. Not yet defined（おまかせ）
X. Other (please specify)

[Answer]: C

## Q8. [プロダクト] 画面の言語

A. 日本語のみ
B. 日本語と英語
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Consolidated Summary Confirmation

- サービス名は「ゴミの日カレンダー」。これまでの資料の仮称「すてどき」は置き換える。英語表示での名前は「Garbage Day Calendar」とする（Q1・Q8）
- 色は用意した色（10色程度）から選ぶ。どの色でも文字が読みやすいことを確かめておく（Q2）
- ゴミの種類は並べ替えられる。この順番が、曜日カレンダーと印刷する一覧表で同じ曜日に複数あるときの並び順になる（Q3）
- 「最初の状態に戻す」ボタンを用意する。確認してから、すべての設定を初期値に戻す（Q4）
- 例の収集日のまま印刷しても、特に知らせない（Q5）
- 対応するブラウザは主なブラウザの最新版（Chrome、Safari、Edge、Firefox。iPhone の Safari と Android の Chrome）（Q6）
- インターネットにつながらないときの対応はおまかせ（Q7）→ 初版は「つながっているときに使えればよい」とする。印刷が主な目的で、一度印刷すれば紙で使えるため
- 画面は日本語と英語。最初はブラウザの言語設定に合わせ、画面で切り替えられる。切り替えたら次に開いたときも同じ言語にする。ゴミの種類の名前は利用者が書いたものなので翻訳しない。初期値の5種類の名前は、初めて開いたときの言語で入れる。印刷する一覧表も画面と同じ言語で出す（Q8）

Does this all look correct before I generate the requirements artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
