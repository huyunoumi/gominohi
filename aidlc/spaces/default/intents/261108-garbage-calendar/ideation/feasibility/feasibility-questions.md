# 実現可能性と制約 — 確認事項

前のステージで決めた内容（intent-statement.md）：自治体の呼び名どおりにゴミの名前を変えられるごみ出しカレンダーを、最初から一般公開する。設定はブラウザに保存し、ログインやサーバーは使わない。GitHub で管理し、Vercel で公開する。

## Q1. [開発] 使い慣れている技術

作り方の候補を決めるために、普段使っている技術を教えてください。

A. React / Next.js と TypeScript
B. Vue / Nuxt
C. フレームワークなしの HTML / CSS / JavaScript
D. Not yet defined（特にこだわりはない・おまかせ）
X. Other (please specify)

[Answer]: A

## Q2. [開発] GitHub と Vercel のアカウント

公開までの準備にかかる手間を見積もるための確認です。

A. どちらもアカウントがあり、使ったことがある
B. GitHub は使っているが、Vercel は初めて
C. どちらもまだ使ったことがない
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q3. [プロダクト] 費用

公開・運用にかけられる費用の上限はどのくらいですか？

A. 無料の範囲だけ（Vercel の無料プラン、vercel.app のアドレスのまま）
B. 独自ドメイン代くらい（年に数千円）までなら出せる
C. それ以上も検討できる
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q4. [プロダクト] 期間

最初のバージョンを公開したい時期の目安はありますか？

A. 1〜2週間以内
B. 1か月くらい
C. 特に期限はない
D. Not yet defined
X. Other (please specify)

[Answer]: B

## Q5. [プロダクト] 共有リンクを開いた人ができること

サーバーを使わないので、共有リンクには設定内容そのものを入れて渡す形になります。リンクを受け取った人が開いたときに、どうなってほしいですか？

A. 共有された内容のカレンダーを見られるだけ（受け取った人のブラウザの設定は変わらない）
B. 共有された内容を、自分のブラウザの設定として取り込んで使える
C. 見るだけか取り込むかを、受け取った人が選べる
D. Not yet defined
X. Other (please specify)

[Answer]: B

## Q6. [コンプライアンス] 個人に関わる情報や利用状況の計測

一般公開するので、法律やプライバシーの面で気をつけることがあるかを確認します。（select all that apply）

A. 住所や名前など、個人を特定できる情報は入力させない
B. 地域名（市区町村名など）を入力・表示させたい
C. アクセス数などの利用状況を計測したい（計測する場合はプライバシーポリシーの掲載が必要になる見込み）
D. None（特に気をつけることはない）
X. Other (please specify)

[Answer]: A

## Q7. [開発] よく使う端末

画面の作り方や印刷のしかたに影響します。

A. 主にスマートフォン
B. 主にパソコン
C. スマートフォンとパソコンの両方
D. Not yet defined
X. Other (please specify)

[Answer]: C

## Q8. [プロダクト] 進めるうえで妨げになりそうなこと

時間が取りにくい時期や、ほかに優先したいことなど、進行を妨げそうな事情はありますか？

A. 特にない
B. 作業できる時間が限られている（週末だけなど）
C. ほかの作業と並行で進める
D. Not applicable
X. Other (please specify)

[Answer]: C

## Consolidated Summary Confirmation

- 使い慣れている技術：React / Next.js と TypeScript（Q1）
- アカウント：GitHub・Vercel どちらもあり、使ったことがある（Q2）
- 費用：無料の範囲だけ（Vercel の無料プラン、vercel.app のアドレスのまま）（Q3）
- 期間：最初のバージョンは1か月くらいで公開したい（Q4）
- 共有リンク：受け取った人は、共有された内容を自分のブラウザの設定として取り込んで使える（Q5）
- 個人に関わる情報：住所や名前など個人を特定できる情報は入力させない。利用状況の計測はしない（Q6）
- 端末：スマートフォンとパソコンの両方（Q7）
- 進行上の事情：ほかの作業と並行で進める（Q8）

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
