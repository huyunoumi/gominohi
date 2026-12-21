import { describe, expect, it, vi } from 'vitest';
import { logProblem } from './log';

describe('記録の1か所（diagnostics/log）', () => {
  it('決まった項目だけを、決まった頭書きで console.warn に出す', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    logProblem({ event: 'save', code: 'WRITE_FAILED', section: 'printTitle', errorName: 'QuotaExceededError' });
    expect(warn).toHaveBeenCalledWith('[gominohi]', {
      event: 'save',
      code: 'WRITE_FAILED',
      section: 'printTitle',
      errorName: 'QuotaExceededError',
    });
  });

  it('記号の形でない detail と不具合の種類の名前は捨てる（利用者の文字が混ざらないように）', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    logProblem({ event: 'load', code: 'CONTENT_INVALID', detail: 'name: SECRET-NAME-123', errorName: 'Error: boom' });
    expect(warn).toHaveBeenCalledWith('[gominohi]', { event: 'load', code: 'CONTENT_INVALID' });
  });

  it('知らない項目は渡されても出さない', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    logProblem({ event: 'uncaught', ...({ message: 'SECRET' } as object) } as Parameters<typeof logProblem>[0]);
    expect(JSON.stringify(warn.mock.calls)).not.toContain('SECRET');
  });
});
