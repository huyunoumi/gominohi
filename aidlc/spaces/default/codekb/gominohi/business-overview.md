# Business Overview

## 目的

「ゴミの日カレンダー」は、曜日ごとのゴミ出しの決まりを画面に表示し、A4 横1枚の一覧表として印刷・PDF 化できる、ブラウザだけで動くページです（`package.json` の description、`index.html`）。日付のあるカレンダーではなく、月〜日の7曜日の「曜日カレンダー」です。

## 主な機能

| 機能 | 内容 | 主な場所 |
| --- | --- | --- |
| 曜日カレンダー | 月〜日の7列に、ゴミの種類のバッジ（週の印・色の丸のアイコン・名前）を並べる | `src/ui/WeekdayCalendar.tsx` |
| 種類の追加・編集・削除 | 名前（20文字まで）・アイコン（線画13＋絵文字30）・色（10色）・収集日（毎週／第1〜第5週 × 曜日）。種類は20まで、1曜日に5種類まで | `src/ui/TypeEditor.tsx`、`src/domain/GarbageCatalog.ts` |
| 印刷 | タイトル（30文字まで）を付けて、印刷用の一覧表を印刷・PDF 化する | `src/ui/PrintPanel.tsx`、`src/ui/PrintSheet.tsx` |
| 表示の言語 | 日本語・英語。最初はブラウザの言語で決め、切り替えたら保存する | `src/i18n/`、`src/ui/LanguageSwitch.tsx` |
| 保存 | 利用者の設定はその人のブラウザの localStorage だけに保存する | `src/storage/SettingsStorage.ts` |
| お知らせ・守り | 「収集日は例です」の案内、保存できない・読み込めない・新しい版の警告。壊れたデータでも初期値で開く | `src/ui/NoticeList.tsx`、`src/ui/CalendarScreen.tsx` |
| 最初の状態に戻す | 種類・収集日・タイトル・案内を初期値に戻す（言語は残す） | `src/ui/ResetButton.tsx` |

## 業務の言葉

- **ゴミの種類（GarbageType）**：名前・アイコン・色・収集ルール・追加した順を持つ。初期値は5種類（燃えるゴミ・燃えないゴミ・プラスチック・資源ゴミ・古紙。`src/domain/model/defaults.ts`）。
- **収集ルール（Rule）**：曜日の集まりと、毎週（`every`）か第N週（`nth`、週 1〜5）か。
- **週の印（weekMark）**：第N週のとき「[第2・4週]」のように付ける印。
- **一覧表（PrintSheet）**：印刷のときだけ出す7列の表。見出しはタイトル、空ならサービス名。

## 守っている決まり

- ログイン・サーバー・データベースを作らない。設定はブラウザ内だけに保存し、外へ送らない（`eslint.config.js` で通信の書き方を禁止、`vercel.json` の CSP `connect-src 'self'`）。
- 利用状況の計測をしない。住所や名前など個人を特定できる情報を入力させない（文字の欄は種類の名前とタイトルだけ。`CalendarScreen.test.tsx` で確かめている）。
- 無料の範囲（Vercel Hobby、`*.vercel.app`）で公開する（`docs/deployment.md`）。

## 今回の作業との関係

GOM-1 は、種類の追加の入り口を「各曜日の［＋］」から「曜日カレンダーと印刷の間の1つのボタン」に変える画面の変更です。今の入り口と影響の範囲は `component-inventory.md` の `WeekdayCalendar`・`CalendarScreen`・`TypeEditor`、画面の並びは `architecture.md` を見てください。
