// 色の丸の上の白いアイコン、または絵文字（design-system-mapping.md）。どちらも飾りとして扱い、読み上げない。
import { EMOJI_CHARS } from '../domain/model/emoji';
import { ICON_COMPONENTS } from '../domain/model/icons';
import { isEmojiIconCode, type ColorCode, type IconCode } from '../domain/model/types';

interface TypeDotProps {
  icon: IconCode;
  color: ColorCode;
}

export function TypeDot({ icon, color }: TypeDotProps) {
  if (isEmojiIconCode(icon)) {
    return (
      <span className={`type-dot type-dot--${color}`}>
        <span aria-hidden="true" className="type-dot__emoji">
          {EMOJI_CHARS[icon]}
        </span>
      </span>
    );
  }
  const Icon = ICON_COMPONENTS[icon];
  return (
    <span className={`type-dot type-dot--${color}`}>
      <Icon aria-hidden="true" focusable="false" className="type-dot__icon" size={18} stroke={2} />
    </span>
  );
}
