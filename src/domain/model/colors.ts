// 色の表（design-system-mapping.md）。色の値はこの1か所だけに置き、スタイルとテストはここを読む。
import { COLOR_CODES, isColorCode, type ColorCode } from './types';

export { COLOR_CODES, isColorCode };

/** 種類の色10色の値。どれも白いアイコンとの明るさの差が 4.5:1 以上（NFR4.1）。 */
export const COLOR_VALUES: Record<ColorCode, string> = {
  red: '#C62828',
  brown: '#8D5524',
  ochre: '#8A6D00',
  green: '#2E7D32',
  teal: '#00796B',
  blue: '#1565C0',
  indigo: '#283593',
  purple: '#6A1B9A',
  pink: '#AD1457',
  gray: '#546E7A',
};

/** 画面の色（design-system-mapping.md の「画面の色」）。 */
export const UI_COLORS = {
  background: '#EDEDED',
  card: '#FFFFFF',
  text: '#3E2F25',
  subText: '#6B5B4E',
  line: '#E7E5E0',
  primary: '#2E7D32',
  error: '#C62828',
  warning: '#FFE5D0',
  /** 案内のカード（「収集日は例です」）の背景（U3）。警告のカードの背景は warning。 */
  info: '#FFF3C4',
  weekMark: '#EEEEEB',
} as const;

function channelToLinear(channel: number): number {
  const value = channel / 255;
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (match === null) {
    throw new Error('color must be #RRGGBB');
  }
  const [r, g, b] = [match[1], match[2], match[3]].map((part) => channelToLinear(parseInt(part ?? '0', 16)));
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

/** WCAG 2.1 の明るさの差（1〜21）。 */
export function contrastRatio(foreground: string, background: string): number {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const [lighter, darker] = a > b ? [a, b] : [b, a];
  return (lighter + 0.05) / (darker + 0.05);
}
