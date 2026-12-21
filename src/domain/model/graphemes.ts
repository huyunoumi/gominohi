// 見た目の1文字（書記素）を数える1か所（security-design.md、BR1.1）。
// Intl.Segmenter は初めて数えるときに作る（読み込んだ時点で作ると、ない環境でページ全体が開けなくなるため）。
// ない環境では UTF-16 の長さで数える（多めに数えるので、20文字を超えて保存されることはない）。
import { logProblem } from '../../diagnostics/log';

let segmenter: Intl.Segmenter | null | undefined;

function getSegmenter(): Intl.Segmenter | null {
  if (segmenter !== undefined) return segmenter;
  const Segmenter = (Intl as { Segmenter?: typeof Intl.Segmenter }).Segmenter;
  if (typeof Segmenter !== 'function') {
    segmenter = null;
    logProblem({ event: 'capability', detail: 'SEGMENTER_MISSING' });
    return segmenter;
  }
  segmenter = new Segmenter('ja', { granularity: 'grapheme' });
  return segmenter;
}

/** 見た目の1文字を1と数える（絵文字1つも1文字）。 */
export function countGraphemes(text: string): number {
  const current = getSegmenter();
  if (current === null) return text.length;
  let count = 0;
  for (const _segment of current.segment(text)) {
    count += 1;
  }
  return count;
}

/** 先頭から max 書記素だけを残す（貼り付けの切り詰め。BR1.1）。 */
export function truncateGraphemes(text: string, max: number): string {
  const current = getSegmenter();
  if (current === null) return text.slice(0, max);
  let result = '';
  let count = 0;
  for (const { segment } of current.segment(text)) {
    if (count >= max) break;
    result += segment;
    count += 1;
  }
  return result;
}
