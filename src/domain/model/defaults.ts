// 初期値の5種類（entities.md、FR1.1・FR1.2、BR2.1）。名前は表示の言語のものを呼ぶ側が渡す。
import type { ColorCode, GarbageType, IconCode, Rule } from './types';

export const DEFAULT_TYPE_IDS = ['burnable', 'non-burnable', 'plastic', 'recyclable', 'paper'] as const;
export type DefaultTypeId = (typeof DEFAULT_TYPE_IDS)[number];
export type DefaultTypeNames = Record<DefaultTypeId, string>;

interface DefaultTypeSpec {
  id: DefaultTypeId;
  icon: IconCode;
  color: ColorCode;
  rule: () => Rule;
}

const DEFAULT_TYPE_SPECS: readonly DefaultTypeSpec[] = [
  { id: 'burnable', icon: 'burnable', color: 'red', rule: () => ({ weekdays: ['mon', 'thu'], frequency: 'every' }) },
  {
    id: 'non-burnable',
    icon: 'non-burnable',
    color: 'gray',
    rule: () => ({ weekdays: ['fri'], frequency: 'nth', weeks: [2, 4] }),
  },
  { id: 'plastic', icon: 'plastic', color: 'blue', rule: () => ({ weekdays: ['wed'], frequency: 'every' }) },
  { id: 'recyclable', icon: 'recyclable', color: 'teal', rule: () => ({ weekdays: ['tue'], frequency: 'every' }) },
  { id: 'paper', icon: 'paper', color: 'brown', rule: () => ({ weekdays: ['sat'], frequency: 'nth', weeks: [1, 3] }) },
];

/** 初期値の5種類を、決まった順で新しく作る。 */
export function createDefaultGarbageTypes(names: DefaultTypeNames): GarbageType[] {
  return DEFAULT_TYPE_SPECS.map((spec, index) => ({
    id: spec.id,
    name: names[spec.id],
    icon: spec.icon,
    color: spec.color,
    rule: spec.rule(),
    addedOrder: index,
  }));
}
