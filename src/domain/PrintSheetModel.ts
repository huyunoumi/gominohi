// 一覧表のタイトルの持ち主（C1 の PrintSheet、C4 の clearTitle、BR1.6）。決まりの層なので window に触れない。
// 印刷の関数は画面（CalendarScreen）から渡す。
import { checkTitle } from './printTitle';
import { ok, type Result } from './model/types';

export interface PrintSheetModel {
  /** 保存できる形に整えたタイトル。空なら見出しはサービス名（BR1.2）。 */
  title(): string;
  /** タイトルが変わるたびに1上がる番号。入力欄が外からの変更に気づくために使う（BR1.6）。 */
  revision(): number;
  setTitle(title: string): Result;
  /** 「最初の状態に戻す」で使う。保存はしない（C4）。 */
  clearTitle(): Result;
  loadSection(value: unknown): Result;
  print(): void;
}

export function createPrintSheet(printFn: () => void): PrintSheetModel {
  let title = '';
  let revision = 0;
  function change(next: string): void {
    title = next;
    revision += 1;
  }
  return {
    title: () => title,
    revision: () => revision,
    setTitle(next) {
      const checked = checkTitle(next);
      if (!checked.ok) return checked;
      change(checked.value);
      return ok();
    },
    clearTitle() {
      change('');
      return ok();
    },
    loadSection(value) {
      if (value === undefined) {
        change('');
        return ok();
      }
      const checked = checkTitle(value);
      change(checked.ok ? checked.value : '');
      return checked.ok ? ok() : checked;
    },
    print: () => printFn(),
  };
}
