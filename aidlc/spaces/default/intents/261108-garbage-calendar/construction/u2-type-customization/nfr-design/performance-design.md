# 速さと使い心地の作り（performance-design） — U2 種類のカスタマイズ（u2-type-customization）

参照：
- 条件 `construction/u2-type-customization/nfr-requirements/performance-requirements.md`（NFR1.3〜NFR4.7）、`tech-stack-decisions.md`
- U2 の設計 `construction/u2-type-customization/functional-design/`（functional-spec.md・frontend-components.md・entities.md）
- U1 の作り `construction/u1-walking-skeleton/nfr-design/performance-design.md`（U2 でもそのまま使う）

U1 の作り（静的なファイルを配信網から配る、外部の読み込みなし、大きさの確かめ、印刷用の見た目）はそのままです。この段階では質問はありません。U1 で決めた道具と配り方の中で、U2 の条件を満たす作りを決めるだけだからです。

## 1. 素材の取り込み（NFR1.3・NFR3.5）

- **記号の型を分ける**：今の `src/domain/model/types.ts` の ICON_CODES（5個）と、そこから作る IconCode の型を、次のように分ける。
  - `LINE_ICON_CODES`（線画13個）と、その型 LineIconCode。
  - `EMOJI_ICON_CODES`（絵文字30個）と、その型 EmojiIconCode。
  - `ICON_CODES` は2つをつないだ43個にし、`IconCode = LineIconCode | EmojiIconCode` にする。
  - 今の `icons.ts` の表は `Record<IconCode, Icon>` なので、そのまま43個にすると型エラーになる。これを `Record<LineIconCode, Icon>` に変える。絵文字の表は `Record<EmojiIconCode, string>` にする。型で、足りない記号・余る記号があればビルドが失敗する。
- **線画**：`src/domain/model/icons.ts` の、記号から線画への表に13個を並べる。取り込みは `import { IconTrash, ... } from '@tabler/icons-react'` の名前付きだけにする。ビルドの道具が使わない線画を落とすので、ページに入るのは13個だけになる。
- **禁止**：ESLint の `no-restricted-syntax` などの決まりで、`@tabler/icons-react` からの `import * as` と、`import()` による取り込みを禁止する。
- **数の確かめ**：単体テストで、線画の表の鍵が `LINE_ICON_CODES` と同じ13個、絵文字の表の鍵が `EMOJI_ICON_CODES` と同じ30個で、2つの一覧に重なりがないことを確かめる。
- **絵文字**：記号から文字への表（30個）を、決まりの層に1つ置く。
- **絵文字の世代の確かめ**：Unicode 11.0 までの絵文字の文字を、単体テストの中に固定の一覧として持つ。30個すべてがその一覧にあることを確かめる。絵文字を足すときは、テストが失敗して気づける。

## 2. 編集画面の反応（NFR3.6・NFR3.7）

- 下書き（EditorDraft）は TypeEditor の中の状態として持ち、選ぶたびに保存領域へは書かない。保存領域への書き込みは「保存」を押したときの1回だけ（U1 の作りのまま）。
- 確認の文（describeRule）、変更ありの判定、[＋] の状態は、下書きか種類の一覧が変わったときにだけ計算する（useMemo）。どれも20種類×7曜日の小さな計算なので、特別な速くする工夫は要らない。
- 書記素の数え方（Intl.Segmenter）の道具は、ページで1つだけ作って使い回す。
- **確かめ**：通しのテストで、20種類・ある曜日に5種類のデータを読み込み、追加・編集・削除を行う。保存から曜日カレンダーが変わるまで1秒以内であることを測る。

## 3. 画面の幅（NFR2.2・NFR4.6）

- **768px 未満**：編集画面は画面全体を覆う（position: fixed、幅 100%）。中身は縦にスクロールし、横にはスクロールしない（overflow-x: hidden ではなく、中身を折り返して収める）。
- **768px 以上**：幅 560px の小窓にする。
- アイコンの一覧と色の丸は、折り返しのある並び（flex-wrap）にする。1つのボタンは 44px 四方以上（min-width・min-height）。
- 曜日の [＋] も 44px 四方以上。768px 未満の縦7行では、行の右端に置く。
- **確かめ**：通しのテストで、幅 320px と 1280px で編集画面を開き、`document.documentElement.scrollWidth` が画面の幅を超えないことを測る。ボタンの大きさは getBoundingClientRect で測る。

## 4. 見やすさと読み上げ（NFR4.4・NFR4.5・NFR4.7）

- **選んだ状態**：
  - アイコン：太い枠を付け、aria-checked="true" にする。
  - 色：丸に ✓ を重ね、aria-checked="true" にする。
  - 週・曜日：塗りを付け、文字の太さも変え、aria-pressed="true" にする。
  - 色だけには頼らない。
- **明るさの差**：U1 の色の表と明るさの差のテストをそのまま使う。絵文字は aria-hidden="true" の飾りにする。
- **小窓**：U2 で作る ModalFrame の部品1つに、次の振る舞いをまとめる。TypeEditor と ConfirmDialog の両方がこれを使う。
  - 描く場所：小窓は React の createPortal で `document.body` の直下に描く。`#root` の外なので、`#root` 全体に inert を付けても小窓は操作できる。
  - 開くとき：開く前に指していた要素を覚える。最初に指す要素を指す。後ろの画面に inert を付ける。入れ子（編集画面の上の確認の小窓）では、ModalFrame を開いた順に積む。いちばん上の小窓以外（`#root` と、下にある小窓）に inert を付ける。
  - 閉じるとき：開いたときに付けた inert だけを外し、1つ下の小窓（なければ `#root`）を操作できるようにしてから、覚えた要素に戻す。消えていた場合（削除のあと）は、呼んだ側が渡した代わりの要素を指す。
  - キー：Escape は呼んだ側が渡す「閉じる」の処理を呼ぶ。Tab・Shift+Tab は、小窓の中の指せる要素の最初と最後で回す。
  - 確認の小窓が開いているあいだは、その小窓だけがキーを受ける（入れ子にした ModalFrame は、いちばん上のものだけが動く）。
- **確かめ**：画面の部品のテストで、Escape・Tab・Shift+Tab・inert・閉じたあとに指す場所を確かめる。

## 5. 印刷（U1 の NFR4.3 を U2 でも守る）

- 一覧表に絵文字と第N週の印が増えても、上限のデータ（20種類、印の長い第1・2・3・4・5週）で A4 横1枚・10pt 以上に収まることを、U1 の通しのテストの印刷用の見た目の測り方で確かめる。上限のデータに、絵文字の種類と第N週を含める。

## Assumptions & Open Questions

- [assumption] inert は NFR1.1 の各ブラウザの最新版にある。ない環境でも Tab の閉じ込めは動くので、操作はできる。React 19 での inert の属性の書き方（真偽値で渡せるか）は、code-generation で確かめる。
- [assumption] 絵文字の一覧の固定の Unicode 11.0 までの文字は、30個に使うものを含む最小限にする（全部の絵文字の一覧は持たない）。足すときに一覧も足す。
