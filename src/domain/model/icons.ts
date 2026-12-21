// 線画の記号 → Tabler Icons（MIT ライセンス）の絵の対応（13個）。
// 素材の出どころと許諾は docs/third-party-assets.md に記録する（project.md の決まり）。
// 使う絵だけを名前で取り込み、ビルドには使った絵だけが入る（NFR3.5。`import *` は ESLint で禁止）。
import {
  IconAlertTriangle,
  IconBattery,
  IconBottle,
  IconBox,
  IconBulb,
  IconFlame,
  IconGlassFull,
  IconLeaf,
  IconNews,
  IconRecycle,
  IconShirt,
  IconTrash,
  IconTrashX,
  type Icon,
} from '@tabler/icons-react';
import type { LineIconCode } from './types';

export const ICON_COMPONENTS: Record<LineIconCode, Icon> = {
  trash: IconTrash,
  burnable: IconFlame,
  plastic: IconBottle,
  recyclable: IconRecycle,
  glass: IconGlassFull,
  'non-burnable': IconTrashX,
  paper: IconNews,
  cardboard: IconBox,
  battery: IconBattery,
  bulb: IconBulb,
  clothes: IconShirt,
  leaf: IconLeaf,
  hazard: IconAlertTriangle,
};
