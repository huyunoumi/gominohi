// テスト用：初期値の5種類を defaults.ts から作る（値を書き写さない）。名前は見分けやすい文字にする。
import { DEFAULT_TYPE_IDS, createDefaultGarbageTypes, type DefaultTypeNames } from '../defaults';
import type { GarbageType } from '../types';

export function testNames(prefix = 'name'): DefaultTypeNames {
  return Object.fromEntries(DEFAULT_TYPE_IDS.map((id) => [id, `${prefix}-${id}`])) as DefaultTypeNames;
}

export function defaultTypesForTest(prefix = 'name'): GarbageType[] {
  return createDefaultGarbageTypes(testNames(prefix));
}
