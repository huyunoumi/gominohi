import { describe, expect, it, vi } from 'vitest';
import { getBrowserStore } from './browserStore';

describe('保存領域へのつなぎ（browserStore）', () => {
  it('使えるときはブラウザの localStorage を返す', () => {
    expect(getBrowserStore()).toBe(window.localStorage);
  });

  it('localStorage に触るだけで例外が出るとき（プライベートモードなど）は null', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    expect(getBrowserStore()).toBeNull();
  });
});
