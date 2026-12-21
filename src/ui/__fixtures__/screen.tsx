// 画面の部品のテスト用：CalendarScreen を偽物の保存領域で描き、領域ごとに探す道具を渡す。
// browserLanguages を渡さなければ、テストの準備（test-setup.ts）で固定した ja-JP のブラウザとして開く。
import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import type { KeyValueStore } from '../../storage/browserStore';
import { CalendarScreen } from '../CalendarScreen';

export function renderScreen(store: KeyValueStore | null, siteUrl = '', browserLanguages?: readonly string[]) {
  const user = userEvent.setup();
  const view = render(
    <CalendarScreen
      store={store}
      siteUrl={siteUrl}
      {...(browserLanguages === undefined ? {} : { browserLanguages })}
    />,
  );
  return { user, ...view };
}

export function calendarRegion(name = '曜日カレンダー'): HTMLElement {
  return screen.getByRole('region', { name });
}

export function column(weekday: string, regionName?: string): HTMLElement {
  return within(calendarRegion(regionName)).getByTestId(`calendar-column-${weekday}`);
}

export function badgeIn(weekday: string, typeId: string, regionName?: string): HTMLElement {
  return within(column(weekday, regionName)).getByTestId(`type-badge-${typeId}`);
}
