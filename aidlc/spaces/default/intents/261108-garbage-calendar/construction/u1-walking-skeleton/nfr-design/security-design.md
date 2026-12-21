# 守りの作り（security-design） — U1 最小版（u1-walking-skeleton）

参照：条件 `construction/u1-walking-skeleton/nfr-requirements/security-requirements.md`、技術 `tech-stack-decisions.md`、U1 の設計 `construction/u1-walking-skeleton/functional-design/rules.md`（BR4.2〜BR4.7）・`functional-spec.md`、約束 `inception/contract-design/contract-summary.md`（C1 の記録の決まり、C2）、回答 `nfr-design-questions.md`。

ログイン・権限・暗号化した通信の相手（サーバー）がないため、認証と権限の作りはありません。通信はページの読み込みだけで、Vercel が HTTPS で配ります。守りは「外へ出さない」「入れた文字を実行しない」「壊れても止まらない」の3つです。

## 1. 外へ出さない（NFR5.1〜NFR5.4）

- プログラムに通信の処理を書かない。静的チェック（ESLint の使ってはいけない書き方の決まり）で、`fetch`、`XMLHttpRequest`、`navigator.sendBeacon`、`WebSocket`、`EventSource`、`window.open`、外部のアドレスを読む `import()`、`new Image()` による読み込みを禁止する。
- CSP（NFR6.2 の固定値）：`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'`。
- **付け方**：Vercel の設定ファイル（`vercel.json` の `headers`）はプレビューと本番を区別しないため、CSP は**プレビューと本番の両方に同じ値で付ける**。プレビューで Vercel が差し込む確認用の道具（ツールバー）とぶつからないよう、Vercel の設定でプレビューのツールバーを切る。これで「プレビューで確かめたものが本番と同じ」になる。
- **CI の通しのテスト**：ビルドしたページを手元で配る道具（Vite のプレビュー用の配信）に、`vercel.json` から読んだ同じ `headers` を付けて配り、その上で通しのテストを動かす。CSP の値は `vercel.json` の1か所だけに書く。
- **公開後の確認**：本番のページの応答に、この CSP の指示がそのまま付いていることを確かめる（NFR10.1、logical-components.md）。
- アイコンは Tabler Icons の線画を、プログラムの中に絵のデータとして取り込む。素材の名前・版・ライセンスを記録のファイルに書く。
- 文字は端末に入っている文字だけを使う。
- 入力欄は曜日のボタンだけ（U1）。住所・名前・メールアドレスの欄はない。
- 通しのテストで、ページの読み込みから印刷まで、ページと同じ場所以外への通信が0件であることを記録して確かめる。

## 2. 入れた文字を実行しない（NFR6.1・NFR6.2）

- 名前とタイトルは、React の普通の書き方（文字として差し込む）でだけ出す。HTML として差し込む書き方は静的チェックで禁止する。
- ブラウザのタブの名前はサービス名だけで、利用者の文字を入れない。
- 保存データから読んだ文字は、型と長さを確かめてから使う（BR1.4）。
- CSP で、ページ内に直接書いたプログラムと外部のプログラムを実行させない。

## 3. 壊れても止まらない（NFR7.1〜NFR7.3）

- 保存データの読み込みは SettingsStorage の中の1か所で、読めない・形が違う・版が違う・保存領域が使えない、をすべて結果（Result）で返す。例外はそこで受け止める。
- 画面全体を包む「不具合の受け皿」の部品を1つ置き、画面を描く途中の予期しない不具合でも白い画面にしない。受け皿は「表示に問題が起きました。ページを開き直してください」を出す。
- 受け皿が受け止められない不具合（ボタンを押したときの処理、後から動く処理）は、ページ全体の `error` と `unhandledrejection` の受け口で受け止め、記録に出す。保存の処理はもともと結果（Result）で返すので、ここに来るのは予期しない不具合だけ。
- 記録（コンソール）に出すのは、決まった項目だけにする：理由の記号（C1 の一覧）、区分の記号（`garbageTypes`・`language`・`printTitle`・`notices` のどれか。プログラムが決めた記号で、利用者の文字ではない）、確かめの記号、不具合の種類の名前（例：`TypeError`）。**例外の文（メッセージ）と、保存データの中身は記録に出さない**（利用者の文字が混ざりうるため）。記録を出す処理を1か所にまとめ、この決まった項目だけを受け取る形にする。

## 4. リポジトリと依存部品（NFR6.3・NFR6.4）

- 秘密の値を使わない。本番のアドレスは公開してよい設定値として、ビルドのときの環境の値（Vercel の設定）から読み、コードに直接書かない。
- secret scanning・プッシュ時の保護・依存部品の弱点の通知を有効にする（本人の GitHub の準備）。
- CI で、本番に入る依存部品の弱点を検査し、深刻度「高」以上で失敗にする。他人のフォークからのプルリクエストの自動チェックには秘密の値を渡さない（そもそも秘密の値を持たない）。

## Assumptions & Open Questions

- [assumption] 通信を禁止する静的チェックは、上に挙げた書き方を対象にする。テストのコード（通しのテストの通信の記録など）は対象から外す。
- [assumption] Vercel のプレビューのツールバーを切る設定と、手元の配信に `vercel.json` の `headers` を付ける方法は、作る段階で Vercel と Vite の資料で確かめる（この段階では資料の検索の道具が使えなかったため）。切れない場合は、その時点でプレビューへの付け方を見直し、理由を記録する。
- [assumption] この変更で、security-requirements.md の仮定「プレビューには CSP を付けない」は「プレビューにも同じ CSP を付け、ツールバーを切る」に置き換わる。
