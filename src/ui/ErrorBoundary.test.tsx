import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';
import { installGlobalErrorHandlers } from './globalErrors';

const SECRET_MESSAGE = 'SECRET-EXCEPTION-789';

function Broken(): never {
  throw new TypeError(SECRET_MESSAGE);
}

let warn: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  // React 自身の開発用の知らせを黙らせる（本番では main.tsx の受け口が出す内容を決める）。
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

describe('ErrorBoundary', () => {
  it('ふだんは中身をそのまま出す', () => {
    render(
      <ErrorBoundary>
        <p>中身</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText('中身')).toBeInTheDocument();
  });

  it('描く途中の不具合で「表示に問題が起きました…」を出し、白い画面にしない', () => {
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('表示に問題が起きました。ページを開き直してください');
  });

  it('記録には不具合の種類の名前だけを出し、例外の文は出さない', () => {
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );
    const logged = JSON.stringify(warn.mock.calls);
    expect(logged).toContain('TypeError');
    expect(logged).not.toContain(SECRET_MESSAGE);
  });
});

describe('ページ全体の受け口（error・unhandledrejection）', () => {
  it('error と unhandledrejection を受け止め、種類の名前だけを記録に出す。外すと受けない', () => {
    // 本物の window に error を投げると、受け口を外したあとの分が「捕まらない不具合」として
    // テストの道具に報告されてしまうため、ただの EventTarget を受け口の相手にする。
    const target = new EventTarget();
    const uninstall = installGlobalErrorHandlers(target as unknown as Window);
    target.dispatchEvent(new ErrorEvent('error', { error: new RangeError(SECRET_MESSAGE), message: SECRET_MESSAGE }));
    const rejection = Object.assign(new Event('unhandledrejection'), { reason: new TypeError(SECRET_MESSAGE) });
    target.dispatchEvent(rejection);
    uninstall();
    target.dispatchEvent(new ErrorEvent('error', { error: new SyntaxError('x') }));
    target.dispatchEvent(Object.assign(new Event('unhandledrejection'), { reason: new SyntaxError('x') }));

    const logged = JSON.stringify(warn.mock.calls);
    expect(logged).toContain('RangeError');
    expect(logged).toContain('unhandled-rejection');
    expect(logged).not.toContain('SyntaxError');
    expect(logged).not.toContain(SECRET_MESSAGE);
  });
});
