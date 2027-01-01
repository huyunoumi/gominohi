// 印刷用の一覧表（C1 の PrintSheet、BR5.1〜BR5.4、BR1.2・BR1.4）。画面では隠し、印刷のときだけ出す（スタイルの @media print）。
// タイトルの持ち主は決まりの層の PrintSheetModel（src/domain/PrintSheetModel.ts）。ここは表示だけ。タイトルは文字としてだけ出す。
import { weekdayShort } from '../domain/WeeklyArrangement';
import type { WeekdayColumn } from '../domain/model/types';
import { messageText, type Language } from '../i18n/messages';
import { TypeBadge } from './TypeBadge';

interface PrintSheetProps {
  columns: WeekdayColumn[];
  title: string;
  siteUrl: string;
  language: Language;
}

/** 本体の行の番号（0 から）。行の数は一番多い曜日のゴミの数で、最低1行（GOM-2：n 番目のゴミを曜日をまたいで同じ行に並べる）。 */
function rowIndexes(columns: readonly WeekdayColumn[]): number[] {
  const rowCount = Math.max(1, ...columns.map((column) => column.items.length));
  return Array.from({ length: rowCount }, (_, index) => index);
}

/** n 行目のセルの中身：その曜日の n 番目のゴミ。ゴミのない曜日は1行目に「なし」、それ以外は空。 */
function PrintCell({ column, index, language }: { column: WeekdayColumn; index: number; language: Language }) {
  const item = column.items[index];
  if (item !== undefined) {
    return <TypeBadge item={item} weekday={column.weekday} weeks={[]} language={language} variant="print" />;
  }
  if (index === 0) {
    return <span className="print-sheet__none">{messageText(language, 'calendar.none')}</span>;
  }
  return null;
}

export function PrintSheet({ columns, title, siteUrl, language }: PrintSheetProps) {
  const serviceName = messageText(language, 'app.title');
  const heading = title.length > 0 ? title : serviceName;
  const footer = siteUrl.length > 0 ? `${serviceName} ${siteUrl}` : serviceName;
  return (
    <section className="print-sheet" data-testid="print-sheet" aria-label={messageText(language, 'print.sheetLabel')}>
      <p className="print-sheet__title" data-testid="print-title">
        {heading}
      </p>
      <table className="print-sheet__table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.weekday} scope="col">
                {weekdayShort(language, column.weekday)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rowIndexes(columns).map((index) => (
            <tr key={index}>
              {columns.map((column) => (
                <td key={column.weekday}>
                  <PrintCell column={column} index={index} language={language} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="print-sheet__footer" data-testid="print-footer">
        {footer}
      </p>
    </section>
  );
}
