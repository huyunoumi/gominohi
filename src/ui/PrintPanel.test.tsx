import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fail, ok, type Result } from '../domain/model/types';
import { PrintPanel } from './PrintPanel';

type SaveTitle = (title: string) => { result: Result; revision: number };

interface Setup {
  onSaveTitle: ReturnType<typeof vi.fn<SaveTitle>>;
  onPrint: ReturnType<typeof vi.fn<() => void>>;
  rerender: (title: string, revision: number) => void;
  unmount: () => void;
}

function setup(options: { title?: string; revision?: number; saveFails?: boolean } = {}): Setup {
  let revision = options.revision ?? 0;
  const onSaveTitle = vi.fn<SaveTitle>(() => {
    revision += 1;
    return { result: options.saveFails ? fail('WRITE_FAILED') : ok(), revision };
  });
  const onPrint = vi.fn<() => void>();
  const view = render(
    <PrintPanel
      language="ja"
      title={options.title ?? ''}
      titleRevision={options.revision ?? 0}
      onSaveTitle={onSaveTitle}
      onPrint={onPrint}
    />,
  );
  return {
    onSaveTitle,
    onPrint,
    unmount: view.unmount,
    rerender: (title, nextRevision) =>
      view.rerender(
        <PrintPanel
          language="ja"
          title={title}
          titleRevision={nextRevision}
          onSaveTitle={onSaveTitle}
          onPrint={onPrint}
        />,
      ),
  };
}

function type(value: string) {
  fireEvent.change(screen.getByTestId('title-input'), { target: { value } });
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('PrintPanel（タイトルの自動の保存と印刷、BR1.3・BR1.6・BR2.5）', () => {
  it('入力が止まって0.4秒では保存せず、0.5秒で1回だけ保存する（NFR3.8）', () => {
    const { onSaveTitle } = setup();
    type('〇〇町');
    act(() => vi.advanceTimersByTime(400));
    expect(onSaveTitle).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(100));
    expect(onSaveTitle).toHaveBeenCalledTimes(1);
    expect(onSaveTitle).toHaveBeenCalledWith('〇〇町');
  });

  it('続けて入れると、最後の入力から0.5秒後に1回だけ保存する', () => {
    const { onSaveTitle } = setup();
    type('〇');
    act(() => vi.advanceTimersByTime(300));
    type('〇〇');
    act(() => vi.advanceTimersByTime(300));
    type('〇〇町');
    act(() => vi.advanceTimersByTime(499));
    expect(onSaveTitle).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onSaveTitle).toHaveBeenCalledTimes(1);
    expect(onSaveTitle).toHaveBeenCalledWith('〇〇町');
  });

  it('変換中は時計をかけず、確定してから0.5秒で保存する', () => {
    const { onSaveTitle } = setup();
    const input = screen.getByTestId('title-input');
    fireEvent.compositionStart(input);
    type('ごみ');
    act(() => vi.advanceTimersByTime(1000));
    expect(onSaveTitle).not.toHaveBeenCalled();
    fireEvent.compositionEnd(input);
    act(() => vi.advanceTimersByTime(500));
    expect(onSaveTitle).toHaveBeenCalledTimes(1);
  });

  it('欄を離れたらすぐ1回保存し、変わっていなければもう一度は書かない', () => {
    const { onSaveTitle } = setup();
    type('〇〇町');
    fireEvent.blur(screen.getByTestId('title-input'));
    expect(onSaveTitle).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(1000));
    fireEvent.blur(screen.getByTestId('title-input'));
    expect(onSaveTitle).toHaveBeenCalledTimes(1);
  });

  it('前回の保存が失敗なら、同じ値でも次のきっかけで保存し直す（NFR7.9）', () => {
    const { onSaveTitle } = setup({ saveFails: true });
    type('〇〇町');
    fireEvent.blur(screen.getByTestId('title-input'));
    fireEvent.blur(screen.getByTestId('title-input'));
    expect(onSaveTitle).toHaveBeenCalledTimes(2);
    expect(screen.getByTestId('title-input')).toHaveValue('〇〇町');
  });

  it('印刷を押すと、時計を止めて保存してから、同じ操作の中で印刷する（NFR3.9）', () => {
    const { onSaveTitle, onPrint } = setup();
    const order: string[] = [];
    onSaveTitle.mockImplementation(() => {
      order.push('save');
      return { result: ok(), revision: 1 };
    });
    onPrint.mockImplementation(() => order.push('print'));
    type('〇〇町');
    fireEvent.click(screen.getByTestId('print-button'));
    expect(order).toEqual(['save', 'print']);
    act(() => vi.advanceTimersByTime(1000));
    expect(onSaveTitle).toHaveBeenCalledTimes(1);
  });

  it('保存に失敗しても印刷する', () => {
    const { onPrint } = setup({ saveFails: true });
    type('〇〇町');
    fireEvent.click(screen.getByTestId('print-button'));
    expect(onPrint).toHaveBeenCalledTimes(1);
  });

  it('未保存の文字がなければ、印刷で保存は呼ばない', () => {
    const { onSaveTitle, onPrint } = setup({ title: '〇〇町', revision: 4 });
    expect(screen.getByTestId('title-input')).toHaveValue('〇〇町');
    fireEvent.click(screen.getByTestId('print-button'));
    expect(onSaveTitle).not.toHaveBeenCalled();
    expect(onPrint).toHaveBeenCalledTimes(1);
  });

  it('自分の保存で上がった番号では、欄の文字を上書きしない', () => {
    const { rerender } = setup();
    type(' 〇〇町 ');
    fireEvent.blur(screen.getByTestId('title-input'));
    rerender('〇〇町', 1);
    expect(screen.getByTestId('title-input')).toHaveValue(' 〇〇町 ');
  });

  it('外から番号が上がると欄を置き換え、動いていた時計では古い値を書かない（NFR7.10）', () => {
    const { onSaveTitle, rerender } = setup({ title: '前の値', revision: 2 });
    type('前の値と新しい文字');
    act(() => vi.advanceTimersByTime(300));
    rerender('', 3);
    expect(screen.getByTestId('title-input')).toHaveValue('');
    act(() => vi.advanceTimersByTime(1000));
    expect(onSaveTitle).not.toHaveBeenCalled();
  });

  it('部品が消えると時計を止める', () => {
    const { onSaveTitle, unmount } = setup();
    type('〇〇町');
    unmount();
    act(() => vi.advanceTimersByTime(1000));
    expect(onSaveTitle).not.toHaveBeenCalled();
  });

  it('スマートフォン向けの案内を描く', () => {
    setup();
    expect(screen.getByTestId('print-mobile-hint')).toBeInTheDocument();
  });
});

describe('PrintPanel の見出し（GOM-4）', () => {
  const JA_TITLE = 'タイトル（任意・30文字まで）';
  const EN_TITLE = 'Title (optional, up to 30 characters)';

  it('領域の見出しが「タイトル（任意・30文字まで）」で、カードの中でその文字は1回だけ（FR2.1・FR3.1）', () => {
    setup();
    const region = screen.getByRole('region', { name: JA_TITLE });
    expect(within(region).getByRole('heading', { level: 2 })).toHaveTextContent(JA_TITLE);
    expect(within(region).getAllByText(JA_TITLE)).toHaveLength(1);
    expect(within(region).queryByText('印刷')).toBeNull();
  });

  it('タイトル欄は、見出しと同じ名前で見つかる（FR3.2・NFR1）', () => {
    setup();
    const region = screen.getByRole('region', { name: JA_TITLE });
    expect(within(region).getByRole('textbox', { name: JA_TITLE })).toBe(screen.getByTestId('title-input'));
  });

  it('英語の画面でも、見出しと欄の名前が "Title (optional, up to 30 characters)" になる（FR2.1・FR3.2）', () => {
    render(<PrintPanel language="en" title="" titleRevision={0} onSaveTitle={vi.fn()} onPrint={vi.fn()} />);
    const region = screen.getByRole('region', { name: EN_TITLE });
    expect(within(region).getByRole('heading', { level: 2 })).toHaveTextContent(EN_TITLE);
    expect(within(region).getAllByText(EN_TITLE)).toHaveLength(1);
    expect(within(region).getByRole('textbox', { name: EN_TITLE })).toBe(screen.getByTestId('title-input'));
  });
});
