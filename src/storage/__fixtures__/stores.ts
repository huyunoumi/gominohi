// テスト用の保存領域の偽物。本物の localStorage には頼らない（unit-test-instructions.md）。
import type { KeyValueStore } from '../browserStore';

export interface MemoryStore extends KeyValueStore {
  readonly writes: string[];
  peek(key: string): string | null;
}

export function createMemoryStore(initial: Record<string, string> = {}): MemoryStore {
  const data = new Map(Object.entries(initial));
  const writes: string[] = [];
  return {
    writes,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      writes.push(key);
      data.set(key, value);
    },
    peek: (key) => data.get(key) ?? null,
  };
}

/**
 * 読みや書きで例外を出す偽物。例外の文には見分けやすい文字を入れ、記録に出ないことを確かめる。
 * options は呼ぶたびに読むので、テストの途中で書けるように戻せる。
 */
export function createFailingStore(options: { read?: boolean; write?: boolean; initial?: string }): MemoryStore {
  const memory = createMemoryStore(
    options.initial === undefined ? {} : { 'gominohi-calendar:settings': options.initial },
  );
  return {
    ...memory,
    getItem: (key) => {
      if (options.read === true) throw new DOMException('SECRET-EXCEPTION read', 'SecurityError');
      return memory.getItem(key);
    },
    setItem: (key, value) => {
      if (options.write === true) throw new DOMException('SECRET-EXCEPTION write', 'QuotaExceededError');
      memory.setItem(key, value);
    },
  };
}
