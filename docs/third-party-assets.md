# 素材の出どころと使用許諾

project.md の決まり（ALWAYS アイコンなどの素材は使用許諾に問題のないものだけを使い、素材の出どころを記録する）に従って、ページに取り込む素材を記録します。

## Tabler Icons

| 項目       | 内容                                                                                                                                                                        |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 素材       | Tabler Icons（線画のアイコン）                                                                                                                                              |
| 取り込み方 | npm の部品 `@tabler/icons-react`（版 3.60.0、`package-lock.json` で固定）。使う絵だけを名前で取り込み、ビルドしたプログラムの中に絵のデータとして入る。外部から読み込まない |
| 出どころ   | https://tabler.io/icons ・ https://github.com/tabler/tabler-icons                                                                                                           |
| 使用許諾   | MIT License（Copyright (c) 2020-2026 Paweł Kuna）。許諾の全文は `node_modules/@tabler/icons-react/LICENSE`                                                                  |
| 表示の義務 | MIT License の著作権表示と許諾の文を、ソフトウェアの複製に含める（下の「配るページの中の使用許諾の表示」のとおりに含める）                                                  |

## 配るページの中の使用許諾の表示

ビルドしたページ（`dist/`）には、部品のもとの LICENSE ファイルは入りません。MIT License は複製に著作権表示と許諾の文を含めることを求めるため、ビルドのたびに次の2つを出力に入れます（`vite.config.ts` の `thirdPartyLicenses` と `postBanner`）。

- `dist/third-party-licenses.txt`（公開先では `/third-party-licenses.txt`）：ページに実際に入った部品の LICENSE の全文。どの部品が入ったかはビルドの中身から数える。部品に LICENSE がなければビルドを止める。
- 各プログラム（`dist/assets/*.js`）の先頭の注記：部品ごとの名前・許諾・著作権表示と、上のファイルの場所。縮める処理のあとに付けるので消えない。

いまページに入っている部品は、どれも MIT License です。

| 部品                  | 版     | 著作権表示                                         |
| --------------------- | ------ | -------------------------------------------------- |
| `@tabler/icons-react` | 3.60.0 | Copyright (c) 2020-2026 Paweł Kuna                 |
| `react`               | 19.3.1 | Copyright (c) Meta Platforms, Inc. and affiliates. |
| `react-dom`           | 19.3.1 | Copyright (c) Meta Platforms, Inc. and affiliates. |
| `scheduler`           | 0.28.0 | Copyright (c) Meta Platforms, Inc. and affiliates. |

この2つが出力に入っていることは、通しのテスト（`e2e/u1-walking-skeleton.spec.ts` の「部品の使用許諾の表示（MIT）が、配るページの中に含まれる」）で確かめます。

### 使っている絵

| アイコンの記号（`src/domain/model/types.ts`） | Tabler の絵                       | 使う種類                           | 備考                                                                                    |
| --------------------------------------------- | --------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------------- |
| `trash`                                       | `IconTrash`（ごみ箱）             | 新しい種類の初期値（U2）           |                                                                                         |
| `burnable`                                    | `IconFlame`（炎）                 | 燃えるゴミ                         |                                                                                         |
| `plastic`                                     | `IconBottle`（ボトル）            | プラスチック                       |                                                                                         |
| `recyclable`                                  | `IconRecycle`（リサイクルの印）   | 資源ゴミ（びん・缶・ペットボトル） |                                                                                         |
| `glass`                                       | `IconGlassFull`（グラス）         | 選べる絵（U2）                     | 設計の絵柄は「ビン（グラス）」。Tabler Icons のグラスの絵を使う                         |
| `non-burnable`                                | `IconTrashX`（×の付いたごみ箱）   | 燃えないゴミ                       | 設計の候補は「缶」だが、Tabler Icons に缶の絵がないため、同じ許諾の中から代わりを選んだ |
| `paper`                                       | `IconNews`（新聞）                | 古紙                               |                                                                                         |
| `cardboard`                                   | `IconBox`（箱）                   | 選べる絵（U2）                     |                                                                                         |
| `battery`                                     | `IconBattery`（電池）             | 選べる絵（U2）                     |                                                                                         |
| `bulb`                                        | `IconBulb`（電球）                | 選べる絵（U2）                     |                                                                                         |
| `clothes`                                     | `IconShirt`（服）                 | 選べる絵（U2）                     |                                                                                         |
| `leaf`                                        | `IconLeaf`（葉）                  | 選べる絵（U2）                     |                                                                                         |
| `hazard`                                      | `IconAlertTriangle`（注意の三角） | 選べる絵（U2）                     |                                                                                         |

対応はプログラムの `src/domain/model/icons.ts` の1か所にまとめています。アイコンを足すときは、この表にも足します。

## 絵文字

選べる絵文字30個（`src/domain/model/emoji.ts`）は、端末に入っている文字として表示します。絵文字の画像や外部の文字の形（フォント）は取り込まず、素材を持ちません。保存には記号（例：`emoji-fire`）だけを入れます。見た目は端末によって違います。30個はすべて Unicode 11.0（2018年）までの絵文字です。

## 文字（フォント）

外部のフォントは使いません。端末に入っている書体（Hiragino Sans、Noto Sans JP、Yu Gothic など）を指定するだけです。
