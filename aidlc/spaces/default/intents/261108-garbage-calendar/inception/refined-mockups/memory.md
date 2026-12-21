<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs. Add observations at the review step, not by editing here directly.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-12-13T09:00:00Z — Q1「やわらかい」と Q3「はっきりした色」を両立させるため、画面全体は生成りの淡い背景、種類の色だけ濃くした
- 2026-12-13T09:00:00Z — Q4 おまかせはスマートフォンでは画面全体を覆う編集にした。押しやすさを優先
- 2026-12-13T09:00:00Z — ラフの画面 C の空タイトル「ごみ出しカレンダー」はサービス名決定前の表記。「ゴミの日カレンダー」に合わせた
- 2026-12-13T11:30:00Z — 確認役のレビュー（READY、Major 1・Minor 6）のあとで直した。印刷の下の行を 10pt にし、文字を縮める扱いをやめて折り返しだけにした（FR6.2 に合わせる）。初期アイコンを「ごみ箱」に統一、一覧の行のボタンの入れ子をやめ、iPhone の印刷案内・最小版の閉じる操作・下の行の英語・途中での保存失敗を書き足した
- 2026-12-13T12:00:00Z — 本人の指示で、背景を生成り（#FFF8F0）から真っ白ではない白（#FAFAF7）に変えた。枠の線も暖色から中立の淡い灰（#E7E5E0）にした。文字との明るさの差を計算し直した（12.26:1）
- 2026-12-13T12:20:00Z — 再確認（READY）の Minor 2件を直した。週の印の札を、背景の白に合わせて中立の淡い灰 #EEEEEB（11.03:1）にし、確認表の範囲を 5.38〜11.52:1 に直した
- 2026-12-13T12:40:00Z — 本人の指示で、背景を #EDEDED に変えた。明るさの差を計算し直した（本文 10.95:1、補助 5.55:1、エラーの文字 4.80:1。どれも 4.5:1 以上）。白いカードとの差がはっきりするので、カードが浮いて見える
- 2026-12-13T13:00:00Z — 本人の指示で「ゴミの種類と収集日」の一覧をなくし、曜日カレンダーで直接追加・編集する形にした。本人の選択：1つの種類に複数の曜日を持つ形のまま（曜日の [＋] で開くとその曜日が選ばれる）、並べ替えはなくす（追加した順）。上流の requirements（FR3.3）、stories（US2.6 ほか）、wireframes も合わせて直す
- 2026-12-13T13:30:00Z — ステージをやり直し、まとめの確認で本人が指示：印刷する一覧表は曜日を横に7列。横並びでは「20種類・20文字が1つの曜日」に収まらないため、本人の選択で「1つの曜日は5種類まで」（FR4.6 を追加）。計算：中身の高さ約155mm、1種類最大約27mm（12pt・4行）→5つで約135mm
- 2026-12-13T14:00:00Z — 確認役は NOT-READY（Major 3）。直した点：(1) 5種類の計算を詳しく直した。丸を名前の横に置く配置を明記し、1種類 約28mm、5つで 約137.5mm ≤ 約155mm（丸を上に置くと収まらない、という指摘に対応）。上限5は本人が選んだ「上限を下げる」の具体値で、計算の上でも成り立つ。(2) requirements の FR6 の基準と仮定を新しい上限に合わせた。(3) wireframes の画面 A'・B・C と user-flow に変更を書き添えた。Minor（AC2.4.2・AC2.4.3、並び順の言葉、最小版の表、満員の曜日の編集、丸の大きさ、曜日ボタン 44px、24本）もすべて直した

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
