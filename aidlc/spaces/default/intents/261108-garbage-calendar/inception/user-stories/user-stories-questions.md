# ユーザーストーリー — 確認事項

前提：要件は `inception/requirements-analysis/requirements.md`（FR1〜FR10、NFR1〜NFR10）で承認済み。ここでは、ストーリー（「〇〇として、△△したい。なぜなら□□だから」の形で、利用者の目線から機能を書いたもの）の作り方を決めます。

## Q1. [プロダクト] 想定する利用者（ペルソナ）

A. 2人：開発者本人（自分の地域に合わせて印刷して貼る人）と、一般公開で使う日本語の利用者
B. 3人：A に加えて、英語で使う利用者（日本に住む外国の人など）
C. 1人：開発者本人だけ（一般の利用者も同じ使い方をするとみなす）
D. Not yet defined（おまかせ）
X. Other (please specify)

[Answer]: A

## Q2. [プロダクト] ストーリーのまとめ方

A. 利用の流れの順（初めて開く → 種類を直す → 収集日を設定 → 確かめる → 印刷 → また開く）
B. 機能のまとまりごと（種類の管理、収集ルール、曜日カレンダー、印刷、保存、言語）。要件の FR の分け方に近い
C. Not yet defined（おまかせ）
X. Other (please specify)

[Answer]: A

## Q3. [プロダクト] ストーリーの細かさ

A. 細かめ：1つのストーリーが1つの操作（例：「種類の名前を変える」「種類の色を変える」を別々にする）。数は25〜35本程度
B. 粗め：1つのストーリーが一連の操作（例：「種類の名前・アイコン・色を直す」を1本にする）。数は12〜18本程度
C. Not yet defined（おまかせ）
X. Other (please specify)

[Answer]: A

## Q4. [プロダクト] 優先度の付け方

要件はすべて初版に入れる前提です。そのうえで、最初に作る最小版（端から端まで動く版）に入るものを「Must」とし、それ以外を初版の残りとして「Should」とする付け方を提案します。

A. 提案どおり（最小版＝Must、初版の残り＝Should）
B. すべて Must（初版に入るものはすべて必須として同じ扱い）
C. Not yet defined（おまかせ）
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
