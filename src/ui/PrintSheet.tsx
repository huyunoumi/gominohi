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
          <tr>
            {columns.map((column) => (
              <td key={column.weekday}>
                {column.items.length === 0 ? (
                  <span className="print-sheet__none">{messageText(language, 'calendar.none')}</span>
                ) : (
                  column.items.map((item) => (
                    <TypeBadge
                      key={item.typeId}
                      item={item}
                      weekday={column.weekday}
                      weeks={[]}
                      language={language}
                      variant="print"
                    />
                  ))
                )}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <p className="print-sheet__footer" data-testid="print-footer">
        {footer}
      </p>
    </section>
  );
}
