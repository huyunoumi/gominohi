import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { COLOR_CODES, COLOR_VALUES } from '../domain/model/colors';
import type { WeekdayItem } from '../domain/model/types';
import appCss from '../styles/app.css?raw';
import { TypeBadge } from './TypeBadge';

function item(change: Partial<WeekdayItem> = {}): WeekdayItem {
  return {
    typeId: 'non-burnable',
    name: '燃えないゴミ',
    icon: 'non-burnable',
    color: 'gray',
    weekMark: '[第2・4週]',
    ...change,
  };
}

describe('TypeBadge', () => {
  it('週の印・アイコン・名前を必ず並べる（色だけに頼らない）', () => {
    render(<TypeBadge item={item()} weekday="fri" weeks={[2, 4]} language="ja" onEdit={vi.fn()} />);
    const badge = screen.getByTestId('type-badge-non-burnable');
    expect(badge).toHaveTextContent('[第2・4週]');
    expect(badge).toHaveTextContent('燃えないゴミ');
    expect(badge.querySelector('svg')).not.toBeNull();
    expect(badge.querySelector('.type-dot--gray')).not.toBeNull();
  });

  it('毎週の種類は週の印を出さない', () => {
    render(<TypeBadge item={item({ weekMark: null })} weekday="fri" weeks={[]} language="ja" onEdit={vi.fn()} />);
    expect(screen.getByTestId('type-badge-non-burnable')).not.toHaveTextContent('[');
  });

  it('読み上げの名前は「曜日、週、名前、編集する」。アイコンは読み上げない', () => {
    render(<TypeBadge item={item()} weekday="fri" weeks={[2, 4]} language="ja" onEdit={vi.fn()} />);
    expect(screen.getByRole('button', { name: '金曜日、第2・第4週、燃えないゴミ、編集する' })).toBeInTheDocument();
    expect(screen.getByTestId('type-badge-non-burnable').querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('押すと onEdit を呼ぶ', async () => {
    const onEdit = vi.fn();
    render(<TypeBadge item={item()} weekday="fri" weeks={[2, 4]} language="ja" onEdit={onEdit} />);
    await userEvent.setup().click(screen.getByRole('button'));
    expect(onEdit).toHaveBeenCalledWith('non-burnable', 'fri');
  });

  it('名前は文字としてだけ出す（HTML として解釈しない）', () => {
    render(<TypeBadge item={item({ name: '<b>太字</b>' })} weekday="fri" weeks={[]} language="ja" onEdit={vi.fn()} />);
    const badge = screen.getByTestId('type-badge-non-burnable');
    expect(badge).toHaveTextContent('<b>太字</b>');
    expect(badge.querySelector('b')).toBeNull();
  });

  it('印刷用は押せる部品にしない', () => {
    render(<TypeBadge item={item()} weekday="fri" weeks={[2, 4]} language="ja" variant="print" />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('燃えないゴミ')).toBeInTheDocument();
  });

  it('スタイルの色の丸は、色の表（colors.ts）と同じ値を使う', () => {
    for (const code of COLOR_CODES) {
      expect(appCss).toMatch(new RegExp(`\\.type-dot--${code}\\s*\\{[^}]*${COLOR_VALUES[code]}`, 'i'));
    }
  });
});

describe('TypeBadge — 絵文字', () => {
  it('絵文字の記号なら色の丸の上に絵文字を出し、読み上げない（名前と週は読む）', () => {
    render(
      <TypeBadge
        item={item({ icon: 'emoji-fire', color: 'red', weekMark: null, name: '燃えるゴミ' })}
        weekday="mon"
        weeks={[]}
        language="ja"
        onEdit={vi.fn()}
      />,
    );
    const badge = screen.getByTestId('type-badge-non-burnable');
    const emoji = screen.getByText('🔥');
    expect(emoji).toHaveAttribute('aria-hidden', 'true');
    expect(badge.querySelector('.type-dot--red')?.contains(emoji)).toBe(true);
    expect(badge).toHaveAccessibleName('月曜日、燃えるゴミ、編集する');
  });

  it('新しい線画（例：hazard）も絵として出し、読み上げない', () => {
    render(<TypeBadge item={item({ icon: 'hazard' })} weekday="fri" weeks={[2, 4]} language="ja" onEdit={vi.fn()} />);
    const svg = screen.getByTestId('type-badge-non-burnable').querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });
});
